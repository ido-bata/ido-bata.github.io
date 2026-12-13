import { ImageResponse } from "next/og";
import { getPostBySlug, getPublishedPosts } from "@/content/posts";
import { OG_IMAGE_SIZE, OgCard, loadOgFonts } from "@/lib/og";

/**
 * Per-post OGP image for `/blog/<slug>/` (Issue #24).
 *
 * Rendered at build time by the same file-convention mechanism as the
 * root default (`src/app/opengraph-image.tsx`): the card carries the
 * post title so SNS unfurls of `/blog/<slug>/` show the article, not the
 * generic site band. Drafts never reach `generateStaticParams` /
 * prerender (Issue #13), so draft slugs cannot leak here either.
 */

export const alt = "ブログ記事のOGP画像";
export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export const dynamic = "force-static";

/** Enumerate the same slugs the page prerenders (drafts excluded). */
export function generateStaticParams() {
  return getPublishedPosts().map(({ slug }) => ({ slug }));
}

export default async function OpengraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const post = getPostBySlug((await params).slug);

  return new ImageResponse(<OgCard title={post?.title ?? "ido-bata"} />, {
    ...size,
    fonts: await loadOgFonts(),
  });
}
