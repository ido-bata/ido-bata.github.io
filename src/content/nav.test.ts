import { describe, expect, it } from "vitest";
import { PRIMARY_NAV_LINKS, SITE_LINKS } from "./nav";

describe("site navigation", () => {
  it("keeps the primary nav stable", () => {
    expect(PRIMARY_NAV_LINKS.map((link) => link.href)).toEqual([
      "/activities/idobata-time",
      "/projects",
      "/channels",
    ]);
  });

  it("lists the new v0.6.0 section routes in the site links", () => {
    const hrefs = SITE_LINKS.map((link) => link.href);
    for (const href of ["/search", "/members", "/showcase", "/bot", "/links", "/contact"]) {
      expect(hrefs).toContain(href);
    }
  });

  it("does not link routes that do not exist on this branch", () => {
    const hrefs = SITE_LINKS.map((link) => link.href);
    // /blog and /events are owned by another iteration; when they ship,
    // their nav entries land here too.
    expect(hrefs).not.toContain("/blog");
    expect(hrefs).not.toContain("/events");
  });

  it("keeps every link well-formed and unique", () => {
    const hrefs = SITE_LINKS.map((link) => link.href);
    expect(hrefs.every((href) => href.startsWith("/"))).toBe(true);
    expect(hrefs.every((href) => href === href.toLowerCase())).toBe(true);
    expect(new Set(hrefs).size).toBe(hrefs.length);
    expect(SITE_LINKS.every((link) => link.label.trim().length > 0)).toBe(true);
  });
});
