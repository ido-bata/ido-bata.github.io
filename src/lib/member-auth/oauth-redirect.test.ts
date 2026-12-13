/**
 * Tests for the OAuth redirect helpers (ADR-0004 / issue #33): the site
 * only navigates the browser to the BFF; state / secrets stay BFF-owned
 * and `return_to` is locked to site-relative paths.
 */

import { describe, expect, it } from "vitest";

import {
  BFF_CALLBACK_PATH,
  BFF_LOGIN_PATH,
  BFF_LOGOUT_PATH,
  BFF_SESSION_PATH,
  buildLoginUrl,
  buildLogoutUrl,
  navigateToLogin,
  sanitizeReturnTo,
} from "./oauth-redirect";

const BASE = "https://members.example.com";

describe("sanitizeReturnTo", () => {
  it("keeps site-relative paths", () => {
    expect(sanitizeReturnTo("/")).toBe("/");
    expect(sanitizeReturnTo("/blog/hello-world/")).toBe("/blog/hello-world/");
    expect(sanitizeReturnTo("/members/downloads?item=42")).toBe("/members/downloads?item=42");
  });

  it("rejects absolute URLs, protocol-relative paths, and schemes", () => {
    expect(sanitizeReturnTo("https://evil.example/")).toBe("/");
    expect(sanitizeReturnTo("//evil.example/")).toBe("/");
    expect(sanitizeReturnTo("javascript:alert(1)")).toBe("/");
    expect(sanitizeReturnTo("http://localhost:3000/members/")).toBe("/");
  });

  it("falls back to / for non-strings", () => {
    expect(sanitizeReturnTo(undefined)).toBe("/");
    expect(sanitizeReturnTo(null)).toBe("/");
    expect(sanitizeReturnTo(42)).toBe("/");
    expect(sanitizeReturnTo("/members/")).toBe("/members/");
  });

  it("rejects control characters and path-escape sequences", () => {
    expect(sanitizeReturnTo("/members/\u0000")).toBe("/");
    expect(sanitizeReturnTo("/members/\u0007")).toBe("/");
  });
});

describe("buildLoginUrl / buildLogoutUrl", () => {
  it("targets the BFF session endpoints", () => {
    expect(buildLoginUrl(BASE)).toBe(`${BASE}${BFF_LOGIN_PATH}`);
    expect(buildLogoutUrl(BASE)).toBe(`${BASE}${BFF_LOGOUT_PATH}`);
    expect(BFF_LOGIN_PATH).toBe("/api/auth/login");
    expect(BFF_LOGOUT_PATH).toBe("/api/auth/logout");
    expect(BFF_SESSION_PATH).toBe("/api/auth/session");
    expect(BFF_CALLBACK_PATH).toBe("/api/auth/callback/discord");
  });

  it("encodes return_to as a query parameter", () => {
    const url = buildLoginUrl(BASE, "/blog/hello-world/");
    expect(url.startsWith(`${BASE}${BFF_LOGIN_PATH}?`)).toBe(true);
    expect(url).toContain(encodeURIComponent("/blog/hello-world/"));
  });

  it("does not append a query when return_to is omitted", () => {
    expect(buildLoginUrl(BASE)).toBe(`${BASE}${BFF_LOGIN_PATH}`);
  });
});

describe("navigateToLogin", () => {
  it("reports failure outside a browser context", () => {
    const originalWindow = globalThis.window;
    // @ts-expect-error simulating a non-window runtime for the guard branch
    globalThis.window = undefined;
    try {
      expect(navigateToLogin(BASE, "/members/")).toBe(false);
    } finally {
      globalThis.window = originalWindow;
    }
  });

  it("assigns the BFF login URL to the current window", () => {
    const calls: string[] = [];
    const originalAssign = window.location.assign;
    Object.defineProperty(window.location, "assign", {
      value: (url: string) => calls.push(url),
      configurable: true,
      writable: true,
    });
    try {
      expect(navigateToLogin(BASE, "/members/")).toBe(true);
      expect(calls).toEqual([
        `${BASE}${BFF_LOGIN_PATH}?return_to=${encodeURIComponent("/members/")}`,
      ]);
    } finally {
      Object.defineProperty(window.location, "assign", {
        value: originalAssign,
        configurable: true,
        writable: true,
      });
    }
  });
});
