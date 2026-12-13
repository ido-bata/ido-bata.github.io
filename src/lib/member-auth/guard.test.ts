/**
 * Tests for the site-side authz guard (ADR-0004 / issue #33): member-only
 * data must never be unwrappable without an active session, and a payload
 * authorized under one session cannot outlive that session.
 */

import { describe, expect, it } from "vitest";

import { MemberDataGuardError, guardMemberData, readMemberData } from "./guard";
import { isSessionExpired } from "./types";

const NOW = 1_700_000_000_000;
const SESSION = {
  subject: "member-1",
  displayName: "Member Fixture",
  expiresAt: NOW + 3_600_000,
};

describe("guardMemberData", () => {
  it("wraps data with the authorizing session when it is active", () => {
    const payload = guardMemberData({ title: "限定データ fixture" }, SESSION, NOW);
    expect(payload).not.toBeUndefined();
    expect(payload?.session).toEqual(SESSION);
  });

  it("returns undefined without a session — no data may reach the view", () => {
    expect(guardMemberData({ title: "限定データ fixture" }, undefined, NOW)).toBeUndefined();
  });

  it("returns undefined with an expired session (fail closed)", () => {
    const expired = { ...SESSION, expiresAt: NOW - 1 };
    expect(guardMemberData({ title: "限定データ fixture" }, expired, NOW)).toBeUndefined();
  });
});

describe("readMemberData", () => {
  it("returns the data while the session is still active", () => {
    const payload = guardMemberData("fixture-data", SESSION, NOW);
    expect(readMemberData(payload, SESSION, NOW)).toBe("fixture-data");
  });

  it("throws when a payload exists but the session is gone", () => {
    const payload = guardMemberData("fixture-data", SESSION, NOW);
    expect(() => readMemberData(payload, undefined, NOW)).toThrow(MemberDataGuardError);
  });

  it("throws when the payload's session expired between guard and read", () => {
    const payload = guardMemberData("fixture-data", SESSION, NOW);
    expect(() => readMemberData(payload, SESSION, NOW + 3_600_001)).toThrow(MemberDataGuardError);
  });

  it("throws when the payload belongs to a different session", () => {
    const payload = guardMemberData("fixture-data", SESSION, NOW);
    const other = { ...SESSION, subject: "member-2" };
    expect(() => readMemberData(payload, other, NOW)).toThrow(MemberDataGuardError);
  });

  it("returns undefined (no throw) for an absent payload", () => {
    expect(readMemberData(undefined, SESSION, NOW)).toBeUndefined();
  });

  it("error is distinguishable from ordinary failures", () => {
    try {
      readMemberData({ data: 1, session: SESSION }, undefined, NOW);
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(MemberDataGuardError);
      expect((error as MemberDataGuardError).name).toBe("MemberDataGuardError");
    }
  });
});

describe("guard + expiry integration", () => {
  it("a payload guarded before expiry is unreadable after it", () => {
    const payload = guardMemberData("fixture-data", SESSION, NOW);
    const expired = { ...SESSION, expiresAt: NOW - 1 };
    expect(() => readMemberData(payload, expired, NOW)).toThrow(MemberDataGuardError);
    expect(isSessionExpired(expired, NOW)).toBe(true);
  });
});
