/**
 * Thin API client for the future Cloudflare Workers BFF (ADR-0004 / issue #33).
 *
 * Endpoint contract (the only surface this site depends on — implemented by
 * the BFF once the Workers deployment is approved):
 *
 *   GET  {BASE}/api/auth/login     302 -> Discord OAuth (BFF owns state,
 *                                  redirect_uri, secrets), then back to the
 *                                  site's `return_to` after the callback
 *   GET  {BASE}/api/auth/callback/discord   BFF-internal OAuth callback;
 *                                  sets HttpOnly session cookie on the BFF
 *   POST {BASE}/api/auth/logout    clears the BFF session cookie
 *   GET  {BASE}/api/auth/session   200 { session: MemberSessionView } | 401
 *   GET  {BASE}/{contentPath}      member-only content; 401 without session
 *
 * All requests use `credentials: "include"` so the BFF's HttpOnly cookie
 * rides along; this site never reads, stores, or logs that cookie or any
 * token. The client is deliberately dependency-free: `fetch` and `window`
 * are injectable so tests can run against fixtures.
 */

import {
  BFF_LOGOUT_PATH,
  BFF_SESSION_PATH,
  buildLoginUrl,
  buildLogoutUrl,
  navigateToLogin,
} from "./oauth-redirect";
import { clearStoredSession, loadStoredSession, saveSession } from "./session-store";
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
};

function isStatusUnauthorized(status: number): boolean {
  return status === 401 || status === 403;
}

/**
 * Create the member BFF client. Thin on purpose: every method maps 1:1 to
 * the endpoint contract above plus the local session-view cache.
 */
export function createMemberApiClient(options: MemberApiClientOptions) {
  const { baseUrl, now = Date.now } = options;
  const fetchImpl: MemberFetch = options.fetchImpl ?? ((input, init) => fetch(input, init));

  async function request(path: string, init?: RequestInit): Promise<Response | undefined> {
    try {
      return await fetchImpl(`${baseUrl}${path}`, {
        credentials: "include",
        ...init,
        headers: { Accept: "application/json", ...(init?.headers ?? {}) },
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
     */
    async getSession(): Promise<SessionOutcome> {
      const response = await request(BFF_SESSION_PATH);
      if (!response) return { kind: "unreachable" };
      if (!response.ok) {
        if (isStatusUnauthorized(response.status)) clearStoredSession();
        return { kind: "unauthenticated" };
      }
      let body: unknown;
      try {
        body = await response.json();
      } catch {
        return { kind: "unauthenticated" };
      }
      const raw = (body as { session?: unknown } | null)?.session;
      const session = parseMemberSessionView(raw);
      if (!session) return { kind: "unauthenticated" };
      if (isSessionExpired(session, now())) {
        // BFF handed out a view already past expiry: treat as signed out.
        clearStoredSession();
        return { kind: "unauthenticated" };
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

    /** BFF-side sign-out, then drop the locally cached session view. */
    async logout(returnTo?: string): Promise<string> {
      const url = buildLogoutUrl(baseUrl, returnTo);
      await request(BFF_LOGOUT_PATH, { method: "POST" });
      clearStoredSession();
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
