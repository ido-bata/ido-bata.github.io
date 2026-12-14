import { css, cx } from "@/styled-system/css";
import { container, section, stack } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { BlogPostList } from "@/components/blog/blog-post-list";
import { BlogPager } from "@/components/blog/blog-pager";
import type { Post } from "@/content/posts";
import { formatJapaneseDate } from "@/lib/date";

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

/** Localized chrome copy of the blog index (Issue #23). */
export interface BlogIndexCopy {
  /** Breadcrumb: home label + href, then the current page label. */
  breadcrumb: { homeLabel: string; homeHref: string; currentLabel: string };
  eyebrow: string;
  heading: string;
  /** Lede rendered as: {ledeBeforeRss}<a>{rssLabel}</a>{ledeAfterRss} */
  ledeBeforeRss: string;
  rssLabel: string;
  ledeAfterRss?: string;
  emptyLabel: string;
}

const JA_COPY: BlogIndexCopy = {
  breadcrumb: { homeLabel: "ホーム", homeHref: "/", currentLabel: "ブログ" },
  eyebrow: "Blog",
  heading: "ブログ",
  // One sentence (spec §6.1); the RSS link stays inside it as a parenthetical.
  ledeBeforeRss: "コミュニティや制作物に関する更新を、開発者の視点から書いていきます（",
  rssLabel: "RSSフィード",
  ledeAfterRss: "でも受け取れます）。",
  emptyLabel: "まだ公開済みの記事はありません。",
};

/**
 * Whole body of the paginated `/blog` index (page 1 at `/blog/`, pages
 * 2..N at `/blog/page/<n>/`, Issue #13).
 *
 * Both routes are thin wrappers around this view so the header, list and
 * pager cannot drift between the static-export entry points. `posts` is
 * one page already sliced by `paginatePosts` in `src/content/posts.ts`.
 *
 * The English twin (`src/app/(en)/en/blog/page.tsx`) reuses this view
 * with `copy` (Issue #23) so the two locales cannot drift apart; the
 * Japanese rendering is unchanged when `copy` is omitted.
 */
export function BlogIndexView({
  posts,
  page,
  totalPages,
  copy = JA_COPY,
  formatDate = formatJapaneseDate,
  jaOnlyBadgeLabel = "日本語のみ",
  englishBadgeLabel = "英語版",
}: {
  posts: readonly Post[];
  page: number;
  totalPages: number;
  copy?: BlogIndexCopy;
  /** Date renderer (the en tree passes `formatEnglishDate`). */
  formatDate?: (isoDate: string) => string;
  /** Per-item translation-state chip labels (Issue #23); en pages pass their own. */
  jaOnlyBadgeLabel?: string;
  englishBadgeLabel?: string;
}) {
  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb
        items={[
          { href: copy.breadcrumb.homeHref, label: copy.breadcrumb.homeLabel },
          { label: copy.breadcrumb.currentLabel },
        ]}
      />

      <section className={cx(section({ variant: "flow" }))}>
        <div className={cx(stack({ gap: 4 }))}>
          <p className={eyebrowStyle}>{copy.eyebrow}</p>
          <h1 className={headingStyle}>{copy.heading}</h1>
          <p
            className={css({
              fontSize: "md",
              color: "fg.muted",
              lineHeight: "relaxed",
              maxW: "48ch",
            })}
          >
            {copy.ledeBeforeRss}
            <a
              href="/feed.xml"
              className={css({
                color: "accent.DEFAULT",
                textDecoration: "underline",
                textUnderlineOffset: "2px",
              })}
            >
              {copy.rssLabel}
            </a>
            {copy.ledeAfterRss ?? null}
          </p>
        </div>
      </section>

      <section className={cx(section({ variant: "flow" }))} aria-label="記事一覧">
        <BlogPostList
          posts={posts}
          formatDate={formatDate}
          emptyLabel={copy.emptyLabel}
          jaOnlyBadgeLabel={jaOnlyBadgeLabel}
          englishBadgeLabel={englishBadgeLabel}
        />
      </section>

      <section className={cx(section({ variant: "flow" }))} aria-label="ページ送り">
        <BlogPager page={page} totalPages={totalPages} />
      </section>
    </main>
  );
}
