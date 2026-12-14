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
import { EVENTS } from "@/content/events";
import {
  EN_COVERED_JA_PATHS,
  hasEnglishPage,
  localeAlternates,
  toEnglishPath,
  toJapanesePath,
} from "@/lib/i18n";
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
 * English routes that exist under `src/app/(en)/en/` — the mirror image
 * of `EN_COVERED_JA_PATHS` (see the locale route contract in
 * `src/lib/i18n.ts`). Project detail pages are covered dynamically by
 * `hasEnglishPage()` (same slugs in both locales), not listed here.
 */
export const EN_STATIC_PUBLIC_ROUTES: readonly string[] = EN_COVERED_JA_PATHS.map((path) =>
  path === "/" ? "/en/" : withTrailingSlash(`/en${path}`),
);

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

/** All public routes: static list + blog posts + project & event detail pages + en twins. */
export function getAllPublicRoutes(): readonly PublicRoute[] {
  // English twins (Issue #23): the en mirror of every covered route,
  // appended after the Japanese list. Blog posts and event records are
  // Japanese-only — they get no en twin.
  const englishRoutes = getAllPublicRoutesJa()
    .filter((route) => hasEnglishPage(route.path))
    .map<PublicRoute>((route) => ({
      path: toEnglishPath(route.path),
      // Mirror the ja lastmod (project pages have none; the en twin
      // always matches its ja twin's content state).
      ...(route.lastModified ? { lastModified: route.lastModified } : {}),
    }));

  return [...getAllPublicRoutesJa(), ...englishRoutes];
}

/** Japanese routes only: static list + blog posts + project & event detail pages. */
function getAllPublicRoutesJa(): readonly PublicRoute[] {
  const posts = getPublishedPosts().map<PublicRoute>((post) => ({
    path: withTrailingSlash(`/blog/${post.slug}`),
    lastModified: post.date,
  }));

  const projects = PROJECTS.map<PublicRoute>((project) => ({
    path: withTrailingSlash(getProjectPath(project)),
  }));

  const events = EVENTS.map<PublicRoute>((event) => ({
    path: withTrailingSlash(`/events/${event.slug}`),
    lastModified: event.date,
  }));

  return [
    ...STATIC_PUBLIC_ROUTES.filter((path) => path !== "/en/").map<PublicRoute>((path) => ({
      path,
    })),
    ...posts,
    ...projects,
    ...events,
  ];
}

/** One sitemap.xml `<url>` entry. */
export interface SitemapEntry {
  url: string;
  lastModified?: string;
  changeFrequency: "daily" | "weekly" | "monthly" | "yearly";
  priority: number;
  /**
   * hreflang alternates (Issue #23). Present only for routes that exist
   * in both locales: `ja` → the bare path (canonical), `en` → the `/en`
   * twin, `x-default` → the Japanese URL.
   */
  alternates?: { languages: Record<string, string> };
}

/**
 * hreflang set for a sitemap URL. Japanese paths get their en twin (when
 * covered); English paths point back at their Japanese twin.
 */
function languagesForSitemapUrl(path: string): Record<string, string> | undefined {
  if (path.startsWith("/en")) {
    return localeAlternates(toJapanesePath(path));
  }
  return localeAlternates(path);
}

/**
 * Build the entries for `src/app/sitemap.ts`.
 *
 * Home gets the highest priority; content areas (blog / projects /
 * events) are `weekly`, mostly-static pages are `monthly`. Blog post
 * entries carry the post's frontmatter date as `lastModified`; static
 * pages omit `lastmod` entirely (a fabricated build timestamp would
 * make every deploy claim every page changed).
 *
 * English entries mirror their Japanese twin's cadence / priority and
 * carry the same hreflang set; en pages are canonical for their own URL
 * (the ja URL stays the `x-default`).
 */
export function buildSitemapEntries(): SitemapEntry[] {
  return getAllPublicRoutes().map((route) => {
    // Cadence / priority are judged on the Japanese twin so both
    // locales of a page rank identically.
    const jaPath = route.path.startsWith("/en") ? toJapanesePath(route.path) : route.path;
    const isHome = jaPath === "/";
    const isContentArea = ["/blog/", "/projects/", "/events/", "/news/"].includes(jaPath);
    const languages = languagesForSitemapUrl(route.path);

    return {
      url: absoluteUrl(route.path),
      lastModified: route.lastModified,
      changeFrequency: isHome || isContentArea ? "weekly" : "monthly",
      priority: isHome ? 1 : route.lastModified ? 0.7 : 0.5,
      ...(languages ? { alternates: { languages } } : {}),
    };
  });
}

/** URL of the sitemap, as referenced from robots.txt. */
export function getSitemapUrl(): string {
  return `${SITE_URL}/sitemap.xml`;
}
