import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogIndexView } from "@/components/blog/blog-index-view";
import { getPublishedPosts, paginatePosts, POSTS_PER_PAGE } from "@/content/posts";
import { withTrailingSlash } from "@/lib/site";

type BlogListPageProps = {
  params: Promise<{ page: string }>;
};

export const dynamicParams = false;

/**
 * Prerender list pages 2..N for the static export (Issue #13).
 *
 * Page 1 deliberately has no `/blog/page/1` copy — `/blog/` is the
 * canonical first page (`src/app/(site)/blog/page.tsx`), so this route
 * only emits params from 2 upward. With the current two seeded posts
 * `totalPages` is 1 and the array is empty: Next.js then writes no
 * `out/blog/page/*` files at all (and `dynamicParams = false` 404s any
 * direct hit on `/blog/page/<n>/`).
 */
export function generateStaticParams() {
  const { totalPages } = paginatePosts(getPublishedPosts(), 1, POSTS_PER_PAGE);

  return Array.from({ length: Math.max(0, totalPages - 1) }, (_, index) => ({
    page: String(index + 2),
  }));
}

export async function generateMetadata({ params }: BlogListPageProps): Promise<Metadata> {
  const pageNumber = Number((await params).page);

  return {
    title: `ブログ - ${pageNumber}ページ目`,
    description: "ido-bata コミュニティのブログ。リリースや活動の記録を投稿します。",
    alternates: {
      // Self-referencing canonical, matching the ja pages' convention in
      // `japanesePageAlternates` (the en hreflang block is skipped — the
      // paginated slices have no English twins).
      canonical: withTrailingSlash(`/blog/page/${pageNumber}`),
    },
  };
}

/**
 * ブログ一覧 2..N ページ目 (Issue #13)。
 *
 * `dynamicParams = false` keeps every page outside `generateStaticParams`
 * out of the static export; the guard below is defense in depth for
 * malformed params (e.g. `/blog/page/0`).
 */
export default async function BlogListPage({ params }: BlogListPageProps) {
  const pageNumber = Number((await params).page);

  if (!Number.isInteger(pageNumber) || pageNumber < 2) {
    notFound();
  }

  const { totalPages } = paginatePosts(getPublishedPosts(), 1, POSTS_PER_PAGE);
  // `paginatePosts` clamps out-of-range pages, so the range check must
  // happen before slicing (otherwise /blog/page/99 would render page N).
  if (pageNumber > totalPages) {
    notFound();
  }

  const { items } = paginatePosts(getPublishedPosts(), pageNumber, POSTS_PER_PAGE);

  return <BlogIndexView posts={items} page={pageNumber} totalPages={totalPages} />;
}
