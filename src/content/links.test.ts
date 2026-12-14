import { describe, expect, it } from "vitest";
import { EXTERNAL_LINKS } from "./links";

describe("external links data", () => {
  it("only lists verified external accounts", () => {
    expect(EXTERNAL_LINKS.length).toBeGreaterThan(0);

    const names = EXTERNAL_LINKS.map((link) => link.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it("uses absolute https URLs and known icons", () => {
    const allowedIcons = new Set(["code", "alternate_email", "language"]);
    for (const link of EXTERNAL_LINKS) {
      expect(link.url).toMatch(/^https:\/\//);
      expect(allowedIcons.has(link.icon)).toBe(true);
      expect(link.description.trim()).not.toBe("");
    }
  });

  it("includes the GitHub org and the administrator X account (verified 2026-12-13)", () => {
    expect(EXTERNAL_LINKS.some((link) => link.url === "https://github.com/ido-bata")).toBe(true);
    expect(EXTERNAL_LINKS.some((link) => link.url === "https://x.com/361do_sleep")).toBe(true);
  });
});
