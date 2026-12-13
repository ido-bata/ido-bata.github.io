/**
 * Tests for the thin BFF API client (ADR-0004 / issue #33) against mocked
 * `fetch` and fixture responses. All member payloads here are test
 * fixtures — the production code path carries no fabricated member data.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createMemberApiClient } from "./api-client";
import { MEMBER_SESSION_STORAGE_KEY, type MemberSessionView } from "./types";

const BASE = "https://members.example.com";
const NOW = 1_700_000_000_000;
const FUTURE = NOW + 3_600_000;

const SESSION: MemberSessionView = {
  subject: "member-1",
  displayName: "Member Fixture",
  expiresAt: FUTURE,
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("createMemberApiClient", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
    window.sessionStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
    window.sessionStorage.clear();
  });

  describe("getSession (session refresh / login-callback verification)", () => {
    it("GETs the BFF session endpoint with credentials included", async () => {
      const fetchImpl = vi.fn().mockResolvedValue(jsonResponse({ session: SESSION }));
      const client = createMemberApiClient({ baseUrl: BASE, fetchImpl, now: () => Date.now() });
      const outcome = await client.getSession();
      expect(outcome).toEqual({ kind: "authenticated", session: SESSION });
      const [url, init] = fetchImpl.mock.calls[0];
      expect(url).toBe(`${BASE}/api/auth/session`);
      expect(init?.credentials).toBe("include");
    });

    it("caches the returned session view locally", async () => {
      const fetchImpl = vi.fn().mockResolvedValue(jsonResponse({ session: SESSION }));
      const client = createMemberApiClient({ baseUrl: BASE, fetchImpl, now: () => Date.now() });
      await client.getSession();
      const stored = JSON.parse(window.sessionStorage.getItem(MEMBER_SESSION_STORAGE_KEY)!);
      expect(stored).toEqual(SESSION);
      expect(client.cachedSession()).toEqual(SESSION);
    });

    it("strips token-shaped extra fields before caching", async () => {
      const fetchImpl = vi
        .fn()
        .mockResolvedValue(
          jsonResponse({ session: { ...SESSION, accessToken: "secret-access-token" } }),
        );
      const client = createMemberApiClient({ baseUrl: BASE, fetchImpl, now: () => Date.now() });
      await client.getSession();
      const stored = window.sessionStorage.getItem(MEMBER_SESSION_STORAGE_KEY) ?? "";
      expect(stored).not.toContain("secret-access-token");
    });

    it("clears a stale cached session on 401 (expiry at the BFF)", async () => {
      window.sessionStorage.setItem(MEMBER_SESSION_STORAGE_KEY, JSON.stringify(SESSION));
      const fetchImpl = vi.fn().mockResolvedValue(jsonResponse({ error: "unauthorized" }, 401));
      const client = createMemberApiClient({ baseUrl: BASE, fetchImpl, now: () => Date.now() });
      const outcome = await client.getSession();
      expect(outcome).toEqual({ kind: "unauthenticated" });
      expect(window.sessionStorage.getItem(MEMBER_SESSION_STORAGE_KEY)).toBeNull();
    });

    it("treats an already-expired session view as unauthenticated", async () => {
      const fetchImpl = vi
        .fn()
        .mockResolvedValue(jsonResponse({ session: { ...SESSION, expiresAt: NOW - 1 } }));
      const client = createMemberApiClient({ baseUrl: BASE, fetchImpl, now: () => Date.now() });
      expect(await client.getSession()).toEqual({ kind: "unauthenticated" });
    });

    it("treats an invalid session payload as unauthenticated", async () => {
      const fetchImpl = vi.fn().mockResolvedValue(jsonResponse({ session: { user: "x" } }));
      const client = createMemberApiClient({ baseUrl: BASE, fetchImpl, now: () => Date.now() });
      expect(await client.getSession()).toEqual({ kind: "unauthenticated" });
    });

    it("reports unreachable on network failure and keeps the cache", async () => {
      window.sessionStorage.setItem(MEMBER_SESSION_STORAGE_KEY, JSON.stringify(SESSION));
      const fetchImpl = vi.fn().mockRejectedValue(new TypeError("network down"));
      const client = createMemberApiClient({ baseUrl: BASE, fetchImpl, now: () => Date.now() });
      expect(await client.getSession()).toEqual({ kind: "unreachable" });
      expect(JSON.parse(window.sessionStorage.getItem(MEMBER_SESSION_STORAGE_KEY)!)).toEqual(
        SESSION,
      );
    });

    it("reports unauthenticated on 5xx", async () => {
      const fetchImpl = vi.fn().mockResolvedValue(new Response("boom", { status: 500 }));
      const client = createMemberApiClient({ baseUrl: BASE, fetchImpl, now: () => Date.now() });
      expect(await client.getSession()).toEqual({ kind: "unauthenticated" });
    });
  });

  describe("login (OAuth hand-off to the BFF)", () => {
    it("returns the BFF login URL with the current page as return_to", () => {
      const assign = vi.fn();
      const original = window.location.assign;
      Object.defineProperty(window.location, "assign", {
        value: assign,
        configurable: true,
        writable: true,
      });
      try {
        const client = createMemberApiClient({ baseUrl: BASE, now: () => Date.now() });
        const url = client.login("/members/");
        expect(url).toBe(`${BASE}/api/auth/login?return_to=${encodeURIComponent("/members/")}`);
        expect(assign).toHaveBeenCalledWith(url);
      } finally {
        Object.defineProperty(window.location, "assign", {
          value: original,
          configurable: true,
          writable: true,
        });
      }
    });

    it("sanitizes a hostile return_to before handing it to the BFF", () => {
      const assign = vi.fn();
      const original = window.location.assign;
      Object.defineProperty(window.location, "assign", {
        value: assign,
        configurable: true,
        writable: true,
      });
      try {
        const client = createMemberApiClient({ baseUrl: BASE, now: () => Date.now() });
        const url = client.login("https://evil.example/");
        expect(url).toBe(`${BASE}/api/auth/login?return_to=${encodeURIComponent("/")}`);
      } finally {
        Object.defineProperty(window.location, "assign", {
          value: original,
          configurable: true,
          writable: true,
        });
      }
    });
  });

  describe("logout", () => {
    it("POSTs the BFF logout endpoint and clears the cached view", async () => {
      window.sessionStorage.setItem(MEMBER_SESSION_STORAGE_KEY, JSON.stringify(SESSION));
      const fetchImpl = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
      const client = createMemberApiClient({ baseUrl: BASE, fetchImpl, now: () => Date.now() });
      const url = await client.logout();
      expect(url).toBe(`${BASE}/api/auth/logout`);
      const [url0, init] = fetchImpl.mock.calls[0];
      expect(url0).toBe(`${BASE}/api/auth/logout`);
      expect(init?.method).toBe("POST");
      expect(init?.credentials).toBe("include");
      expect(window.sessionStorage.getItem(MEMBER_SESSION_STORAGE_KEY)).toBeNull();
    });
  });

  describe("fetchMemberContent (authz boundary at the client)", () => {
    it("never issues a request without an active session", async () => {
      const fetchImpl = vi.fn();
      const client = createMemberApiClient({ baseUrl: BASE, fetchImpl, now: () => Date.now() });
      const outcome = await client.fetchMemberContent("/api/members/content", undefined);
      expect(outcome).toEqual({ kind: "unauthorized" });
      expect(fetchImpl).not.toHaveBeenCalled();
    });

    it("never issues a request with an expired session", async () => {
      const fetchImpl = vi.fn();
      const client = createMemberApiClient({ baseUrl: BASE, fetchImpl, now: () => Date.now() });
      const outcome = await client.fetchMemberContent("/api/members/content", {
        ...SESSION,
        expiresAt: NOW - 1,
      });
      expect(outcome).toEqual({ kind: "unauthorized" });
      expect(fetchImpl).not.toHaveBeenCalled();
    });

    it("fetches member content with credentials for a valid session", async () => {
      const contentFixture = { title: "限定コンテンツ fixture", body: "fixture の本文" };
      const fetchImpl = vi.fn().mockResolvedValue(jsonResponse(contentFixture));
      const client = createMemberApiClient({ baseUrl: BASE, fetchImpl, now: () => Date.now() });
      const outcome = await client.fetchMemberContent("/api/members/content", SESSION);
      expect(outcome).toEqual({ kind: "ok", data: contentFixture });
      const [url, init] = fetchImpl.mock.calls[0];
      expect(url).toBe(`${BASE}/api/members/content`);
      expect(init?.credentials).toBe("include");
    });

    it("reports unauthorized and clears the session on 401", async () => {
      window.sessionStorage.setItem(MEMBER_SESSION_STORAGE_KEY, JSON.stringify(SESSION));
      const fetchImpl = vi.fn().mockResolvedValue(jsonResponse({ error: "x" }, 401));
      const client = createMemberApiClient({ baseUrl: BASE, fetchImpl, now: () => Date.now() });
      expect(await client.fetchMemberContent("/api/members/content", SESSION)).toEqual({
        kind: "unauthorized",
      });
      expect(window.sessionStorage.getItem(MEMBER_SESSION_STORAGE_KEY)).toBeNull();
    });

    it("rejects non-relative content paths before any request", async () => {
      const fetchImpl = vi.fn().mockResolvedValue(jsonResponse({}));
      const client = createMemberApiClient({ baseUrl: BASE, fetchImpl, now: () => Date.now() });
      expect(await client.fetchMemberContent("https://evil.example/x", SESSION)).toEqual({
        kind: "error",
      });
      expect(fetchImpl).not.toHaveBeenCalled();
    });

    it("reports error on network failure", async () => {
      const fetchImpl = vi.fn().mockRejectedValue(new TypeError("network down"));
      const client = createMemberApiClient({ baseUrl: BASE, fetchImpl, now: () => Date.now() });
      expect(await client.fetchMemberContent("/api/members/content", SESSION)).toEqual({
        kind: "error",
      });
    });
  });
});
