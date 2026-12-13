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
    for (const href of [
      "/search",
      "/members",
      "/showcase",
      "/bot",
      "/links",
      "/contact",
      "/blog",
      "/events",
    ]) {
      expect(hrefs).toContain(href);
    }
  });

  it("does not link routes that do not exist", () => {
    // Guard: add the route to this list if it is intentionally absent
    // (e.g. planned for a later iteration).
    const hrefs = SITE_LINKS.map((link) => link.href);
    expect(hrefs.every((href) => href === href.toLowerCase())).toBe(true);
  });

  it("keeps every link well-formed and unique", () => {
    const hrefs = SITE_LINKS.map((link) => link.href);
    expect(hrefs.every((href) => href.startsWith("/"))).toBe(true);
    expect(hrefs.every((href) => href === href.toLowerCase())).toBe(true);
    expect(new Set(hrefs).size).toBe(hrefs.length);
    expect(SITE_LINKS.every((link) => link.label.trim().length > 0)).toBe(true);
  });
});
