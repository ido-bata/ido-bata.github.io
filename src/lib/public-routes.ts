/**
 * Canonical list of public routes.
 *
 * Single source of truth shared by:
 *   - `src/app/sitemap.ts` (sitemap.xml generation, Issue #26)
 *   - `src/app/robots.ts` (indirectly, via the sitemap)
 *   - the root OGP default (`src/app/opengraph-image.tsx` cascade)
 *
 * Dynamic routes (blog posts, project detail pages) are appended by
 * `buildSitemapEntries()` / `getAllPublicRoutes()` from their content
 * modules, so a new post or project is picked up at build time without
 * editing this file.
 *
 * `/search` is a client-side utility page but is still crawlable public
 * content, so it is listed. The 404 page is excluded everywhere
 * (`robots: noindex` in `src/app/not-found.tsx`, never in the sitemap).
 */

import { getPublishedPosts } from "@/content/posts";
import { PROJECTS, getProjectPath } from "@/content/projects";
import { absoluteUrl, SITE_URL, withTrailingSlash } from "@/lib/site";

export interface PublicRoute {
  /** Absolute route path, already in trailing-slash form. */
  path: string;
  /**
   * Sitemap `lastmod` (ISO 8601 date). Static pages have no meaningful
   * per-route modification date, so they omit it.
   */
  lastModified?: string;
}

/**
 * Static public routes, in navigation order. Page titles / descriptions
 * live with each page's `metadata` export; this list is only concerned
 * with "which URLs are public", so it cannot drift into a second copy
 * of the site's copy deck.
 */
export const STATIC_PUBLIC_ROUTES: readonly string[] = [
  "/",
  // English top page (Issue #23). The rest of the en tree does not
  // exist yet — only add paths that actually export to out/.
  "/en/",
  "/welcome/",
  "/about/",
  "/activities/idobata-time/",
  "/channels/",
  "/projects/",
  "/events/",
  "/members/",
  "/showcase/",
  "/bot/",
  "/blog/",
  "/news/",
  "/links/",
  "/faq/",
  "/community/rules/",
  "/contact/",
  "/search/",
];

/** All public routes: static list + blog posts + project detail pages. */
export function getAllPublicRoutes(): readonly PublicRoute[] {
  const posts = getPublishedPosts().map<PublicRoute>((post) => ({
    path: withTrailingSlash(`/blog/${post.slug}`),
    lastModified: post.date,
  }));

  const projects = PROJECTS.map<PublicRoute>((project) => ({
    path: withTrailingSlash(getProjectPath(project)),
  }));

  return [...STATIC_PUBLIC_ROUTES.map<PublicRoute>((path) => ({ path })), ...posts, ...projects];
}

/** One sitemap.xml `<url>` entry. */
export interface SitemapEntry {
  url: string;
  lastModified?: string;
  changeFrequency: "daily" | "weekly" | "monthly" | "yearly";
  priority: number;
}

/**
 * Build the entries for `src/app/sitemap.ts`.
 *
 * Home gets the highest priority; content areas (blog / projects /
 * events) are `weekly`, mostly-static pages are `monthly`. Blog post
 * entries carry the post's frontmatter date as `lastModified`; static
 * pages omit `lastmod` entirely (a fabricated build timestamp would
 * make every deploy claim every page changed).
 */
export function buildSitemapEntries(): SitemapEntry[] {
  return getAllPublicRoutes().map((route) => {
    const isHome = route.path === "/";
    const isContentArea = ["/blog/", "/projects/", "/events/", "/news/"].includes(route.path);

    return {
      url: absoluteUrl(route.path),
      lastModified: route.lastModified,
      changeFrequency: isHome || isContentArea ? "weekly" : "monthly",
      priority: isHome ? 1 : route.lastModified ? 0.7 : 0.5,
    };
  });
}

/** URL of the sitemap, as referenced from robots.txt. */
export function getSitemapUrl(): string {
  return `${SITE_URL}/sitemap.xml`;
}
