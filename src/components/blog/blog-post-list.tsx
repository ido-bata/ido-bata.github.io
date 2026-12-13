import Link from "next/link";
import { css, cx } from "@/styled-system/css";
import { surface } from "@/styles/recipes";
import type { Post } from "@/content/posts";
import { formatJapaneseDate } from "@/lib/date";
import { TranslationBadge } from "@/components/TranslationBadge";

const tagStyle = css({
  display: "inline-flex",
  alignItems: "center",
  bg: "bg.muted",
  color: "fg.muted",
  borderRadius: "full",
  paddingInline: "3",
  paddingBlock: "1",
  fontSize: "xs",
  fontWeight: "medium",
});

/**
 * The post cards of the `/blog` list (page 1 and pages 2..N).
 *
 * Pure presentation: callers slice the posts with `paginatePosts`
 * (`src/content/posts.ts`) and hand one page of items to this component,
 * so the list markup never drifts between the paginated routes.
 *
 * `formatDate` / `emptyLabel` let the English tree reuse the exact list
 * markup with localized dates / copy (Issue #23); the defaults keep the
 * Japanese rendering byte-identical.
 */
export function BlogPostList({
  posts,
  formatDate = formatJapaneseDate,
  emptyLabel = "まだ公開済みの記事はありません。",
  jaOnlyBadgeLabel = "日本語のみ",
  englishBadgeLabel = "英語版",
}: {
  posts: readonly Post[];
  formatDate?: (isoDate: string) => string;
  emptyLabel?: string;
  /** Per-item translation-state chip (Issue #23); en pages pass their own labels. */
  jaOnlyBadgeLabel?: string;
  englishBadgeLabel?: string;
}) {
  if (posts.length === 0) {
    return (
      <p
        className={css({
          fontSize: "md",
          color: "fg.muted",
          lineHeight: "relaxed",
        })}
      >
        {emptyLabel}
      </p>
    );
  }

  return (
    <ol
      className={css({
        margin: 0,
        padding: 0,
        listStyleType: "none",
        display: "flex",
        flexDirection: "column",
        gap: { base: "5", md: "6" },
      })}
    >
      {posts.map((post) => (
        <li key={post.slug}>
          <article
            className={cx(
              surface({ elevation: "flat" }),
              css({
                padding: { base: "5", md: "6" },
                display: "flex",
                flexDirection: "column",
                gap: "3",
              }),
            )}
          >
            <div
              className={css({
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: "2",
              })}
            >
              <time
                dateTime={post.date}
                className={css({
                  color: "fg.subtle",
                  fontFamily: "mono",
                  fontSize: "sm",
                })}
              >
                {formatDate(post.date)}
              </time>
              {post.tags.map((tag) => (
                <span key={tag} className={tagStyle}>
                  {tag}
                </span>
              ))}
              <TranslationBadge
                item={post}
                jaOnlyLabel={jaOnlyBadgeLabel}
                englishLabel={englishBadgeLabel}
              />
            </div>
            <h2
              className={css({
                margin: 0,
                fontSize: { base: "xl", md: "2xl" },
                fontWeight: "semibold",
                lineHeight: "tight",
              })}
            >
              <Link
                href={`/blog/${post.slug}/`}
                className={css({
                  color: "fg.DEFAULT",
                  textDecoration: "none",
                  _hover: { color: "accent.DEFAULT" },
                })}
              >
                {post.title}
              </Link>
            </h2>
            {post.summary ? (
              <p
                className={css({
                  margin: 0,
                  fontSize: "md",
                  color: "fg.muted",
                  lineHeight: "relaxed",
                })}
              >
                {post.summary}
              </p>
            ) : null}
          </article>
        </li>
      ))}
    </ol>
  );
}
