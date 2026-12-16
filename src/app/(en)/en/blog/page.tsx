import type { Metadata } from "next";
import { BlogIndexView } from "@/components/blog/blog-index-view";
import { getPublishedPosts } from "@/content/posts";
import { paginatePosts, POSTS_PER_PAGE } from "@/content/posts";
import { englishPageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Updates on the ido-bata community and its projects, written from the developer's point of view.",
  alternates: englishPageAlternates("/blog"),
};

/**
 * English twin of the Japanese `/blog` list page (Issue #23).
 *
 * The posts themselves are written in Japanese — this page renders the
 * same list in English and says so. It reuses the shared
 * `BlogIndexView` with the localized chrome copy; the list page shows
 * page 1 of the paginated series (the en tree has no `/blog/page/<n>`
 * routes yet, and the current archive fits on one page).
 */
export default function BlogPageEn() {
  const { items, totalPages } = paginatePosts(getPublishedPosts(), 1, POSTS_PER_PAGE);

  return (
    <BlogIndexView
      posts={items}
      page={1}
      totalPages={totalPages}
      jaOnlyBadgeLabel="Japanese only"
      englishBadgeLabel="Read in English"
      copy={{
        breadcrumb: { homeLabel: "Home", homeHref: "/en/", currentLabel: "Blog" },
        eyebrow: "Blog",
        heading: "Blog",
        // One sentence (spec §6.1); the Japanese note and the RSS link stay
        // inside it as parentheticals.
        ledeBeforeRss:
          "Updates on the community and its projects, written from the developer's point of view (posts are currently written in Japanese; the latest news also arrives via the ",
        rssLabel: "RSS feed",
        ledeAfterRss: ").",
        emptyLabel: "No published posts yet.",
      }}
    />
  );
}
