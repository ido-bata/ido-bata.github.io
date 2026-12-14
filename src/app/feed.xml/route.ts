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
 *
 * Locale scope (Issue #23): the feed covers the *blog posts* only, and
 * every post is authored in Japanese — the English tree has no posts, so
 * there is no English feed and no en items to include. The channel
 * declares `language=ja` so readers can render it correctly.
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
      language: "ja",
    },
    posts,
  );

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
    },
  });
}
