import { getPublishedPosts } from "@/content/posts";
import { buildRssFeed } from "@/lib/rss";
import { SITE_URL } from "@/lib/site";

/**
 * RSS 2.0 feed at `/feed.xml` (Issue #25).
 *
 * `output: "export"` + `export const dynamic = "force-static"` makes
 * `next build` prerender this handler into a static `out/feed.xml` file —
 * the documented pattern in
 * node_modules/next/dist/docs/01-app/02-guides/static-exports.md
 * ("Route Handlers will render a static response when running next build").
 */
export const dynamic = "force-static";

export async function GET() {
  const posts = getPublishedPosts().map((post) => ({
    title: post.title,
    link: `${SITE_URL}/blog/${post.slug}/`,
    date: post.date,
    description: post.summary || post.title,
  }));

  const xml = buildRssFeed(
    {
      title: "ido-bata ブログ",
      link: `${SITE_URL}/`,
      description: "いど端コミュニティの公式サイト ブログ。",
    },
    posts,
  );

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
    },
  });
}
