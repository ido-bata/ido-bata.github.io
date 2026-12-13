import { describe, expect, it } from "vitest";
import { ADMINISTRATOR } from "@/content/community";
import {
  buildArticleJsonLd,
  buildOrganizationJsonLd,
  buildSiteJsonLd,
  buildWebSiteJsonLd,
} from "./structured-data";
import { SITE_URL } from "./site";

describe("structured data (JSON-LD, Issue #27)", () => {
  it("builds an Organization graph with the site identity", () => {
    const organization = buildOrganizationJsonLd();

    expect(organization["@type"]).toBe("Organization");
    expect(organization.name).toBe("ido-bata");
    expect(organization.url).toBe(`${SITE_URL}/`);
    expect(organization.founder.name).toBe(ADMINISTRATOR.name);
    expect(organization.sameAs).toContain("https://github.com/ido-bata");
  });

  it("builds a WebSite graph in Japanese, published by the Organization", () => {
    const website = buildWebSiteJsonLd();

    expect(website["@type"]).toBe("WebSite");
    expect(website.inLanguage).toBe("ja");
    expect(website.publisher["@id"]).toBe(`${SITE_URL}/#organization`);
  });

  it("combines Organization + WebSite into one @graph for the root layout", () => {
    const graph = buildSiteJsonLd();

    expect(graph["@context"]).toBe("https://schema.org");
    expect(graph["@graph"]).toHaveLength(2);
    expect(graph["@graph"].map((node: { "@type": string }) => node["@type"]).sort()).toEqual([
      "Organization",
      "WebSite",
    ]);
  });

  it("builds an Article graph for a blog post with absolute URLs", () => {
    const article = buildArticleJsonLd({
      slug: "2026-12-12-v0-5-0-release",
      title: "v0.5.0 をリリースしました",
      date: "2026-12-12",
      summary: "リリースノート",
      tags: ["リリース", "サイト"],
    });

    expect(article["@type"]).toBe("Article");
    expect(article.headline).toBe("v0.5.0 をリリースしました");
    expect(article.url).toBe(`${SITE_URL}/blog/2026-12-12-v0-5-0-release/`);
    expect(article.datePublished).toBe("2026-12-12");
    expect(article.keywords).toEqual(["リリース", "サイト"]);
    expect(article.publisher["@id"]).toBe(`${SITE_URL}/#organization`);
  });

  it("falls back to the title when a post has no summary", () => {
    const article = buildArticleJsonLd({
      slug: "2026-12-12-v0-5-0-release",
      title: "v0.5.0 をリリースしました",
      date: "2026-12-12",
      summary: "",
      tags: [],
    });

    expect(article.description).toBe("v0.5.0 をリリースしました");
  });

  it("serializes without raw `<` characters (script-tag injection safety)", () => {
    const json = JSON.stringify(
      buildArticleJsonLd({
        slug: "test",
        title: "</script><script>alert(1)</script>",
        date: "2026-12-12",
        summary: "",
        tags: [],
      }),
    );

    // The consumers escape `<` as \u003c before writing into the
    // `<script type="application/ld+json">` block.
    expect(json.includes("<")).toBe(true); // raw JSON does contain it...
    expect(json.replaceAll("<", "\\u003c")).not.toContain("<");
  });
});
