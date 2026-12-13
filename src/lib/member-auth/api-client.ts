/**
 * Thin API client for the Cloudflare Workers BFF (ADR-0004 / issue #33).
 *
 * Endpoint contract (the only surface this site depends on — implemented by
 * `server/src/member/app.ts`):
 *
 *   GET  {BASE}/api/auth/login     302 -> Discord OAuth (BFF owns state,
 *                                  redirect_uri, secrets), then back to the
 *                                  site's `return_to` after the callback
 *   GET  {BASE}/api/auth/callback/discord   BFF-internal OAuth callback;
 *                                  sets HttpOnly session cookie on the BFF
 *                                  and appends a ONE-TIME login code to
 *                                  the sanitized return_to
 *   POST {BASE}/api/auth/logout    invalidates the session server-side and
 *                                  clears the BFF session cookie
 *   GET  {BASE}/api/auth/session   200 { session: MemberSessionView,
 *                                  token: string } | 401
 *   GET  {BASE}/{contentPath}      member-only content; 401 without session
 *
 * ## Transport (ADR-0004, amended)
 *
 * Site and BFF origins are cross-site in production, so third-party cookies
 * must NOT be load-bearing (Safari ITP blocks them; Chrome 3PCD). The
 * session endpoint therefore hands out a short-lived opaque API token and
 * this client authenticates subsequent calls with `Authorization: Bearer …`.
 * The HttpOnly cookie is sent along best-effort (`credentials: "include"`)
 * for browsers that still allow it, but nothing depends on it. The token
 * lives in sessionStorage under its own key (`api-token.ts`); the cached
 * session VIEW never carries it.
 *
 * The client is deliberately dependency-free: `fetch` and `window` are
 * injectable so tests can run against fixtures.
 */

import {
  BFF_LOGOUT_PATH,
  BFF_SESSION_PATH,
  LOGIN_CODE_PARAM,
  buildLoginUrl,
  buildLogoutUrl,
  navigateToLogin,
} from "./oauth-redirect";
import { clearStoredSession, loadStoredSession, saveSession } from "./session-store";
import {
  clearStoredApiToken,
  isMemberApiTokenShape,
  loadStoredApiToken,
  saveApiToken,
} from "./api-token";
import { guardMemberData, type MemberData } from "./guard";
import { isSessionExpired, parseMemberSessionView, type MemberSessionView } from "./types";

export type MemberFetch = (input: string, init?: RequestInit) => Promise<Response>;

export type SessionOutcome =
  | { kind: "authenticated"; session: MemberSessionView }
  /** 401/403, invalid payload, or no response body session: not signed in. */
  | { kind: "unauthenticated" }
  /** Network error / 5xx: BFF unreachable (e.g. not deployed yet). */
  | { kind: "unreachable" };

export type MemberContentOutcome =
  | { kind: "ok"; data: unknown }
  /** 401/403: the session is no longer valid at the BFF — refresh needed. */
  | { kind: "unauthorized" }
  | { kind: "error" };

export type MemberApiClientOptions = {
  /** Normalized BFF origin (`MEMBER_API_BASE`). */
  baseUrl: string;
  /** Injectable fetch (defaults to the global one). */
  fetchImpl?: MemberFetch;
  /** Injectable time source for expiry checks (defaults to `Date.now`). */
  now?: () => number;
  /**
   * One-time login code source (defaults to `window.location.search`,
   * `LOGIN_CODE_PARAM`). Overridable so tests need no URL juggling.
   */
  getLoginCode?: () => string | undefined;
  /** Cleanup after a consumed login code (defaults to history.replaceState). */
  clearLoginCode?: () => void;
};

function isStatusUnauthorized(status: number): boolean {
  return status === 401 || status === 403;
}

/** Read the one-time login code the BFF appended to the callback redirect. */
function defaultGetLoginCode(): string | undefined {
  try {
    if (typeof window === "undefined") return undefined;
    const value = new URLSearchParams(window.location.search).get(LOGIN_CODE_PARAM);
    return value && value.startsWith("mboot_") ? value : undefined;
  } catch {
    return undefined;
  }
}

/** Strip the consumed login code from the address bar (best-effort). */
function defaultClearLoginCode(): void {
  try {
    if (typeof window === "undefined" || typeof window.history?.replaceState !== "function") return;
    const url = new URL(window.location.href);
    if (!url.searchParams.has(LOGIN_CODE_PARAM)) return;
    url.searchParams.delete(LOGIN_CODE_PARAM);
    window.history.replaceState(null, "", url.toString());
  } catch {
    // Best-effort; a lingering one-time code is harmless (single-use, TTL).
  }
}

/**
 * Create the member BFF client. Thin on purpose: every method maps 1:1 to
 * the endpoint contract above plus the local session-view cache.
 */
