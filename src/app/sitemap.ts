import type { MetadataRoute } from "next";
import { buildSitemapEntries } from "@/lib/public-routes";

/**
 * sitemap.xml — generated at build time (Issue #26).
 *
 * `sitemap.(ts|js)` is a metadata Route Handler: with `output: "export"`
 * + `export const dynamic = "force-static"` Next.js prerenders it to a
 * static `out/sitemap.xml` — the same pattern as `src/app/feed.xml/route.ts`.
 *
 * Route source of truth: `src/lib/public-routes.ts` (static routes +
 * blog posts + project detail pages). Routes that exist in both locales
 * carry hreflang alternates (`xhtml:link` in the emitted XML) for the
 * en twin; the ja URL stays the `x-default`.
 */
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return buildSitemapEntries().map((entry) => ({
    url: entry.url,
    ...(entry.lastModified ? { lastModified: new Date(entry.lastModified) } : {}),
    changeFrequency: entry.changeFrequency,
    priority: entry.priority,
    ...(entry.alternates ? { alternates: entry.alternates } : {}),
  }));
}
