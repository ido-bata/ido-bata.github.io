/**
 * Integration tests: member-auth BFF full flow (issue #33, ADR-0004).
 *
 * In-process only (`app.request()`, zero external network): login → callback
 * (state existence / expiry / replay) → session → content allowed/denied →
 * logout (server-side invalidation + cookie clear). All payloads here are
 * contract fixtures.
 */

import { describe, expect, it } from "vitest";

import { createMemberApp } from "../src/member/app";
import { LOGIN_CODE_PREFIX } from "../src/member/session-store";
import { createFakeOAuthProvider } from "../src/member/fake-provider";
import {
  InMemoryMemberSessionStore,
  InMemoryOAuthStateStore,
  InMemorySessionCredentials,
} from "../src/member/session-store";
import type { MemberAppConfig } from "../src/member/app";

const SITE_ORIGIN = "https://ido-bata.github.io";
const BFF_ORIGIN = "https://bff.example";
const COOKIE_NAME = "ido-bata.member-session";
const NOW = 1_700_000_000_000;
const SESSION_TTL = 3_600;

function makeHarness(overrides: Partial<MemberAppConfig> = {}) {
  let current = NOW;
  const now = () => current;
  const config: MemberAppConfig = {
    siteOrigin: SITE_ORIGIN,
    bffOrigin: BFF_ORIGIN,
    cookieName: COOKIE_NAME,
    cookieSecure: true,
    sessionTtlSeconds: SESSION_TTL,
    apiTokenTtlSeconds: 600,
    loginCodeTtlSeconds: 60,
    stateTtlSeconds: 600,
    ...overrides,
  };
  const sessions = new InMemoryMemberSessionStore({ now, ttlSeconds: config.sessionTtlSeconds });
  const states = new InMemoryOAuthStateStore({ now, ttlSeconds: config.stateTtlSeconds });
  const credentials = new InMemorySessionCredentials({ now });
  const app = createMemberApp({
    provider: createFakeOAuthProvider(),
    sessions,
    states,
    credentials,
    config,
    now,
  });
  return {
    app,
    sessions,
    states,
    credentials,
    config,
    advance: (ms: number) => {
      current += ms;
    },
  };
}

function sessionCookieFrom(res: Response): string {
  const setCookie = res.headers.get("Set-Cookie");
  if (!setCookie) throw new Error("expected Set-Cookie on callback response");
  return setCookie.split(";")[0]!;
}

/** Drive login + callback to a landed session; returns cookie + login code. */
async function loginThroughCallback(
  h: ReturnType<typeof makeHarness>,
  returnTo = "/members",
): Promise<{ cookie: string; loginCode: string; location: string }> {
  const login = await h.app.request(`/api/auth/login?return_to=${encodeURIComponent(returnTo)}`);
  expect(login.status).toBe(302);
  const authorizeUrl = new URL(login.headers.get("Location")!, BFF_ORIGIN);
  const state = authorizeUrl.searchParams.get("state");
  expect(state).toBeTruthy();
  const callback = await h.app.request(
    `/api/auth/callback/discord?code=fixture-code&state=${encodeURIComponent(state!)}`,
  );
  expect(callback.status).toBe(302);
  const location = callback.headers.get("Location")!;
  const target = new URL(location);
  const loginCode = target.searchParams.get("login_code");
  expect(loginCode).toMatch(new RegExp(`^${LOGIN_CODE_PREFIX}_[0-9a-f]{64}$`));
  return { cookie: sessionCookieFrom(callback), loginCode: loginCode!, location };
}

describe("GET /api/auth/login", () => {
  it("redirects to the provider authorize URL with a generated state and no-store", async () => {
    const h = makeHarness();
    const res = await h.app.request("/api/auth/login?return_to=/members");
    expect(res.status).toBe(302);
    const location = res.headers.get("Location")!;
    expect(location).toContain("/_fake/oauth/authorize?state=");
    expect(new URL(location, BFF_ORIGIN).searchParams.get("state")).toMatch(/^st_[0-9a-f]{64}$/);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
  });

  it("binds the sanitized return_to to the stored state (open-redirect hardening)", async () => {
    const h = makeHarness();
    const res = await h.app.request(
      `/api/auth/login?return_to=${encodeURIComponent("https://evil.example/steal")}`,
    );
    expect(res.status).toBe(302);
    const state = new URL(res.headers.get("Location")!, BFF_ORIGIN).searchParams.get("state")!;
    const callback = await h.app.request(
      `/api/auth/callback/discord?code=fixture-code&state=${state}`,
    );
    const target = new URL(callback.headers.get("Location")!);
    // Hostile absolute return_to collapses to the site-relative default "/".
    expect(target.origin).toBe(SITE_ORIGIN);
    expect(target.pathname).toBe("/");
  });
});

