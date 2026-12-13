/**
 * Member-auth BFF app (ADR-0004 / issue #33).
 *
 * Endpoint contract (must match `src/lib/member-auth/` on the site):
 *
 *   GET  /api/auth/login              302 → provider authorize URL (state
 *                                     generated + stored here, return_to
 *                                     bound to it); 503 when the provider
 *                                     is unconfigured (safe disable).
 *   GET  /api/auth/callback/discord   state validation (existence / expiry /
 *                                     single-use), code exchange, guild
 *                                     membership check, session creation,
 *                                     HttpOnly cookie + one-time login code
 *                                     appended to the sanitized return_to.
 *   POST /api/auth/logout             server-side session invalidation +
 *                                     cookie clear; same-origin enforced.
 *   GET  /api/auth/session            200 { session: MemberSessionView,
 *                                     token: string } | 401
 *   GET  /api/members/content         200 fixture content (session) | 401
 *
 * ## Transport decision (ADR-0004, amended)
 *
 * Production has the site on `ido-bata.github.io` and the BFF on a
 * different origin — cross-site. Third-party cookies are NOT a load-bearing
 * mechanism here (Safari ITP blocks them outright, Chrome is in a 3PCD
 * phase-out; CHIPS/Partitioned cookies are not available in Safari at all).
 * Instead (option a):
 *
 * - The BFF keeps an HttpOnly + Secure + SameSite=Lax cookie for its own
 *   first-party navigations (login/callback/logout redirects) — never
 *   required for the static site's API calls.
 * - Every session-endpoint response carries a short-lived opaque API token
 *   (`mapi_…`, default 10 min); the static site calls the BFF with
 *   `Authorization: Bearer …`. The token is bound to a live server-side
 *   session, so logout/expiry revokes it.
 * - The OAuth callback appends a ONE-TIME login code (`mboot_…`, default
 *   60 s) to the sanitized return_to; the page exchanges it at the session
 *   endpoint for its first API token. No third-party cookie is ever needed.
 *
 * All responses on /api/* carry `Cache-Control: no-store`.
 */

import { Hono } from "hono";
import type { Context } from "hono";

import { sanitizeReturnTo } from "../../../src/lib/member-auth/oauth-redirect";
import { readCookie, serializeSessionCookie, serializeSessionCookieClear } from "../lib/cookie";
import { corsHeadersFor } from "../lib/cors";
import type { CorsConfig } from "../lib/cors";
import { MEMBER_CONTENT_FIXTURE } from "./fixture";
import type {
  MemberSessionRecord,
  MemberSessionStore,
  OAuthProvider,
  OAuthStateStore,
} from "./ports";
import type { InMemorySessionCredentials } from "./session-store";
import { API_TOKEN_PREFIX, LOGIN_CODE_PREFIX } from "./session-store";

/** Query parameter carrying the one-time login hand-off code (site twin: `LOGIN_CODE_PARAM`). */
export const LOGIN_CODE_PARAM = "login_code";

export type MemberAppConfig = {
  /**
   * Exact site origin used for CORS, CSRF origin checks and the callback
   * redirect target. `https://` (loopback `http://` allowed for local dev).
   */
  siteOrigin: string;
  /** The BFF's own origin (optional; allowed in same-origin CSRF checks). */
  bffOrigin?: string | undefined;
  cookieName: string;
  cookieSecure: boolean;
  sessionTtlSeconds: number;
  apiTokenTtlSeconds: number;
  loginCodeTtlSeconds: number;
  stateTtlSeconds: number;
};

export type MemberAppDeps = {
  /** `undefined` = provider unconfigured: OAuth endpoints safely disabled. */
  provider: OAuthProvider | undefined;
  sessions: MemberSessionStore;
  states: OAuthStateStore;
  credentials: InMemorySessionCredentials;
  config: MemberAppConfig;
  /** Injectable clock (expiry logic in tests). Defaults to `Date.now`. */
  now?: (() => number) | undefined;
};

type Auth = { kind: "session"; session: MemberSessionRecord } | { kind: "none" };

function parseBearer(header: string | undefined): string | undefined {
  if (!header) return undefined;
  const match = /^Bearer[ ]+(\S+)$/i.exec(header.trim());
  const value = match?.[1];
  return value && value.length > 0 ? value : undefined;
}

