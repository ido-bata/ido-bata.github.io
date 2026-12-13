import { describe, expect, it } from "vitest";
import { SHOWCASE_ENTRIES, SHOWCASE_SUBMISSION_GUIDE } from "./showcase";

describe("showcase data", () => {
  it("ships empty until a permitted submission exists (no invented works)", () => {
    expect(SHOWCASE_ENTRIES).toEqual([]);
  });

  it("validates every entry against the submission contract", () => {
    for (const entry of SHOWCASE_ENTRIES) {
      expect(entry.slug.trim()).not.toBe("");
      expect(entry.title.trim()).not.toBe("");
      expect(entry.author.trim()).not.toBe("");
      expect(entry.description.trim()).not.toBe("");
      expect(entry.techStack.length).toBeGreaterThan(0);
      if (entry.url !== undefined) {
        expect(entry.url).toMatch(/^https:\/\//);
      }
    }
  });

  it("keeps slugs unique", () => {
    const slugs = SHOWCASE_ENTRIES.map((entry) => entry.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("documents the submission data contract", () => {
    expect(SHOWCASE_SUBMISSION_GUIDE.submissionFields.length).toBeGreaterThan(0);
  });
});
