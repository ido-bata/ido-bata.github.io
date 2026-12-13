import type { Metadata } from "next";
import Link from "next/link";
import { css, cx } from "@/styled-system/css";
import { container, section, stack, surface } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { getPublishedPosts } from "@/content/posts";
import { formatJapaneseDate } from "@/lib/date";

export const metadata: Metadata = {
  title: "ブログ",
  description: "ido-bata コミュニティのブログ。リリースや活動の記録を投稿します。",
};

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
 * ブログ一覧ページ (Issue #13)。
 *
 * 公開済み (`draft: true` 以外) の記事だけを新しい順に並べます。
 * 記事が `POSTS_PER_PAGE` を超えた時点でページネーション導線
 * (`src/content/posts.ts` の `paginatePosts`) をこの一覧に接続します。
 */
export default function BlogPage() {
  const posts = getPublishedPosts();

  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb items={[{ href: "/", label: "ホーム" }, { label: "ブログ" }]} />

      <section className={cx(section({ variant: "flow" }))}>
        <div className={cx(stack({ gap: 4 }))}>
          <p
            className={css({
              fontSize: "xs",
              fontWeight: "medium",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "fg.muted",
            })}
          >
            Blog
          </p>
          <h1
            className={css({
              fontSize: { base: "3xl", md: "4xl" },
              fontWeight: "bold",
              lineHeight: "tight",
              letterSpacing: "-0.02em",
              color: "fg.DEFAULT",
            })}
          >
            ブログ
          </h1>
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
        {posts.length === 0 ? (
          <p
            className={css({
              fontSize: "md",
              color: "fg.muted",
              lineHeight: "relaxed",
            })}
          >
            まだ公開済みの記事はありません。
          </p>
        ) : (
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
                      {formatJapaneseDate(post.date)}
                    </time>
                    {post.tags.map((tag) => (
                      <span key={tag} className={tagStyle}>
                        {tag}
                      </span>
                    ))}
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
        )}
      </section>
    </main>
  );
}
