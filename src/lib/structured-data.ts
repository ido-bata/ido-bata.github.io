/**
 * JSON-LD structured data builders (schema.org).
 *
 * The generated objects are serialized into `<script type="application/ld+json">`
 * by the consumers:
 *   - root layout (`src/app/layout.tsx`) → Organization + WebSite (@graph),
 *   - blog post detail pages (`src/app/blog/[slug]/page.tsx`) → Article.
 *
 * Kept as pure functions returning plain objects so the shapes are unit
 * testable and identical across pages (Issue #27).
 *
 * Site identity lives in `src/lib/site.ts` / `src/content/community.ts`.
 */

import { ADMINISTRATOR } from "@/content/community";
import { SITE_NAME, SITE_URL, absoluteUrl } from "@/lib/site";

const ORGANIZATION_URL = SITE_URL;
/** GitHub organization — same entity as the website, linked via sameAs. */
const GITHUB_ORG_URL = "https://github.com/ido-bata";

export function buildOrganizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${ORGANIZATION_URL}/#organization`,
    name: SITE_NAME,
    url: `${ORGANIZATION_URL}/`,
    logo: `${ORGANIZATION_URL}/icon-512.png`,
    founder: {
      "@type": "Person",
      name: ADMINISTRATOR.name,
      url: ADMINISTRATOR.xUrl,
    },
    sameAs: [GITHUB_ORG_URL, ADMINISTRATOR.xUrl],
  };
}

export function buildWebSiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${ORGANIZATION_URL}/#website`,
    name: SITE_NAME,
    url: `${ORGANIZATION_URL}/`,
    inLanguage: "ja",
    publisher: { "@id": `${ORGANIZATION_URL}/#organization` },
  };
}

/** Root-layout payload: Organization + WebSite in one `@graph`. */
export function buildSiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [buildOrganizationJsonLd(), buildWebSiteJsonLd()],
  };
}

export interface ArticleJsonLdInput {
  slug: string;
  title: string;
  /** ISO 8601 date (`YYYY-MM-DD`) from the post frontmatter. */
  date: string;
  /** One-line summary (may be empty — falls back to the title). */
  summary: string;
  tags: readonly string[];
}

export function buildArticleJsonLd(post: ArticleJsonLdInput) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.summary || post.title,
    url: absoluteUrl(`/blog/${post.slug}`),
    datePublished: post.date,
    inLanguage: "ja",
    keywords: [...post.tags],
    author: {
      "@type": "Organization",
      name: SITE_NAME,
      url: `${ORGANIZATION_URL}/`,
    },
    publisher: { "@id": `${ORGANIZATION_URL}/#organization` },
    mainEntityOfPage: absoluteUrl(`/blog/${post.slug}`),
  };
}
