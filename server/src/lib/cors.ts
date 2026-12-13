/**
 * CORS allowlist for the member BFF (ADR-0004 / issue #33).
 *
 * The BFF origin differs from the static site origin in production. CORS is
 * a STRICT ALLOWLIST of the site origin (`MEMBER_SITE_ORIGIN`) plus the
 * BFF's own origin:
 *
 * - `Access-Control-Allow-Origin` is always the EXACT allowlisted origin —
 *   never `*`, and never a wildcard combined with credentials.
 * - `Access-Control-Allow-Credentials: true` only when the request origin
 *   is allowlisted (the cookie fallback rides along on browsers that still
 *   send third-party cookies).
 * - A non-allowlisted `Origin` gets NO CORS headers at all: the browser
 *   blocks the response read, and cookies/headers are irrelevant.
 * - `Vary: Origin` so caches never serve one origin's CORS headers to
 *   another.
 */

export type CorsConfig = {
  /** Exact origins allowed to read BFF responses cross-origin. */
  allowedOrigins: readonly string[];
};

export type CorsHeaders = Record<string, string>;

export function isOriginAllowed(config: CorsConfig, origin: string | undefined): boolean {
  return typeof origin === "string" && config.allowedOrigins.includes(origin);
}

/**
 * Response headers for an allowlisted request origin; `undefined` for a
 * non-allowlisted origin (no CORS headers may be attached at all).
 */
export function corsHeadersFor(
  config: CorsConfig,
  origin: string | undefined,
  options: { preflight?: boolean } = {},
): CorsHeaders | undefined {
  if (!isOriginAllowed(config, origin)) return undefined;
  const headers: CorsHeaders = {
    "Access-Control-Allow-Origin": origin!,
    "Access-Control-Allow-Credentials": "true",
    Vary: "Origin",
  };
  if (options.preflight) {
    headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS";
    headers["Access-Control-Allow-Headers"] = "Authorization, Content-Type";
    headers["Access-Control-Max-Age"] = "600";
  }
  return headers;
}