describe("GET /api/auth/callback/discord — state validation", () => {
  it("rejects an unknown state (400)", async () => {
    const h = makeHarness();
    const res = await h.app.request("/api/auth/callback/discord?code=x&state=does-not-exist");
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "invalid_state" });
  });

  it("rejects an expired state (400)", async () => {
    const h = makeHarness();
    const login = await h.app.request("/api/auth/login");
    const state = new URL(login.headers.get("Location")!, BFF_ORIGIN).searchParams.get("state")!;
    h.advance(601_000); // state TTL is 600 s
    const res = await h.app.request(`/api/auth/callback/discord?code=x&state=${state}`);
    expect(res.status).toBe(400);
  });

  it("rejects a missing state and a missing code (400)", async () => {
    const h = makeHarness();
    expect((await h.app.request("/api/auth/callback/discord?code=x")).status).toBe(400);
    const login = await h.app.request("/api/auth/login");
    const state = new URL(login.headers.get("Location")!, BFF_ORIGIN).searchParams.get("state")!;
    expect((await h.app.request(`/api/auth/callback/discord?state=${state}`)).status).toBe(400);
  });

  it("rejects a replayed state (single-use)", async () => {
    const h = makeHarness();
    const login = await h.app.request("/api/auth/login");
    const state = new URL(login.headers.get("Location")!, BFF_ORIGIN).searchParams.get("state")!;
    const first = await h.app.request(
      `/api/auth/callback/discord?code=fixture-code&state=${state}`,
    );
    expect(first.status).toBe(302);
    const replay = await h.app.request(
      `/api/auth/callback/discord?code=fixture-code&state=${state}`,
    );
    expect(replay.status).toBe(400);
    expect(await replay.json()).toEqual({ error: "invalid_state" });
  });

  it("on success: sets the session cookie, redirects to sanitized return_to with a one-time login code", async () => {
    const h = makeHarness();
    const { cookie, loginCode, location } = await loginThroughCallback(h);
    const target = new URL(location);
    expect(target.origin).toBe(SITE_ORIGIN);
    expect(target.pathname).toBe("/members");
    // The Set-Cookie value's first attribute pair is the opaque session ID.
    expect(cookie).toMatch(new RegExp(`^${COOKIE_NAME.replace(".", "\\.")}=sess_[0-9a-f]{64}$`));
    expect(loginCode).toMatch(/^mboot_/);
  });

  it("reports provider-reported OAuth errors via auth_error on the site return path", async () => {
    const h = makeHarness();
    const login = await h.app.request("/api/auth/login?return_to=/members");
    const state = new URL(login.headers.get("Location")!, BFF_ORIGIN).searchParams.get("state")!;
    const res = await h.app.request(
      `/api/auth/callback/discord?error=access_denied&state=${state}`,
    );
    expect(res.status).toBe(302);
    const target = new URL(res.headers.get("Location")!);
    expect(target.pathname).toBe("/members");
    expect(target.searchParams.get("auth_error")).toBe("access_denied");
    expect(target.searchParams.get("login_code")).toBeNull();
  });
});

