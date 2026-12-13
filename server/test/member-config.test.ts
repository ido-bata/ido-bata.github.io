/**
 * Unit tests for the member BFF env contract and wiring (issue #33,
 * ADR-0004). Confirms the no-real-credentials guarantee: without the
 * Discord env, the real provider is NOT constructed and OAuth endpoints
 * are safely disabled; with it, wiring succeeds (and nothing is ever
 * called in tests — zero external network by policy).
 */

import { describe, expect, it } from "vitest";

import {
  DEFAULT_COOKIE_NAME,
  createMemberAppFromEnv,
  parseHttpsOrLoopbackOrigin,
  parseMemberEnv,
} from "../src/member/env";
import { createFakeOAuthProvider, FAKE_IDENTITY } from "../src/member/fake-provider";
import { API_TOKEN_PREFIX, LOGIN_CODE_PREFIX } from "../src/member/session-store";

const BASE_ENV = {
  MEMBER_SITE_ORIGIN: "https://ido-bata.github.io",
  MEMBER_BFF_ORIGIN: "https://member-bff.example.workers.dev",
  DISCORD_CLIENT_ID: "fixture-client-id",
  DISCORD_CLIENT_SECRET: "fixture-client-secret",
  DISCORD_GUILD_ID: "1234567890",
  MEMBER_REQUIRED_ROLE_ID: "9876543210",
};

describe("parseHttpsOrLoopbackOrigin", () => {
  it("accepts https origins and normalizes a trailing slash", () => {
    expect(parseHttpsOrLoopbackOrigin("https://ido-bata.github.io/")).toBe(
      "https://ido-bata.github.io",
    );
  });

  it("accepts loopback http for local dev only", () => {
    expect(parseHttpsOrLoopbackOrigin("http://localhost:3000")).toBe("http://localhost:3000");
    expect(parseHttpsOrLoopbackOrigin("http://127.0.0.1:8787/")).toBe("http://127.0.0.1:8787");
    expect(parseHttpsOrLoopbackOrigin("http://evil.example")).toBeUndefined();
  });

  it("rejects non-https / garbage / absent values", () => {
    expect(parseHttpsOrLoopbackOrigin("ftp://x")).toBeUndefined();
    expect(parseHttpsOrLoopbackOrigin("https://")).toBeUndefined();
    expect(parseHttpsOrLoopbackOrigin(undefined)).toBeUndefined();
    expect(parseHttpsOrLoopbackOrigin(42)).toBeUndefined();
  });
});

describe("parseMemberEnv", () => {
  it("parses the full documented contract with defaults", () => {
    const config = parseMemberEnv(BASE_ENV);
    expect(config.siteOrigin).toBe("https://ido-bata.github.io");
    expect(config.bffOrigin).toBe("https://member-bff.example.workers.dev");
    // redirect_uri derived from the BFF origin + documented callback path.
    expect(config.redirectUri).toBe(
      "https://member-bff.example.workers.dev/api/auth/callback/discord",
    );
    expect(config.cookieName).toBe(DEFAULT_COOKIE_NAME);
    expect(config.cookieSecure).toBe(true);
    expect(config.sessionTtlSeconds).toBe(86_400);
    expect(config.apiTokenTtlSeconds).toBe(600);
    expect(config.loginCodeTtlSeconds).toBe(60);
    expect(config.stateTtlSeconds).toBe(600);
    expect(config.requiredRoleId).toBe("9876543210");
  });

  it("prefers an explicit MEMBER_REDIRECT_URI over derivation", () => {
    const config = parseMemberEnv({
      ...BASE_ENV,
      MEMBER_REDIRECT_URI: "https://member-bff.example.workers.dev/api/auth/callback/discord",
    });
    expect(config.redirectUri).toBe(
      "https://member-bff.example.workers.dev/api/auth/callback/discord",
    );
  });

  it("requires MEMBER_SITE_ORIGIN (the BFF cannot bind CORS/CSRF/redirects without it)", () => {
    expect(() => parseMemberEnv({ ...BASE_ENV, MEMBER_SITE_ORIGIN: undefined })).toThrow(
      /MEMBER_SITE_ORIGIN/,
    );
    expect(() =>
      parseMemberEnv({ ...BASE_ENV, MEMBER_SITE_ORIGIN: "http://public.example" }),
    ).toThrow(/MEMBER_SITE_ORIGIN/);
  });

  it("applies documented overrides", () => {
    const config = parseMemberEnv({
      ...BASE_ENV,
      MEMBER_SESSION_TTL_SECONDS: "3600",
      MEMBER_COOKIE_SECURE: "false",
      MEMBER_COOKIE_NAME: "custom-cookie",
    });
    expect(config.sessionTtlSeconds).toBe(3600);
    expect(config.cookieSecure).toBe(false);
    expect(config.cookieName).toBe("custom-cookie");
  });

  it("never requires Discord env at parse time", () => {
    const config = parseMemberEnv({ MEMBER_SITE_ORIGIN: "https://ido-bata.github.io" });
    expect(config.discordClientId).toBeUndefined();
    expect(config.discordClientSecret).toBeUndefined();
    expect(config.discordGuildId).toBeUndefined();
  });
});

