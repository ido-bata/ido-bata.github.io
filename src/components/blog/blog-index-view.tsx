import { css, cx } from "@/styled-system/css";
import { container, section, stack } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { BlogPostList } from "@/components/blog/blog-post-list";
import { BlogPager } from "@/components/blog/blog-pager";
import type { Post } from "@/content/posts";

const eyebrowStyle = css({
  fontSize: "xs",
  fontWeight: "medium",
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  color: "fg.muted",
});

const headingStyle = css({
  fontSize: { base: "3xl", md: "4xl" },
  fontWeight: "bold",
  lineHeight: "tight",
  letterSpacing: "-0.02em",
  color: "fg.DEFAULT",
});

/**
 * Whole body of the paginated `/blog` index (page 1 at `/blog/`, pages
 * 2..N at `/blog/page/<n>/`, Issue #13).
 *
 * Both routes are thin wrappers around this view so the header, list and
 * pager cannot drift between the static-export entry points. `posts` is
 * one page already sliced by `paginatePosts` in `src/content/posts.ts`.
 */
export function BlogIndexView({
  posts,
  page,
  totalPages,
}: {
  posts: readonly Post[];
  page: number;
  totalPages: number;
}) {
  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb items={[{ href: "/", label: "ホーム" }, { label: "ブログ" }]} />

      <section className={cx(section({ variant: "flow" }))}>
        <div className={cx(stack({ gap: 4 }))}>
          <p className={eyebrowStyle}>Blog</p>
          <h1 className={headingStyle}>ブログ</h1>
          <p
            className={css({
              fontSize: "md",
              color: "fg.muted",
              lineHeight: "relaxed",
              maxW: "48ch",
            })}
          >
            コミュニティや制作物に関する更新を、開発者の視点から書いていきます。更新の最新情報は
            <a
              href="/feed.xml"
              className={css({
                color: "accent.DEFAULT",
                textDecoration: "underline",
                textUnderlineOffset: "2px",
              })}
            >
              RSSフィード
            </a>
            でも受け取れます。
          </p>
        </div>
      </section>

      <section className={cx(section({ variant: "flow" }))} aria-label="記事一覧">
        <BlogPostList posts={posts} />
      </section>

      <section className={cx(section({ variant: "flow" }))} aria-label="ページ送り">
        <BlogPager page={page} totalPages={totalPages} />
      </section>
    </main>
  );
}
