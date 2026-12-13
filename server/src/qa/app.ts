/**
 * The Q&A endpoint application (issue #57, ADR-0005).
 *
 * Contract served to the site's `RemoteLlmAdapter`
 * (`src/lib/qa/remote-llm-adapter.ts`):
 *
 *   POST { "query": string }
 *     -> 200 { "status": "answer" | "no-result",
 *              "summary": string,
 *              "sources": [{ "url", "title", "snippet", "heading?" }] }
 *
 *   errors (JSON `{ "error": { "code", "message" } }`):
 *     400 invalid-query   — missing/empty/over-length query, bad JSON
 *     403 forbidden       — Origin outside the configured allowlist
 *     404 not-found       — non-POST on the endpoint path
 *     429 rate-limited    — over 10 req / 10 min (Retry-After header)
 *     502 provider-error  — generation provider failed
 *     503 index-unavailable — retrieval index missing/malformed
 *     504 provider-timeout  — provider exceeded its time budget
 *
 * Hard rules (ADR-0005):
 *   - retrieval index = the public site export ONLY (`qa-index.json`
 *     format, validated with the site's own `parseQaIndex`);
 *   - every source URL is verified against the served index; providers
 *     only nominate URLs and never produce final sources;
 *   - no request/response logging anywhere — not even the query text;
 *   - the endpoint is disabled (503) unless an index loader is wired.
 */

import { Hono } from "hono";

import {
  DEFAULT_MAX_SOURCES,
  retrieveChunks,
  type RetrievalHit,
} from "../../../src/lib/qa/retrieval";
import type { QaIndex, QaSource } from "../../../src/lib/qa/types";
import { buildSourcesFromIndex, indexUrlSet, verifyCitations } from "./citations";
import { DEFAULT_QA_LIMITS, type QaLimits } from "./config";
import { PerKeySlidingWindowRateLimiter, clientKeyFromHeaders } from "./rate-limit";
import { QaProviderError, QaProviderTimeoutError, type QaGenerationProvider } from "./provider";

export interface QaAppDeps {
  /**
   * Loads the public-site retrieval index (`qa-index.json` format).
   * Failures are surfaced as 503 and not cached (a redeploy may bring
   * the index back). When this dependency is absent the endpoint is
   * disabled: every request answers 503 (ADR-0004/0005 "inert unless
   * wired" contract).
   */
  readonly loadIndex?: () => Promise<QaIndex>;
  /** Generation provider (extractive by default, LLM when wired). */
  readonly provider: QaGenerationProvider;
  /** CORS allowlist (site origin). Empty = no cross-origin access. */
  readonly allowedOrigins?: readonly string[];
  /** Overridable limits (tests). */
  readonly limits?: Partial<QaLimits>;
  /** Injectable monotonic clock for the rate limiter (tests). */
  readonly now?: () => number;
}

interface QaErrorBody {
  readonly error: { readonly code: string; readonly message: string };
}

function errorBody(code: string, message: string): QaErrorBody {
  return { error: { code, message } };
}

const NO_RESULT_SUMMARY =
  "サイト内の公開ページからは関連する情報が見つかりませんでした。サイト内検索の利用、または Discord でのご質問をご検討ください。";

/** Truncate to `max` chars on a whitespace boundary when possible. */
function truncateSummary(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastBreak = Math.max(cut.lastIndexOf("\n"), cut.lastIndexOf(" "));
  return `${(lastBreak > max / 2 ? cut.slice(0, lastBreak) : cut).trimEnd()}…`;
}