describe("createMemberAppFromEnv — no-real-credentials mode", () => {
  it("mode 'disabled' when Discord env is unset: provider not constructed, endpoints 503", async () => {
    const { app, mode } = createMemberAppFromEnv({
      MEMBER_SITE_ORIGIN: "https://ido-bata.github.io",
    });
    expect(mode).toBe("disabled");
    expect((await app.request("/api/auth/login")).status).toBe(503);
    expect((await app.request("/api/auth/callback/discord?code=x&state=y")).status).toBe(503);
    expect((await app.request("/api/auth/session")).status).toBe(401);
  });

  it("mode 'discord' when Discord env is complete (adapter constructed, never called here)", async () => {
    const { mode } = createMemberAppFromEnv(BASE_ENV);
    expect(mode).toBe("discord");
  });

  it("accepts an injected provider override (tests/fakes without Discord registration)", async () => {
    const { app, mode } = createMemberAppFromEnv(
      {
        MEMBER_SITE_ORIGIN: "https://ido-bata.github.io",
        MEMBER_BFF_ORIGIN: "http://localhost:8787",
      },
      { provider: createFakeOAuthProvider(), cookieSecure: false },
    );
    expect(mode).toBe("discord");
    const login = await app.request("/api/auth/login?return_to=/members");
    expect(login.status).toBe(302);
    expect(login.headers.get("Location")).toContain("/_fake/oauth/authorize");
  });
});

describe("fake provider (fixture only — never real credentials)", () => {
  it("binds the state opaquely and hands out fixture identity/membership", async () => {
    const provider = createFakeOAuthProvider();
    const url = provider.createAuthorizeUrl("st_fixture");
    expect(url).toContain("state=st_fixture");
    expect(url).not.toContain("discord.com");
    const { accessToken } = await provider.exchangeCode("anything");
    expect(accessToken).toContain("fixture");
    expect(await provider.getIdentity(accessToken)).toEqual(FAKE_IDENTITY);
    expect(await provider.checkGuildMembership(accessToken, FAKE_IDENTITY.subject)).toEqual({
      isMember: true,
      hasRequiredRole: true,
    });
  });

  it("supports a deny-case fixture for membership failures", async () => {
    const provider = createFakeOAuthProvider({
      membership: { isMember: false, hasRequiredRole: false },
    });
    expect(await provider.checkGuildMembership("x", "y")).toEqual({
      isMember: false,
      hasRequiredRole: false,
    });
  });
});

describe("credential token shapes", () => {
  it("API tokens and login codes use their documented mapi_/mboot_ prefixes", () => {
    // Shapes are enforced again by the site-side api-token.ts validator.
    expect(API_TOKEN_PREFIX).toBe("mapi");
    expect(LOGIN_CODE_PREFIX).toBe("mboot");
  });
});
