/**
 * Tests for the `MemberSessionView` contract (ADR-0004 / issue #33):
 * strict parsing of untrusted payloads and expiry semantics. The session
 * view carries NO credential — tokens must never be able to enter it.
 */

import { describe, expect, it } from "vitest";

import { isSessionExpired, parseMemberSessionView } from "./types";

const FUTURE = Date.now() + 3_600_000;

function sessionFixture(overrides: Partial<Record<string, unknown>> = {}) {
  return { subject: "member-1", displayName: "Member Fixture", expiresAt: FUTURE, ...overrides };
}

describe("parseMemberSessionView", () => {
  it("accepts a well-formed session view", () => {
    expect(parseMemberSessionView(sessionFixture())).toEqual(sessionFixture());
  });

  it("rejects payloads missing any field", () => {
    expect(parseMemberSessionView({ displayName: "x", expiresAt: FUTURE })).toBeUndefined();
    expect(parseMemberSessionView({ subject: "s", expiresAt: FUTURE })).toBeUndefined();
    expect(parseMemberSessionView({ subject: "s", displayName: "x" })).toBeUndefined();
  });

  it("rejects wrong field types and non-finite expiry", () => {
    expect(parseMemberSessionView(sessionFixture({ subject: 1 }))).toBeUndefined();
    expect(parseMemberSessionView(sessionFixture({ displayName: "" }))).toBeUndefined();
    expect(parseMemberSessionView(sessionFixture({ expiresAt: "soon" }))).toBeUndefined();
    expect(parseMemberSessionView(sessionFixture({ expiresAt: NaN }))).toBeUndefined();
    expect(parseMemberSessionView(sessionFixture({ expiresAt: -1 }))).toBeUndefined();
  });

  it("drops extra fields (no token can be smuggled into the stored view)", () => {
    const withToken = sessionFixture({
      accessToken: "secret-access-token",
      refreshToken: "secret-refresh-token",
    });
    expect(parseMemberSessionView(withToken)).toEqual(sessionFixture());
    expect(JSON.stringify(parseMemberSessionView(withToken))).not.toContain("secret-access-token");
  });

  it("rejects non-object payloads", () => {
    expect(parseMemberSessionView(null)).toBeUndefined();
    expect(parseMemberSessionView("session")).toBeUndefined();
    expect(parseMemberSessionView(undefined)).toBeUndefined();
  });
});

describe("isSessionExpired", () => {
  it("is false for a session still within its expiry", () => {
    const session = parseMemberSessionView(sessionFixture())!;
    expect(isSessionExpired(session, FUTURE - 1)).toBe(false);
  });

  it("is true at and after the expiry instant", () => {
    const session = parseMemberSessionView(sessionFixture())!;
    expect(isSessionExpired(session, FUTURE)).toBe(true);
    expect(isSessionExpired(session, FUTURE + 1)).toBe(true);
  });
});
