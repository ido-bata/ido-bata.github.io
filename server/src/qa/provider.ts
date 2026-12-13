/**
 * Generation provider boundary for the Q&A endpoint (issue #57, ADR-0005).
 *
 * The endpoint never talks to an LLM API directly: it always retrieves
 * first (BM25 over the public-site index) and then hands the top chunks
 * to an injectable `QaGenerationProvider`. Two implementations ship:
 *
 *   - `ExtractiveProvider`  — no LLM; composes the summary from the top
 *     retrieved chunks (server-side mirror of the site's local mode);
 *   - `AnthropicProvider`   — LLM backend shaped against the Anthropic
 *     Messages API, constructed ONLY when `ANTHROPIC_API_KEY` is set
 *     (see `server/src/qa/runtime.ts`).
 *
 * Providers return summaries plus the chunk URLs they drew on
 * (`citedUrls`). They never return final source objects: the endpoint
 * builds every source from the served index after URL verification
 * (`server/src/qa/citations.ts`), so an LLM cannot inject a URL that is
 * not present in the public index.
 */

import type { RetrievalHit } from "../../../src/lib/qa/retrieval";

/** Context handed to a provider for one ask. */
export interface QaGenerationContext {
  /** The normalized (trimmed) query. */
  readonly query: string;
  /** Top retrieved chunks, best first. Always non-empty. */
  readonly hits: readonly RetrievalHit[];
  /**
   * Abort signal owned by the endpoint. Providers doing I/O must honor
   * it (the endpoint aborts on its provider timeout and answers 504).
   */
  readonly signal: AbortSignal;
}

/** Raw provider output, before citation verification. */
export interface QaProviderResult {
  /** Answer text (endpoint truncates to the summary limit). */
  readonly summary: string;
  /**
   * Site-internal URLs (`/...`) of the chunks the answer draws on, as
   * seen in the provided context. Unverifiable URLs are dropped by the
   * endpoint's citation verification, never surfaced to clients.
   */
  readonly citedUrls: readonly string[];
}

export interface QaGenerationProvider {
  /** `"extractive"` (no LLM) or `"llm"`. */
  readonly kind: "extractive" | "llm";
  generate(context: QaGenerationContext): Promise<QaProviderResult>;
}

/** A provider failed (bad API response, unparsable output, aborted I/O). */
export class QaProviderError extends Error {
  constructor(message: string, cause?: unknown) {
    super(message, cause === undefined ? undefined : { cause });
    this.name = "QaProviderError";
  }
}

/** The provider did not answer within the endpoint's timeout. */
export class QaProviderTimeoutError extends QaProviderError {
  constructor(message = "Q&A generation provider timed out") {
    super(message);
    this.name = "QaProviderTimeoutError";
  }
}
