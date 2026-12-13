import { describe, expect, it } from "vitest";
import { MEMBERS, MEMBER_OPT_IN_GUIDE } from "./members";

describe("member directory data", () => {
  it("ships empty until a member opts in (no invented profiles)", () => {
    expect(MEMBERS).toEqual([]);
  });

  it("validates every member entry against the opt-in contract", () => {
    for (const member of MEMBERS) {
      expect(member.name.trim()).not.toBe("");
      expect(member.role.trim()).not.toBe("");
      expect(member.bio.trim()).not.toBe("");
      for (const link of member.links) {
        expect(link.href).toMatch(/^https?:\/\//);
        expect(link.label.trim()).not.toBe("");
      }
    }
  });

  it("keeps slugs unique when entries exist", () => {
    // Slugs are derived from names; enforce uniqueness once populated.
    const names = MEMBERS.map((member) => member.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it("documents the opt-in path", () => {
    expect(MEMBER_OPT_IN_GUIDE.steps.length).toBeGreaterThan(0);
    expect(MEMBER_OPT_IN_GUIDE.emptyStateLead.length).toBeGreaterThan(0);
  });
});
