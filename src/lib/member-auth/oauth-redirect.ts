/**
 * OAuth redirect handling for the member flow (ADR-0004 / issue #33).
 *
 * Boundary: the BFF owns the Discord OAuth flow end-to-end — state, PKCE,
 * redirect_uri, client secret. This site only:
 *   1. sends the browser to the BFF's login endpoint with a sanitized
 *      `return_to` hint (where on THIS site to land after the callback), and
 *   2. handles the round-trip landing by (re)checking the session, because
 *      the callback sets an HttpOnly cookie this site cannot read.
 *
 * `return_to` is site-relative only. The BFF must validate it too, but the
 * site never emits an absolute URL / protocol-relative URL here, so the
 * OAuth round-trip can never be steered to a foreign origin from this side
 * (open-redirect hardening at the producer).
 */

export const BFF_LOGIN_PATH = "/api/auth/login";
export const BFF_LOGOUT_PATH = "/api/auth/logout";
export const BFF_SESSION_PATH = "/api/auth/session";
export const BFF_CALLBACK_PATH = "/api/auth/callback/discord";
export const RETURN_TO_PARAM = "return_to";

/**
 * Query parameter carrying the BFF's ONE-TIME login hand-off code
 * (`mboot_…`, short-lived, consumed at the session endpoint). The BFF
 * appends it to the sanitized `return_to` on callback success so the page
 * can obtain its API token WITHOUT depending on third-party cookies
 * (ADR-0004, amended: cross-site cookies are not load-bearing).
 */
export const LOGIN_CODE_PARAM = "login_code";

/** Default post-login landing on this site. */
export const DEFAULT_RETURN_TO = "/";

/**
 * Sanitize a `return_to` candidate down to a same-site relative path.
 * Accepts only strings that start with a single `/` (no `//`, no `\\`,
 * no scheme, no control characters, bounded length); anything else —
 * including `undefined` — becomes the default `/`.
 */
export function sanitizeReturnTo(raw: unknown): string {
  if (typeof raw !== "string") return DEFAULT_RETURN_TO;
  const trimmed = raw.trim();
  const maxLen = 512;
  if (trimmed.length === 0 || trimmed.length > maxLen) return DEFAULT_RETURN_TO;
  if (!trimmed.startsWith("/")) return DEFAULT_RETURN_TO;
  if (trimmed.startsWith("//") || trimmed.includes("\\")) return DEFAULT_RETURN_TO;
  // Reject any scheme anywhere in the path (e.g. "/x?next=https://…").
  if (/[a-z][a-z0-9+.-]*:/i.test(trimmed)) return DEFAULT_RETURN_TO;
  if (/[\u0000-\u001f\u007f]/.test(trimmed)) return DEFAULT_RETURN_TO;
  return trimmed;
}

function buildBffUrl(baseUrl: string, path: string, returnTo?: string): string {
  const origin = baseUrl.replace(/\/+$/, "");
  const url = new URL(path, `${origin}/`);
  if (returnTo !== undefined) {
    url.searchParams.set(RETURN_TO_PARAM, sanitizeReturnTo(returnTo));
  }
  return url.toString();
}

/**
 * Login start URL on the BFF. The browser is navigated here; the BFF then
 * redirects to Discord OAuth (state/redirect_uri are BFF-owned) and back
 * to `returnTo` on this site after `BFF_CALLBACK_PATH`.
 */
export function buildLoginUrl(baseUrl: string, returnTo?: string): string {
  return buildBffUrl(baseUrl, BFF_LOGIN_PATH, returnTo);
}

/** Logout URL on the BFF; the BFF clears its HttpOnly session cookie. */
export function buildLogoutUrl(baseUrl: string, returnTo?: string): string {
  return buildBffUrl(baseUrl, BFF_LOGOUT_PATH, returnTo);
}

/**
 * Navigate the browser to the BFF login. Returns `false` (no navigation)
 * when `window` is unavailable — e.g. during prerender, or in tests —
 * so callers can fall back to rendering the prompt as a plain link.
 */
export function navigateToLogin(baseUrl: string, returnTo?: string): boolean {
  try {
    if (typeof window === "undefined" || typeof window.location?.assign !== "function") {
      return false;
    }
    window.location.assign(buildLoginUrl(baseUrl, returnTo));
    return true;
  } catch {
    return false;
  }
}
