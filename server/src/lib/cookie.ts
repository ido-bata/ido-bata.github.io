/**
 * Session cookie helpers for the member BFF (ADR-0004 / issue #33).
 *
 * Cookie decision (ADR-0004, amended 2026-12): the site origin and the BFF
 * origin are CROSS-SITE in production, so the cookie must never be the
 * load-bearing credential for the static site. It stays HttpOnly + Secure +
 * SameSite=Lax on the BFF origin for BFF-first-party navigations (login →
 * Discord → callback → redirect) and as a best-effort fallback; the actual
 * transport for API calls is a short-lived opaque bearer token handed to
 * the page via the session endpoint. See `server/src/member/ports.ts` and
 * ADR-0004 for the full rationale.
 *
 * Attributes pinned by tests (server/test/member-security.test.ts):
 * - HttpOnly: JavaScript on ANY origin (including the BFF's own) must not
 *   read the session ID.
 * - Secure: never leaves the origin over plaintext HTTP (dev servers opt
 *   out explicitly via config; loopback-only).
 * - SameSite=Lax: sent on top-level GET navigations to the BFF (needed for
 *   the OAuth callback round-trip), NOT on cross-site subresource requests.
 * - No `Domain` attribute: host-only cookie, cannot leak to sibling hosts.
 */

export type SessionCookieConfig = {
  name: string;
  /** `Secure` attribute value; only false for loopback dev servers. */
  secure: boolean;
  /** Max-Age in seconds (matches the session store TTL). */
  maxAgeSeconds: number;
};

/** Serialize the `Set-Cookie` value that establishes the session. */
export function serializeSessionCookie(config: SessionCookieConfig, sessionId: string): string {
  const parts = [
    `${config.name}=${sessionId}`,
    "Path=/",
    "HttpOnly",
    `Max-Age=${Math.floor(config.maxAgeSeconds)}`,
    "SameSite=Lax",
  ];
  if (config.secure) parts.push("Secure");
  return parts.join("; ");
}

/** Serialize the `Set-Cookie` value that clears the session. */
export function serializeSessionCookieClear(config: SessionCookieConfig): string {
  const parts = [`${config.name}=`, "Path=/", "HttpOnly", "Max-Age=0", "SameSite=Lax"];
  if (config.secure) parts.push("Secure");
  return parts.join("; ");
}

/** Read a cookie value out of a raw `Cookie` header. */
export function readCookie(header: string | undefined, name: string): string | undefined {
  if (!header) return undefined;
  for (const pair of header.split(";")) {
    const eq = pair.indexOf("=");
    if (eq === -1) continue;
    const key = pair.slice(0, eq).trim();
    if (key !== name) continue;
    const value = pair.slice(eq + 1).trim();
    return value.length > 0 ? value : undefined;
  }
  return undefined;
}