export function createQaApp(deps: QaAppDeps): Hono {
  const app = new Hono();
  const allowedOrigins = deps.allowedOrigins ?? [];
  const limits: QaLimits = { ...DEFAULT_QA_LIMITS, ...deps.limits };
  const rateLimiter = new PerKeySlidingWindowRateLimiter({ now: deps.now });

  // Cached index load; failures are not cached (mirrors the site's
  // `cachedIndexLoader` behavior).
  let indexPromise: Promise<QaIndex> | undefined;
  const loadIndex = (): Promise<QaIndex> => {
    if (deps.loadIndex === undefined) {
      return Promise.reject(new Error("Q&A endpoint: no index loader wired"));
    }
    indexPromise ??= deps.loadIndex().catch((error: unknown) => {
      indexPromise = undefined;
      throw error;
    });
    return indexPromise;
  };

  const isAllowedOrigin = (origin: string): boolean => allowedOrigins.includes(origin);

  // Origin allowlist middleware: requests presenting an Origin header
  // outside the allowlist are refused. No-Origin requests (same-origin
  // server-to-server, curl, tests) pass — the endpoint sets no cookies
  // and requires no auth, so cross-site request forgery has no payoff.
  app.use("*", async (context, next) => {
    const origin = context.req.header("origin");
    if (origin !== undefined && origin.length > 0 && !isAllowedOrigin(origin)) {
      return context.json(errorBody("forbidden", "origin is not allowed"), 403);
    }
    await next();
    context.header("Vary", "Origin");
    if (origin !== undefined && origin.length > 0) {
      context.header("Access-Control-Allow-Origin", origin);
    }
  });

  app.on("OPTIONS", ["*", "/qa", "/"], (context) =>
    context.body(null, 204, {
      "Access-Control-Allow-Methods": "POST",
      "Access-Control-Allow-Headers": "content-type",
      "Access-Control-Max-Age": "600",
    }),
  );

  app.get("/health", (context) => context.json({ ok: true, provider: deps.provider.kind }));

  app.on("POST", ["/qa", "/"], async (context) => {
    // Rate limit first: invalid traffic counts against the client too.
    const key = clientKeyFromHeaders(context.req.raw.headers);
    const attempt = rateLimiter.tryAcquire(key);
    if (!attempt.allowed) {
      return context.json(errorBody("rate-limited", "しばらく待ってから再試行してください"), 429, {
        "Retry-After": String(attempt.retryAfterSeconds),
      });
    }

    let payload: unknown;
    try {
      payload = await context.req.json();
    } catch {
      return context.json(errorBody("invalid-query", "request body must be JSON"), 400);
    }
    if (typeof payload !== "object" || payload === null) {
      return context.json(
        errorBody("invalid-query", 'request body must be {"query": string}'),
        400,
      );
    }
    const rawQuery = (payload as Record<string, unknown>).query;
    if (typeof rawQuery !== "string") {
      return context.json(errorBody("invalid-query", '"query" must be a string'), 400);
    }
    const query = rawQuery.trim();
    if (query.length === 0) {
      return context.json(errorBody("invalid-query", '"query" must not be empty'), 400);
    }
    if (query.length > limits.maxQueryLength) {
      return context.json(
        errorBody("invalid-query", `"query" must be at most ${limits.maxQueryLength} characters`),
        400,
      );
    }

    let index: QaIndex;
    try {
      index = await loadIndex();
    } catch {
      return context.json(errorBody("index-unavailable", "Q&A インデックスが利用できません"), 503);
    }

    const hits: RetrievalHit[] = retrieveChunks(index, query, {
      limit: DEFAULT_MAX_SOURCES,
    });
    if (hits.length === 0) {
      return context.json(
        { status: "no-result", summary: NO_RESULT_SUMMARY, sources: [] as QaSource[] },
        200,
      );
    }

    // Provider call under an abortable time budget -> 504 on overrun.
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), limits.providerTimeoutMs);
    let providerResult;
    try {
      providerResult = await Promise.race([
        deps.provider.generate({ query, hits, signal: controller.signal }),
        new Promise<never>((_, reject) => {
          controller.signal.addEventListener("abort", () => reject(new QaProviderTimeoutError()), {
            once: true,
          });
        }),
      ]);
    } catch (error: unknown) {
      if (error instanceof QaProviderTimeoutError || controller.signal.aborted) {
        return context.json(errorBody("provider-timeout", "回答生成がタイムアウトしました"), 504);
      }
      if (error instanceof QaProviderError) {
        return context.json(errorBody("provider-error", "回答生成に失敗しました"), 502);
      }
      throw error; // unexpected -> app.onError (500, no details leaked)
    } finally {
      clearTimeout(timer);
    }

    // Citation verification: providers nominate URLs; only URLs present
    // in the served index become sources, rebuilt from index data. When
    // nothing survives verification, the retrieved chunks themselves are
    // the sources (they are index data by construction).
    const allowedUrls = indexUrlSet(index);
    const verified = verifyCitations(providerResult.citedUrls, allowedUrls);
    const sources =
      verified.length > 0
        ? buildSourcesFromIndex(
            verified,
            index,
            hits.map((hit) => hit.chunk),
          )
        : buildSourcesFromIndex(
            hits.map((hit) => hit.chunk.url),
            index,
            hits.map((hit) => hit.chunk),
          );

    return context.json(
      {
        status: "answer",
        summary: truncateSummary(providerResult.summary, limits.maxSummaryLength),
        sources,
      },
      200,
      { "Cache-Control": "no-store" },
    );
  });

  app.onError((_, context) =>
    context.json(errorBody("internal", "internal error"), 500, { "Cache-Control": "no-store" }),
  );

  return app;
}