function isSessionLive(
  session: MemberSessionRecord | undefined,
  now: number,
): session is MemberSessionRecord {
  return session !== undefined && session.expiresAt > now;
}

function isValidBearerKind(value: string): boolean {
  return value.startsWith(`${API_TOKEN_PREFIX}_`) || value.startsWith(`${LOGIN_CODE_PREFIX}_`);
}

function toSessionView(session: MemberSessionRecord) {
  return {
    subject: session.subject,
    displayName: session.displayName,
    expiresAt: session.expiresAt,
  };
}

export function createMemberApp(deps: MemberAppDeps): Hono {
  const { provider, sessions, states, credentials, config } = deps;
  const now = deps.now ?? (() => Date.now());

  const corsConfig: CorsConfig = {
    allowedOrigins: config.bffOrigin ? [config.siteOrigin, config.bffOrigin] : [config.siteOrigin],
  };

  const app = new Hono();

  // no-store on EVERY /api/* response (session endpoints must never be cached).
  app.use("/api/*", async (c, next) => {
    await next();
    c.header("Cache-Control", "no-store");
  });

  // Strict CORS allowlist; exact origins only, never a wildcard with credentials.
  app.use("/api/*", async (c, next) => {
    const origin = c.req.header("Origin");
    await next();
    const corsHeaders = corsHeadersFor(corsConfig, origin);
    if (corsHeaders) {
      for (const [name, value] of Object.entries(corsHeaders)) {
        c.header(name, value);
      }
    }
  });

  app.on("OPTIONS", "/api/*", (c) => {
    const corsHeaders = corsHeadersFor(corsConfig, c.req.header("Origin"), { preflight: true });
    return c.newResponse(null, 204, corsHeaders ?? {});
  });

  /**
   * Resolve the caller's session: short-lived API token, then the BFF
   * first-party cookie. `allowLoginCode` additionally accepts (and
   * consumes) a one-time login code — the session endpoint only.
   */
  async function resolveSession(c: Context, allowLoginCode: boolean): Promise<Auth> {
    const bearer = parseBearer(c.req.header("Authorization"));
    if (bearer && isValidBearerKind(bearer) && bearer.startsWith(`${API_TOKEN_PREFIX}_`)) {
      const tokenRecord = credentials.getApiToken(bearer);
      if (tokenRecord) {
        const session = await sessions.get(tokenRecord.sessionId);
        if (isSessionLive(session, now())) return { kind: "session", session };
      }
    }
    const cookieSessionId = readCookie(c.req.header("Cookie"), config.cookieName);
    if (cookieSessionId) {
      const session = await sessions.get(cookieSessionId);
      if (isSessionLive(session, now())) return { kind: "session", session };
    }
    if (allowLoginCode && bearer && bearer.startsWith(`${LOGIN_CODE_PREFIX}_`)) {
      const codeRecord = credentials.consumeLoginCode(bearer);
      if (codeRecord) {
        const session = await sessions.get(codeRecord.sessionId);
        if (isSessionLive(session, now())) return { kind: "session", session };
      }
    }
    return { kind: "none" };
  }

  function unauthorized(c: Context) {
    return c.json({ error: "unauthorized" }, 401);
  }

  function disabled(c: Context) {
    return c.json({ error: "member_auth_disabled" }, 503);
  }

  function buildCallbackTarget(
    returnTo: string,
    loginCode: string | undefined,
    authError: string | undefined,
  ): string {
    const target = new URL(`${config.siteOrigin}${returnTo}`);
    if (authError !== undefined) {
      // Provider-reported failures land back on the site with a bounded,
      // non-secret error marker the UI can show.
      const safe = /^[a-z_]{1,64}$/i.test(authError) ? authError : "unknown_error";
      target.searchParams.set("auth_error", safe);
    }
    if (loginCode !== undefined) {
      target.searchParams.set(LOGIN_CODE_PARAM, loginCode);
    }
    return target.toString();
  }

  // ---------------------------------------------------------------- login
  app.get("/api/auth/login", async (c) => {
    if (!provider) return disabled(c);
    const returnTo = sanitizeReturnTo(c.req.query("return_to"));
    const state = await states.create({ returnTo });
    const authorizeUrl = await provider.createAuthorizeUrl(state.state);
    return c.redirect(authorizeUrl, 302);
  });

  // ------------------------------------------------------------- callback
  app.get("/api/auth/callback/discord", async (c) => {
    if (!provider) return disabled(c);

    const stateValue = c.req.query("state");
    const code = c.req.query("code");
    // Consume is single-use: expired / unknown / already-used states all
    // fail identically (existence, expiry and replay are one rejection).
    const state = stateValue ? await states.consume(stateValue) : undefined;
    if (!state) {
      return c.json({ error: "invalid_state" }, 400);
    }

    // Provider-reported OAuth failures (e.g. the user denied consent) come
    // without a code; land back on the site with a bounded error marker.
    const oauthError = c.req.query("error");
    if (oauthError !== undefined) {
      return c.redirect(buildCallbackTarget(state.returnTo, undefined, oauthError), 302);
    }
    if (!code) {
      return c.json({ error: "invalid_state" }, 400);
    }

    let identity;
    let membership;
    try {
      const { accessToken } = await provider.exchangeCode(code);
      identity = await provider.getIdentity(accessToken);
      membership = await provider.checkGuildMembership(accessToken, identity.subject);
    } catch (error) {
      // Provider failure: never leak internals; the state is already consumed.
      void error;
      return c.json({ error: "oauth_provider_failure" }, 502);
    }

    if (!membership.isMember || !membership.hasRequiredRole) {
      return c.redirect(buildCallbackTarget(state.returnTo, undefined, "not_a_member"), 302);
    }

    const session = await sessions.create({
      subject: identity.subject,
      displayName: identity.displayName,
    });
    const loginCodeRecord = credentials.createLoginCode(
      session.sessionId,
      config.loginCodeTtlSeconds,
    );

    // Cookie is BFF-first-party (HttpOnly + Secure + SameSite=Lax): used for
    // BFF-owned navigations; the static site authenticates with the one-time
    // login code now appended to the return_to, then with short-lived API tokens.
    c.header(
      "Set-Cookie",
      serializeSessionCookie(
        {
          name: config.cookieName,
          secure: config.cookieSecure,
          maxAgeSeconds: config.sessionTtlSeconds,
        },
        session.sessionId,
      ),
    );
    return c.redirect(buildCallbackTarget(state.returnTo, loginCodeRecord.code, undefined), 302);
  });

  // -------------------------------------------------------------- session
  app.get("/api/auth/session", async (c) => {
    const auth = await resolveSession(c, true);
    if (auth.kind === "none") return unauthorized(c);
    // Fresh short-lived API token on every confirmed session: the static
    // site switches to bearer transport immediately and never depends on
    // third-party cookies.
    const token = credentials.issueApiToken(auth.session.sessionId, config.apiTokenTtlSeconds);
    return c.json({ session: toSessionView(auth.session), token: token.token }, 200);
  });

  // -------------------------------------------------------------- content
  app.get("/api/members/content", async (c) => {
    const auth = await resolveSession(c, false);
    if (auth.kind === "none") return unauthorized(c);
    // Sole authorization boundary for member content (ADR-0004). Payload is
    // the clearly-marked contract fixture; real content is undecided.
    return c.json(MEMBER_CONTENT_FIXTURE, 200);
  });

  // --------------------------------------------------------------- logout
  app.post("/api/auth/logout", async (c) => {
    // CSRF / same-origin enforcement: a browser POST always carries Origin.
    // - Foreign Origin (cookie-forgery attempt): rejected outright.
    // - No Origin at all: only acceptable for a bearer-authenticated
    //   non-browser client — cookie-only requests without Origin are 403.
    const origin = c.req.header("Origin");
    if (origin !== undefined) {
      if (!corsConfig.allowedOrigins.includes(origin)) {
        return c.json({ error: "csrf_origin_rejected" }, 403);
      }
    } else {
      const bearer = parseBearer(c.req.header("Authorization"));
      if (!bearer) {
        return c.json({ error: "csrf_origin_required" }, 403);
      }
    }

    const auth = await resolveSession(c, false);
    if (auth.kind === "session") {
      await sessions.delete(auth.session.sessionId);
      credentials.deleteAllForSession(auth.session.sessionId);
    }
    c.header(
      "Set-Cookie",
      serializeSessionCookieClear({
        name: config.cookieName,
        secure: config.cookieSecure,
        maxAgeSeconds: config.sessionTtlSeconds,
      }),
    );
    return c.body(null, 204);
  });

  return app;
}
