import type { Metadata } from "next";
import { BlogIndexView } from "@/components/blog/blog-index-view";
import { getPublishedPosts, paginatePosts, POSTS_PER_PAGE } from "@/content/posts";
import { japanesePageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  // japanesePageAlternates sets the self-referencing canonical (`/blog/`) —
  // page 1 is the canonical URL for the paginated series.
  alternates: japanesePageAlternates("/blog"),
  title: "ブログ",
  description: "ido-bata コミュニティのブログ。リリースや活動の記録を投稿します。",
};

/**
 * ブログ一覧ページ 1 ページ目 (Issue #13)。
 *
 * 公開済み (`draft: true` 以外) の記事だけを新しい順に並べ、
 * `POSTS_PER_PAGE` 件ごとに `paginatePosts` で分割します。
 * 1 ページ目はこの `/blog` に、2 ページ目以降は `/blog/page/<n>`
 * (`src/app/(site)/blog/page/[page]/page.tsx`) に静書出しされます。
 */
export default function BlogPage() {
  const { items, totalPages } = paginatePosts(getPublishedPosts(), 1, POSTS_PER_PAGE);

  return <BlogIndexView posts={items} page={1} totalPages={totalPages} />;
}
