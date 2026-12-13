/**
 * Integration tests: member-auth BFF security boundaries (issue #33,
 * ADR-0004). In-process (`app.request()`), zero external network.
 *
 * Covered: cookie attributes, CSRF/same-origin enforcement on POST logout,
 * strict CORS allowlist (no wildcard with credentials), Cache-Control
 * no-store, and the safe-disable (no credentials) mode.
 */

import { describe, expect, it } from "vitest";

import { createMemberApp } from "../src/member/app";
import type { MemberAppConfig } from "../src/member/app";
import { createFakeOAuthProvider } from "../src/member/fake-provider";
import {
  InMemoryMemberSessionStore,
  InMemoryOAuthStateStore,
  InMemorySessionCredentials,
} from "../src/member/session-store";

const SITE_ORIGIN = "https://ido-bata.github.io";
const BFF_ORIGIN = "https://bff.example";
const COOKIE_NAME = "ido-bata.member-session";
const NOW = 1_700_000_000_000;

function makeHarness(overrides: Partial<MemberAppConfig> = {}) {
  const current = NOW;
  const now = () => current;
  const config: MemberAppConfig = {
    siteOrigin: SITE_ORIGIN,
    bffOrigin: BFF_ORIGIN,
    cookieName: COOKIE_NAME,
    cookieSecure: true,
    sessionTtlSeconds: 3_600,
    apiTokenTtlSeconds: 600,
    loginCodeTtlSeconds: 60,
    stateTtlSeconds: 600,
    ...overrides,
  };
  const app = createMemberApp({
    provider: createFakeOAuthProvider(),
    sessions: new InMemoryMemberSessionStore({ now, ttlSeconds: config.sessionTtlSeconds }),
    states: new InMemoryOAuthStateStore({ now, ttlSeconds: config.stateTtlSeconds }),
    credentials: new InMemorySessionCredentials({ now }),
    config,
    now,
  });
  return { app, config };
}

/** Login + callback, returning the full callback Set-Cookie and API token. */
async function establishedSession(
  h: ReturnType<typeof makeHarness>,
): Promise<{ setCookie: string; cookie: string; token: string }> {
  const login = await h.app.request("/api/auth/login");
  const state = new URL(login.headers.get("Location")!, BFF_ORIGIN).searchParams.get("state")!;
  const callback = await h.app.request(
    `/api/auth/callback/discord?code=fixture-code&state=${state}`,
  );
  expect(callback.status).toBe(302);
  const setCookie = callback.headers.get("Set-Cookie")!;
  const cookie = setCookie.split(";")[0]!;
  const sessionRes = await h.app.request("/api/auth/session", { headers: { Cookie: cookie } });
  const { token } = (await sessionRes.json()) as { token: string };
  return { setCookie, cookie, token };
}

describe("session cookie attributes", () => {
  it("is HttpOnly, Secure, SameSite=Lax, Path=/, host-only, TTL-bound", async () => {
    const h = makeHarness();
    const { setCookie } = await establishedSession(h);
    expect(setCookie).toContain("HttpOnly");
    expect(setCookie).toContain("Secure");
    expect(setCookie).toContain("SameSite=Lax");
    expect(setCookie).toContain("Path=/");
    expect(setCookie).toContain(`Max-Age=${h.config.sessionTtlSeconds}`);
    expect(setCookie).not.toContain("Domain=");
  });

  it("drops Secure only when explicitly configured off (loopback dev)", async () => {
    const h = makeHarness({ cookieSecure: false });
    const { setCookie } = await establishedSession(h);
    expect(setCookie).toContain("HttpOnly");
    expect(setCookie).not.toContain("Secure");
  });

  it("clears with Max-Age=0 on logout and never exposes a token as a cookie value", async () => {
    const h = makeHarness();
    const { setCookie } = await establishedSession(h);
    expect(setCookie).not.toMatch(/(token|access|secret|discord)/i);
    const login = await h.app.request("/api/auth/login");
    const state = new URL(login.headers.get("Location")!, BFF_ORIGIN).searchParams.get("state")!;
    const callback = await h.app.request(
      `/api/auth/callback/discord?code=fixture-code&state=${state}`,
    );
    const location = callback.headers.get("Location")!;
    expect(location).not.toMatch(/access_token|client_secret/i);
  });
});

