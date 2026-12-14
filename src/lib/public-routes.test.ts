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

  it("includes the en twins with hreflang alternates (Issue #23)", () => {
    const entries = buildSitemapEntries();

    // Every covered ja route has an en sitemap entry.
    for (const jaPath of [
      "/",
      "/about/",
      "/projects/",
      "/faq/",
      "/channels/",
      "/community/rules/",
    ]) {
      const enUrl = jaPath === "/" ? `${SITE_URL}/en/` : `${SITE_URL}/en${jaPath}`;
      const enEntry = entries.find((entry) => entry.url === enUrl);
      expect(enEntry, enUrl).toBeTruthy();
      expect(enEntry?.alternates?.languages).toEqual({
        ja: jaPath,
        en: jaPath === "/" ? "/en/" : `/en${jaPath}`,
        "x-default": jaPath,
      });
    }

    // Project detail pages get en twins with the same slugs.
    const projectEn = entries.find((entry) => entry.url === `${SITE_URL}/en/projects/ty-plus/`);
    expect(projectEn?.alternates?.languages).toEqual({
      ja: "/projects/ty-plus/",
      en: "/en/projects/ty-plus/",
      "x-default": "/projects/ty-plus/",
    });

    // The newly covered community pages now carry en twins + alternates.
    const welcomeEn = entries.find((entry) => entry.url === `${SITE_URL}/en/welcome/`);
    expect(welcomeEn).toBeTruthy();
    expect(welcomeEn?.alternates?.languages).toEqual({
      ja: "/welcome/",
      en: "/en/welcome/",
      "x-default": "/welcome/",
    });

    // Blog posts are Japanese-only — no en twins in the sitemap.
    expect(entries.find((entry) => entry.url.startsWith(`${SITE_URL}/en/blog/2`))).toBeUndefined();
  });
});
