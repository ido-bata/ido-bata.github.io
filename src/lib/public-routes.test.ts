import { describe, expect, it } from "vitest";
import { STATIC_PUBLIC_ROUTES, buildSitemapEntries, getAllPublicRoutes } from "./public-routes";
import { SITE_URL } from "./site";

describe("public routes (sitemap source of truth, Issue #26)", () => {
  it("lists every static public page with a trailing slash", () => {
    for (const path of STATIC_PUBLIC_ROUTES) {
      expect(path, `${path} must end with "/" (trailingSlash: true)`).toMatch(/\/$/);
    }

    // Spot-check the routes that exist as src/app/<segment>/page.tsx.
    for (const segment of [
      "/",
      "/welcome/",
      "/about/",
      "/activities/idobata-time/",
      "/blog/",
      "/channels/",
      "/community/rules/",
      "/contact/",
      "/faq/",
      "/search/",
    ]) {
      expect(STATIC_PUBLIC_ROUTES).toContain(segment);
    }
  });

  it("has no duplicate paths", () => {
    const paths = getAllPublicRoutes().map((route) => route.path);
    expect(new Set(paths).size).toBe(paths.length);
  });

  it("appends published blog posts and project detail pages", () => {
    const paths = getAllPublicRoutes().map((route) => route.path);

    expect(paths).toContain("/blog/2026-12-12-v0-5-0-release/");
    // Drafts never enter the sitemap.
    expect(paths.some((path) => path.includes("wip-draft"))).toBe(false);

    // At least one project detail page (e.g. /projects/server-bot/).
    expect(paths.filter((path) => /^\/projects\/.+\/$/.test(path)).length).toBeGreaterThan(0);
  });

  it("builds absolute sitemap URLs against SITE_URL", () => {
    const entries = buildSitemapEntries();

    for (const entry of entries) {
      expect(entry.url.startsWith(SITE_URL)).toBe(true);
      expect(entry.url.endsWith("/") || entry.url === SITE_URL).toBe(true);
      expect(entry.priority).toBeGreaterThan(0);
      expect(entry.priority).toBeLessThanOrEqual(1);
    }

    const home = entries.find((entry) => entry.url === `${SITE_URL}/`);
    expect(home?.priority).toBe(1);
    expect(home?.changeFrequency).toBe("weekly");
  });

  it("carries the record date as lastModified for blog posts and events", () => {
    const entries = buildSitemapEntries();

    const post = entries.find((entry) => entry.url.includes("/blog/2026-12-12-v0-5-0-release/"));
    expect(post?.lastModified).toBe("2026-12-12");

    const about = entries.find((entry) => entry.url === `${SITE_URL}/about/`);
    expect(about?.lastModified).toBeUndefined();
  });
});
