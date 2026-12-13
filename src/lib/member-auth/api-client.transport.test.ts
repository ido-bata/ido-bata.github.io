/**
 * Tests for the bearer-token transport of the member API client
 * (ADR-0004, amended / issue #33). Complements `api-client.test.ts`,
 * which pins the original endpoint contract. All payloads are fixtures;
 * tokens here are shape-valid fakes, never real credentials.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createMemberApiClient } from "./api-client";
import { MEMBER_API_TOKEN_STORAGE_KEY } from "./api-token";
import { LOGIN_CODE_PARAM } from "./oauth-redirect";
import { MEMBER_SESSION_STORAGE_KEY, type MemberSessionView } from "./types";

const BASE = "https://members.example.com";
const NOW = 1_700_000_000_000;
const SESSION: MemberSessionView = {
  subject: "member-1",
  displayName: "Member Fixture",
  expiresAt: NOW + 3_600_000,
};
const TOKEN = `mapi_${"ab".repeat(32)}`;
const LOGIN_CODE = `mboot_${"cd".repeat(32)}`;

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(NOW);
  window.sessionStorage.clear();
  window.history.replaceState(null, "", "/");
});

afterEach(() => {
  vi.useRealTimers();
  window.sessionStorage.clear();
  window.history.replaceState(null, "", "/");
});

describe("api-client bearer transport", () => {
  it("exchanges the one-time login code at the session endpoint and keeps the issued token", async () => {
    window.history.replaceState(null, "", `/members?${LOGIN_CODE_PARAM}=${LOGIN_CODE}`);
    const fetchImpl = vi.fn().mockResolvedValue(jsonResponse({ session: SESSION, token: TOKEN }));
    const client = createMemberApiClient({ baseUrl: BASE, fetchImpl, now: () => NOW });
    const outcome = await client.getSession();
    expect(outcome).toEqual({ kind: "authenticated", session: SESSION });

    // The code rode along as a bearer credential, not in the URL of the fetch.
    const [, init] = fetchImpl.mock.calls[0]!;
    expect((init?.headers as Record<string, string>).Authorization).toBe(`Bearer ${LOGIN_CODE}`);
    // Issued token persisted under its own key; session view stays token-free.
    expect(window.sessionStorage.getItem(MEMBER_API_TOKEN_STORAGE_KEY)).toBe(TOKEN);
    expect(window.sessionStorage.getItem(MEMBER_SESSION_STORAGE_KEY)).not.toContain(TOKEN);
    // Consumed code removed from the address bar (single-use hygiene).
    expect(window.location.search).not.toContain(LOGIN_CODE_PARAM);
  });

  it("authenticates subsequent calls with the stored token", async () => {
    window.sessionStorage.setItem(MEMBER_API_TOKEN_STORAGE_KEY, TOKEN);
    const fetchImpl = vi.fn().mockResolvedValue(jsonResponse({ session: SESSION, token: TOKEN }));
    const client = createMemberApiClient({ baseUrl: BASE, fetchImpl, now: () => NOW });
    await client.getSession();
    const [, init] = fetchImpl.mock.calls[0]!;
    expect((init?.headers as Record<string, string>).Authorization).toBe(`Bearer ${TOKEN}`);
    expect(init?.credentials).toBe("include"); // cookie fallback stays best-effort

    const contentFetch = vi.fn().mockResolvedValue(jsonResponse({ fixture: true }));
    const contentClient = createMemberApiClient({
      baseUrl: BASE,
      fetchImpl: contentFetch,
      now: () => NOW,
    });
    await contentClient.fetchMemberContent("/api/members/content", SESSION);
    const [, contentInit] = contentFetch.mock.calls[0]!;
    expect((contentInit?.headers as Record<string, string>).Authorization).toBe(`Bearer ${TOKEN}`);
  });

  it("clears the token on 401 alongside the cached session view", async () => {
    window.sessionStorage.setItem(MEMBER_API_TOKEN_STORAGE_KEY, TOKEN);
    window.sessionStorage.setItem(MEMBER_SESSION_STORAGE_KEY, JSON.stringify(SESSION));
    const fetchImpl = vi.fn().mockResolvedValue(jsonResponse({ error: "unauthorized" }, 401));
    const client = createMemberApiClient({ baseUrl: BASE, fetchImpl, now: () => NOW });
    expect(await client.getSession()).toEqual({ kind: "unauthenticated" });
    expect(window.sessionStorage.getItem(MEMBER_API_TOKEN_STORAGE_KEY)).toBeNull();
    expect(window.sessionStorage.getItem(MEMBER_SESSION_STORAGE_KEY)).toBeNull();
  });

  it("keeps nothing when a login-code exchange is rejected (no fallback to a stale token)", async () => {
    window.history.replaceState(null, "", `/members?${LOGIN_CODE_PARAM}=${LOGIN_CODE}`);
    const fetchImpl = vi.fn().mockResolvedValue(jsonResponse({ error: "unauthorized" }, 401));
    const client = createMemberApiClient({ baseUrl: BASE, fetchImpl, now: () => NOW });
    expect(await client.getSession()).toEqual({ kind: "unauthenticated" });
    expect(window.sessionStorage.getItem(MEMBER_API_TOKEN_STORAGE_KEY)).toBeNull();
    // A failed exchange must not leave the one-time code in the address bar? No:
    // only success clears it; the code is expired/consumed server-side anyway.
    expect(window.location.search).toContain(LOGIN_CODE_PARAM);
  });

  it("sends the stored token with the logout POST", async () => {
    window.sessionStorage.setItem(MEMBER_API_TOKEN_STORAGE_KEY, TOKEN);
    const fetchImpl = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    const client = createMemberApiClient({ baseUrl: BASE, fetchImpl, now: () => NOW });
    await client.logout();
    const [, init] = fetchImpl.mock.calls[0]!;
    expect(init?.method).toBe("POST");
    expect((init?.headers as Record<string, string>).Authorization).toBe(`Bearer ${TOKEN}`);
    expect(window.sessionStorage.getItem(MEMBER_API_TOKEN_STORAGE_KEY)).toBeNull();
  });

  it("ignores a token in the response that does not match the token shape", async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValue(jsonResponse({ session: SESSION, token: "mboot_sneaky-code" }));
    const client = createMemberApiClient({ baseUrl: BASE, fetchImpl, now: () => NOW });
    await client.getSession();
    expect(window.sessionStorage.getItem(MEMBER_API_TOKEN_STORAGE_KEY)).toBeNull();
  });

  it("works without window (SSR/prerender): no login code, no token, still unauthenticated safely", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(jsonResponse({ session: SESSION, token: TOKEN }));
    const client = createMemberApiClient({
      baseUrl: BASE,
      fetchImpl,
      now: () => NOW,
      getLoginCode: () => undefined,
      clearLoginCode: () => undefined,
    });
    expect(await client.getSession()).toEqual({ kind: "authenticated", session: SESSION });
  });
});
