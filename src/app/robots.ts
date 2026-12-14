import type { MetadataRoute } from "next";
import { getSitemapUrl } from "@/lib/public-routes";

/**
 * robots.txt — generated at build time (Issue #26).
 *
 * The site is entirely public; nothing needs to be disallowed. The
 * sitemap reference points at the static `out/sitemap.xml` produced by
 * `src/app/sitemap.ts` in the same build.
 */
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: getSitemapUrl(),
  };
}