export function createMemberApiClient(options: MemberApiClientOptions) {
  const { baseUrl, now = Date.now } = options;
  const fetchImpl: MemberFetch = options.fetchImpl ?? ((input, init) => fetch(input, init));
  const getLoginCode = options.getLoginCode ?? defaultGetLoginCode;
  const clearLoginCode = options.clearLoginCode ?? defaultClearLoginCode;

  // Short-lived API token (ADR-0004 amended). Held in memory for this
  // client instance and mirrored to sessionStorage for reload survival;
  // never placed in the cached session view, never logged.
  let currentToken: string | undefined = loadStoredApiToken();

  function bearerHeader(): Record<string, string> {
    return currentToken ? { Authorization: `Bearer ${currentToken}` } : {};
  }

  async function request(path: string, init?: RequestInit): Promise<Response | undefined> {
    try {
      return await fetchImpl(`${baseUrl}${path}`, {
        credentials: "include",
        ...init,
        headers: { ...bearerHeader(), Accept: "application/json", ...(init?.headers ?? {}) },
      });
    } catch {
      // Network failure: caller decides how to treat it; nothing logged.
      return undefined;
    }
  }

  return {
    /**
     * Ask the BFF for the current session (the HttpOnly cookie authenticates
     * the request). On success the session view is (re)cached; on 401/403 any
     * cached view is cleared — this is the session refresh/expiry path.
     *
     * Transport (ADR-0004 amended): if the URL carries the BFF's one-time
     * login code (`LOGIN_CODE_PARAM`, appended by the OAuth callback), it is
     * exchanged here — that is how the page obtains its FIRST API token
     * without any third-party cookie. Otherwise a previously issued token
     * authenticates the call. Every 200 response may rotate the token; the
     * latest token is kept for subsequent requests.
     */
    async getSession(): Promise<SessionOutcome> {
      const loginCode = getLoginCode();
      const previousToken = currentToken;
      if (loginCode) {
        // Prefer the freshest credential: a one-time code beats a possibly
        // stale token; it is consumed exactly once at the BFF.
        currentToken = loginCode;
      }
      const response = await request(BFF_SESSION_PATH);
      if (!response) {
        if (loginCode) currentToken = previousToken;
        return { kind: "unreachable" };
      }
      if (!response.ok) {
        if (isStatusUnauthorized(response.status)) {
          clearStoredSession();
          clearStoredApiToken();
          currentToken = undefined;
        }
        if (loginCode) currentToken = previousToken;
        return { kind: "unauthenticated" };
      }
      let body: unknown;
      try {
        body = await response.json();
      } catch {
        return { kind: "unauthenticated" };
      }
      const envelope = (body ?? null) as { session?: unknown; token?: unknown } | null;
      const session = parseMemberSessionView(envelope?.session);
      if (!session) return { kind: "unauthenticated" };
      if (isSessionExpired(session, now())) {
        // BFF handed out a view already past expiry: treat as signed out.
        clearStoredSession();
        return { kind: "unauthenticated" };
      }
      if (isMemberApiTokenShape(envelope?.token)) {
        currentToken = envelope.token;
        saveApiToken(currentToken);
      }
      if (loginCode) {
        // Consumed successfully: strip it from the URL (one-time, shared
        // history hygiene). Token stays in memory + sessionStorage.
        clearLoginCode();
      }
      saveSession(session);
      return { kind: "authenticated", session };
    },

    /**
     * Navigate to the BFF login (Discord OAuth starts there). Returns the
     * URL navigated to, or `undefined` when no navigation happened (no
     * `window`, e.g. prerender / tests) — callers may use it as a link href.
     */
    login(returnTo?: string): string | undefined {
      const url = buildLoginUrl(baseUrl, returnTo);
      return navigateToLogin(baseUrl, returnTo) ? url : undefined;
    },

    /** BFF-side sign-out, then drop the locally cached session view + token. */
    async logout(returnTo?: string): Promise<string> {
      const url = buildLogoutUrl(baseUrl, returnTo);
      await request(BFF_LOGOUT_PATH, { method: "POST" });
      clearStoredSession();
      clearStoredApiToken();
      currentToken = undefined;
      return url;
    },

    /**
     * Fetch member-only content. The authz boundary is enforced HERE first:
     * without an active session no request is made at all and the guard
     * returns `undefined`, so member data can never be requested or handed
     * to a view without a session. The BFF re-checks the session server-side.
     */
    async fetchMemberContent(
      contentPath: string,
      session: MemberSessionView | undefined,
    ): Promise<MemberContentOutcome> {
      const guarded: MemberData<string> | undefined = guardMemberData(contentPath, session, now());
      if (!guarded) return { kind: "unauthorized" };
      const path = guarded.data;
      if (!path.startsWith("/") || path.startsWith("//")) return { kind: "error" };
      const response = await request(path);
      if (!response) return { kind: "error" };
      if (isStatusUnauthorized(response.status)) {
        clearStoredSession();
        clearStoredApiToken();
        currentToken = undefined;
        return { kind: "unauthorized" };
      }
      if (!response.ok) return { kind: "error" };
      let data: unknown;
      try {
        data = await response.json();
      } catch {
        return { kind: "error" };
      }
      return { kind: "ok", data };
    },

    /** Locally cached session view (fast path; never the credential). */
    cachedSession(): MemberSessionView | undefined {
      return loadStoredSession();
    },
  };
}

export type MemberApiClient = ReturnType<typeof createMemberApiClient>;