describe("GET /api/auth/session", () => {
  it("200 { session, token } with a valid cookie; view matches the MemberSessionView contract", async () => {
    const h = makeHarness();
    const { cookie } = await loginThroughCallback(h);
    const res = await h.app.request("/api/auth/session", { headers: { Cookie: cookie } });
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      session: { subject: string; displayName: string; expiresAt: number };
      token: string;
    };
    expect(body.session.subject).toBe("fake-member-0001");
    expect(body.session.displayName).toBe("FAKE メンバー (fixture)");
    expect(body.session.expiresAt).toBe(NOW + SESSION_TTL * 1000);
    expect(body.token).toMatch(/^mapi_[0-9a-f]{64}$/);
    expect(Object.keys(body.session).sort()).toEqual(["displayName", "expiresAt", "subject"]);
  });

  it("401 without any credential", async () => {
    const h = makeHarness();
    const res = await h.app.request("/api/auth/session");
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: "unauthorized" });
  });

  it("accepts a bearer API token and rotates it; the one-time login code is single-use", async () => {
    const h = makeHarness();
    const { loginCode } = await loginThroughCallback(h);
    const first = await h.app.request("/api/auth/session", {
      headers: { Authorization: `Bearer ${loginCode}` },
    });
    expect(first.status).toBe(200);
    const token1 = ((await first.json()) as { token: string }).token;

    // Login code replay: rejected (single-use).
    const replay = await h.app.request("/api/auth/session", {
      headers: { Authorization: `Bearer ${loginCode}` },
    });
    expect(replay.status).toBe(401);

    // API token works and rotates.
    const second = await h.app.request("/api/auth/session", {
      headers: { Authorization: `Bearer ${token1}` },
    });
    expect(second.status).toBe(200);
    const token2 = ((await second.json()) as { token: string }).token;
    expect(token2).toMatch(/^mapi_[0-9a-f]{64}$/);
    expect(
      (await h.app.request("/api/auth/session", { headers: { Authorization: `Bearer ${token1}` } }))
        .status,
    ).toBe(200);
    expect(
      (await h.app.request("/api/auth/session", { headers: { Authorization: `Bearer ${token2}` } }))
        .status,
    ).toBe(200);
  });

  it("401 once the session expires at the BFF (source of truth)", async () => {
    const h = makeHarness();
    const { cookie } = await loginThroughCallback(h);
    h.advance(SESSION_TTL * 1000 + 1);
    const res = await h.app.request("/api/auth/session", { headers: { Cookie: cookie } });
    expect(res.status).toBe(401);
  });

  it("401 for a foreign/unknown session id", async () => {
    const h = makeHarness();
    await loginThroughCallback(h);
    const res = await h.app.request("/api/auth/session", {
      headers: { Cookie: `${COOKIE_NAME}=${"ab".repeat(32)}` },
    });
    expect(res.status).toBe(401);
  });
});

describe("GET /api/members/content — the authorization boundary", () => {
  it("200 with clearly-marked fixture content for a valid session", async () => {
    const h = makeHarness();
    const { cookie } = await loginThroughCallback(h);
    const res = await h.app.request("/api/members/content", { headers: { Cookie: cookie } });
    expect(res.status).toBe(200);
    const body = (await res.json()) as { fixture: boolean; notice: string };
    expect(body.fixture).toBe(true);
    expect(body.notice).toContain("fixture");
    expect(res.headers.get("Cache-Control")).toBe("no-store");
  });

  it("200 with a bearer token; 401 without any session", async () => {
    const h = makeHarness();
    const { cookie } = await loginThroughCallback(h);
    const sessionRes = await h.app.request("/api/auth/session", { headers: { Cookie: cookie } });
    const { token } = (await sessionRes.json()) as { token: string };
    const withToken = await h.app.request("/api/members/content", {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(withToken.status).toBe(200);
    const without = await h.app.request("/api/members/content");
    expect(without.status).toBe(401);
  });

  it("401 with an expired session and with a foreign session", async () => {
    const h = makeHarness();
    const { cookie } = await loginThroughCallback(h);
    h.advance(SESSION_TTL * 1000 + 1);
    expect(
      (await h.app.request("/api/members/content", { headers: { Cookie: cookie } })).status,
    ).toBe(401);
    const foreign = await h.app.request("/api/members/content", {
      headers: { Cookie: `${COOKIE_NAME}=${"cd".repeat(32)}` },
    });
    expect(foreign.status).toBe(401);
  });
});

describe("POST /api/auth/logout", () => {
  it("invalidates the session server-side, clears the cookie, and denies content afterwards", async () => {
    const h = makeHarness();
    const { cookie } = await loginThroughCallback(h);
    const sessionRes = await h.app.request("/api/auth/session", { headers: { Cookie: cookie } });
    const { token } = (await sessionRes.json()) as { token: string };

    const res = await h.app.request("/api/auth/logout", {
      method: "POST",
      headers: { Origin: SITE_ORIGIN, Cookie: cookie },
    });
    expect(res.status).toBe(204);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    const clearCookie = res.headers.get("Set-Cookie")!;
    expect(clearCookie).toContain(`${COOKIE_NAME}=`);
    expect(clearCookie).toContain("Max-Age=0");
    expect(clearCookie).toContain("HttpOnly");

    // Server-side invalidation: cookie, previously-issued token, content.
    expect((await h.app.request("/api/auth/session", { headers: { Cookie: cookie } })).status).toBe(
      401,
    );
    expect(
      (
        await h.app.request("/api/members/content", {
          headers: { Authorization: `Bearer ${token}` },
        })
      ).status,
    ).toBe(401);
  });

  it("is idempotent for an anonymous caller", async () => {
    const h = makeHarness();
    const res = await h.app.request("/api/auth/logout", {
      method: "POST",
      headers: { Origin: SITE_ORIGIN },
    });
    expect(res.status).toBe(204);
  });
});
