/**
 * Reserved adapter for the FUTURE approved LLM mode (ADR-0005 target
 * architecture). NOT in use by default.
 *
 * Inert-by-default contract:
 *   - when `NEXT_PUBLIC_QA_ENDPOINT` is unset at build time (the
 *     default), `isConfigured()` is false and `generate()` throws
 *     `QaNotConfiguredError` WITHOUT touching the network — the UI
 *     stays on the local retrieval generator;
 *   - even when configured, the adapter only ever talks to the single
 *     approved Workers endpoint (validated `https://` URL, see
 *     `src/lib/qa/env.ts`); the LLM API key lives in Workers secrets,
 *     never in the client bundle;
 *   - requests carry only the question text; responses are validated
 *     and mapped to `QaAnswer` (citations must be site-internal).
 */

import {
  QaIndexError,
  QaNotConfiguredError,
  type AnswerGenerator,
  type QaAnswer,
  type QaSource,
} from "./types";

const REQUEST_TIMEOUT_MS = 30_000;

export interface RemoteLlmAdapterOptions {
  /** Approved Workers Q&A endpoint (absolute https URL). */
  readonly endpoint: string | undefined;
  /** Injectable fetch (tests). Defaults to the global fetch. */
  readonly fetchImpl?: typeof fetch;
}

function isSiteInternalUrl(url: string): boolean {
  return url.startsWith("/");
}

function parseSource(raw: unknown): QaSource {
  if (typeof raw !== "object" || raw === null) {
    throw new QaIndexError("Remote Q&A: source entry is not an object");
  }
  const { url, title, snippet, heading } = raw as Record<string, unknown>;
  if (typeof url !== "string" || !isSiteInternalUrl(url)) {
    throw new QaIndexError("Remote Q&A: source.url must be a site-internal path");
  }
  if (typeof title !== "string" || title.length === 0) {
    throw new QaIndexError("Remote Q&A: source.title must be a non-empty string");
  }
  if (typeof snippet !== "string" || snippet.length === 0) {
    throw new QaIndexError("Remote Q&A: source.snippet must be a non-empty string");
  }
  if (heading !== undefined && typeof heading !== "string") {
    throw new QaIndexError("Remote Q&A: source.heading must be a string when present");
  }
  return heading === undefined ? { url, title, snippet } : { url, title, snippet, heading };
}

export class RemoteLlmAdapter implements AnswerGenerator {
  readonly mode = "remote-llm" as const;

  private readonly endpoint: string | undefined;
  private readonly fetchImpl: typeof fetch;

  constructor(options: RemoteLlmAdapterOptions) {
    this.endpoint = options.endpoint;
    this.fetchImpl = options.fetchImpl ?? ((...args: Parameters<typeof fetch>) => fetch(...args));
  }

  /**
   * True only when the endpoint variable was present at build time.
   * With the default build (variable unset) this is false and the
   * adapter is fully inert.
   */
  isConfigured(): boolean {
    return this.endpoint !== undefined;
  }

  async generate(query: string): Promise<QaAnswer> {
    if (this.endpoint === undefined) {
      // Inert: no network call, no fallback generation, no silent local
      // answer — the caller decides what to render instead.
      throw new QaNotConfiguredError(
        "Remote LLM Q&A is not configured (NEXT_PUBLIC_QA_ENDPOINT is unset at build time)",
      );
    }

    const trimmed = query.trim();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    let response: Response;
    try {
      response = await this.fetchImpl(this.endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ query: trimmed }),
        signal: controller.signal,
      });
    } catch (error: unknown) {
      throw new QaIndexError("Remote Q&A: request failed", error);
    } finally {
      clearTimeout(timeout);
    }

    if (!response.ok) {
      throw new QaIndexError(`Remote Q&A: HTTP ${response.status}`);
    }

    let payload: unknown;
    try {
      payload = await response.json();
    } catch (error: unknown) {
      throw new QaIndexError("Remote Q&A: response is not valid JSON", error);
    }

    if (typeof payload !== "object" || payload === null) {
      throw new QaIndexError("Remote Q&A: response is not an object");
    }
    const { status, summary, sources } = payload as Record<string, unknown>;
    if (status !== "answer" && status !== "no-result") {
      throw new QaIndexError("Remote Q&A: unknown answer status");
    }
    if (typeof summary !== "string" || summary.length === 0) {
      throw new QaIndexError("Remote Q&A: summary must be a non-empty string");
    }
    if (!Array.isArray(sources)) {
      throw new QaIndexError("Remote Q&A: sources must be an array");
    }

    return {
      query: trimmed,
      status,
      summary,
      sources: sources.map(parseSource),
      mode: this.mode,
    };
  }
}
