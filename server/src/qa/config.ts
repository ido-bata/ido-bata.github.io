/**
 * Configuration for the Q&A endpoint (issue #57, ADR-0005).
 *
 * Limits are server-side constants; tests override them via
 * `createQaApp` options (see `server/src/qa/app.ts`).
 */

/** Maximum accepted query length in characters (after trimming). */
export const MAX_QUERY_LENGTH = 500;
/** Maximum returned summary length in characters. */
export const MAX_SUMMARY_LENGTH = 600;
/** Provider (LLM) call budget. Must stay below the client adapter's 30 s. */
export const PROVIDER_TIMEOUT_MS = 20_000;

export interface QaLimits {
  readonly maxQueryLength: number;
  readonly maxSummaryLength: number;
  readonly providerTimeoutMs: number;
}

export const DEFAULT_QA_LIMITS: QaLimits = {
  maxQueryLength: MAX_QUERY_LENGTH,
  maxSummaryLength: MAX_SUMMARY_LENGTH,
  providerTimeoutMs: PROVIDER_TIMEOUT_MS,
};

/**
 * CORS allowlist entry point: parse the comma-separated origin list.
 * Empty / invalid entries are dropped. The endpoint serves ONLY these
 * origins (plus origin-less clients such as curl or same-origin
 * server-to-server calls); the site's adapter enforces same-origin on
 * its side as well.
 */
export function parseAllowedOrigins(raw: string | undefined): string[] {
  if (typeof raw !== "string") return [];
  const origins: string[] = [];
  for (const part of raw.split(",")) {
    const origin = part.trim().replace(/\/+$/u, "");
    if (origin.length === 0) continue;
    if (!/^https?:\/\/[^\s,]+$/u.test(origin)) continue;
    if (!origins.includes(origin)) origins.push(origin);
  }
  return origins;
}