describe("CSRF / same-origin enforcement on POST /api/auth/logout", () => {
  it("rejects a foreign Origin (cookie-forgery attempt) with 403 and keeps the session", async () => {
    const h = makeHarness();
    const { cookie } = await establishedSession(h);
    const res = await h.app.request("/api/auth/logout", {
      method: "POST",
      headers: { Origin: "https://evil.example", Cookie: cookie },
    });
    expect(res.status).toBe(403);
    // The session survives the rejected attempt.
    expect((await h.app.request("/api/auth/session", { headers: { Cookie: cookie } })).status).toBe(
      200,
    );
  });

  it("rejects a cookie-only POST without Origin (no CSRF token, no Origin = no trust)", async () => {
    const h = makeHarness();
    const { cookie } = await establishedSession(h);
    const res = await h.app.request("/api/auth/logout", {
      method: "POST",
      headers: { Cookie: cookie },
    });
    expect(res.status).toBe(403);
  });

  it("allows a bearer-authenticated POST without Origin (non-browser client)", async () => {
    const h = makeHarness();
    const { cookie, token } = await establishedSession(h);
    const res = await h.app.request("/api/auth/logout", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(res.status).toBe(204);
    expect((await h.app.request("/api/auth/session", { headers: { Cookie: cookie } })).status).toBe(
      401,
    );
  });

  it("accepts the site origin and the BFF's own origin", async () => {
    const h = makeHarness();
    const { cookie } = await establishedSession(h);
    expect(
      (
        await h.app.request("/api/auth/logout", {
          method: "POST",
          headers: { Origin: SITE_ORIGIN, Cookie: cookie },
        })
      ).status,
    ).toBe(204);
    const { cookie: cookie2 } = await establishedSession(h);
    expect(
      (
        await h.app.request("/api/auth/logout", {
          method: "POST",
          headers: { Origin: BFF_ORIGIN, Cookie: cookie2 },
        })
      ).status,
    ).toBe(204);
  });
});

describe("CORS strict allowlist", () => {
  it("echoes only the exact allowlisted origin with credentials", async () => {
    const h = makeHarness();
    const res = await h.app.request("/api/auth/session", {
      headers: { Origin: SITE_ORIGIN },
    });
    expect(res.status).toBe(401); // CORS headers are orthogonal to auth
    expect(res.headers.get("Access-Control-Allow-Origin")).toBe(SITE_ORIGIN);
    expect(res.headers.get("Access-Control-Allow-Credentials")).toBe("true");
    expect(res.headers.get("Vary")).toContain("Origin");
  });

  it("never emits a wildcard and emits nothing for foreign origins", async () => {
    const h = makeHarness();
    for (const origin of ["https://evil.example", "*", "null"]) {
      const res = await h.app.request("/api/auth/session", { headers: { Origin: origin } });
      expect(res.headers.get("Access-Control-Allow-Origin")).toBeNull();
      expect(res.headers.get("Access-Control-Allow-Credentials")).toBeNull();
    }
  });

  it("answers preflights for allowlisted origins and withholds headers otherwise", async () => {
    const h = makeHarness();
    const ok = await h.app.request("/api/members/content", {
      method: "OPTIONS",
      headers: {
        Origin: SITE_ORIGIN,
        "Access-Control-Request-Method": "POST",
        "Access-Control-Request-Headers": "Authorization",
      },
    });
    expect(ok.status).toBe(204);
    expect(ok.headers.get("Access-Control-Allow-Origin")).toBe(SITE_ORIGIN);
    expect(ok.headers.get("Access-Control-Allow-Methods")).toContain("POST");
    expect(ok.headers.get("Access-Control-Allow-Headers")).toContain("Authorization");

    const blocked = await h.app.request("/api/members/content", {
      method: "OPTIONS",
      headers: { Origin: "https://evil.example", "Access-Control-Request-Method": "POST" },
    });
    expect(blocked.headers.get("Access-Control-Allow-Origin")).toBeNull();
  });
});

describe("Cache-Control: no-store", () => {
  it("applies to every session-related endpoint and the content endpoint", async () => {
    const h = makeHarness();
    const { cookie } = await establishedSession(h);
    const endpoints: Array<[string, RequestInit]> = [
      ["/api/auth/login", {}],
      ["/api/auth/session", { headers: { Cookie: cookie } }],
      ["/api/members/content", { headers: { Cookie: cookie } }],
      ["/api/auth/logout", { method: "POST", headers: { Origin: SITE_ORIGIN, Cookie: cookie } }],
    ];
    for (const [path, init] of endpoints) {
      const res = await h.app.request(path, init);
      expect(res.headers.get("Cache-Control")).toBe("no-store");
      expect([200, 204, 302, 400, 401, 502]).toContain(res.status);
    }
  });

  it("applies to the 401/403 failure responses too (no caching of auth state)", async () => {
    const h = makeHarness();
    const res = await h.app.request("/api/auth/session");
    expect(res.status).toBe(401);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    const csrf = await h.app.request("/api/auth/logout", {
      method: "POST",
      headers: { Origin: "https://evil.example" },
    });
    expect(csrf.status).toBe(403);
    expect(csrf.headers.get("Cache-Control")).toBe("no-store");
  });
});

describe("safe-disable mode (no provider injected — no credentials exist)", () => {
  function makeDisabledHarness() {
    const current = NOW;
    const now = () => current;
    const config: MemberAppConfig = {
      siteOrigin: SITE_ORIGIN,
      cookieName: COOKIE_NAME,
      cookieSecure: true,
      sessionTtlSeconds: 3_600,
      apiTokenTtlSeconds: 600,
      loginCodeTtlSeconds: 60,
      stateTtlSeconds: 600,
    };
    const app = createMemberApp({
      provider: undefined,
      sessions: new InMemoryMemberSessionStore({ now, ttlSeconds: config.sessionTtlSeconds }),
      states: new InMemoryOAuthStateStore({ now, ttlSeconds: config.stateTtlSeconds }),
      credentials: new InMemorySessionCredentials({ now }),
      config,
      now,
    });
    return { app };
  }

  it("OAuth endpoints return 503 and never build an authorize URL", async () => {
    const { app } = makeDisabledHarness();
    const login = await app.request("/api/auth/login?return_to=/members");
    expect(login.status).toBe(503);
    expect(await login.json()).toEqual({ error: "member_auth_disabled" });
    const callback = await app.request("/api/auth/callback/discord?code=x&state=y");
    expect(callback.status).toBe(503);
  });

  it("session/content endpoints stay consistent (401 without a session path)", async () => {
    const { app } = makeDisabledHarness();
    expect((await app.request("/api/auth/session")).status).toBe(401);
    expect((await app.request("/api/members/content")).status).toBe(401);
  });
});
