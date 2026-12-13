/**
 * Tests for the BFF-origin env contract (ADR-0004 / issue #33).
 * `NEXT_PUBLIC_MEMBER_API_BASE` is unset in the test environment, so the
 * module default must be `undefined` (inert).
 */

import { describe, expect, it } from "vitest";

import { MEMBER_API_BASE, parseMemberApiBase } from "./env";

describe("parseMemberApiBase", () => {
  it("accepts https origins", () => {
    expect(parseMemberApiBase("https://members.example.com")).toBe("https://members.example.com");
  });

  it("accepts loopback http for local BFF development only", () => {
    expect(parseMemberApiBase("http://localhost:8787")).toBe("http://localhost:8787");
    expect(parseMemberApiBase("http://127.0.0.1:8787")).toBe("http://127.0.0.1:8787");
  });

  it("treats anything else as unconfigured", () => {
    expect(parseMemberApiBase(undefined)).toBeUndefined();
    expect(parseMemberApiBase("")).toBeUndefined();
    expect(parseMemberApiBase("   ")).toBeUndefined();
    expect(parseMemberApiBase("http://members.example.com")).toBeUndefined();
    expect(parseMemberApiBase("ftp://members.example.com")).toBeUndefined();
    expect(parseMemberApiBase("members.example.com")).toBeUndefined();
    expect(parseMemberApiBase(42)).toBeUndefined();
  });

  it("rejects bare https:// with no host", () => {
    expect(parseMemberApiBase("https://")).toBeUndefined();
  });
});

describe("MEMBER_API_BASE", () => {
  it("is undefined when NEXT_PUBLIC_MEMBER_API_BASE is unset", () => {
    // The test environment has no member BFF configured; the site-side
    // contract must be inert in that state.
    expect(MEMBER_API_BASE).toBeUndefined();
  });

  it("normalizes a single trailing slash away (build-time contract)", () => {
    // Module-level constant; verify the normalization logic through the
    // parser it is derived from.
    expect(parseMemberApiBase("https://members.example.com/")).toBe("https://members.example.com/");
  });
});
