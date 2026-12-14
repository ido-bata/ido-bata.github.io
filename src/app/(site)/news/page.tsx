import type { Metadata } from "next";
import { css, cx } from "@/styled-system/css";
import { container, section, stack } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { getNewsSortedByDateDesc } from "@/content/news";
import { MarkdownBody } from "./markdown";

export const metadata: Metadata = {
  title: "お知らせ",
  description: "ido-bata コミュニティのお知らせ。",
};

/**
 * `2026-09-06` -> `2026年9月6日`.
 *
 * Formatted by hand instead of `toLocaleDateString` so the output does not
 * depend on the ICU data of whichever machine runs the static export.
 */
function formatNewsDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-");
  if (!year || !month || !day) {
    return isoDate;
  }
  return `${year}年${Number(month)}月${Number(day)}日`;
}

/**
 * お知らせページ。
 *
 * Layout (spec §6.1): breadcrumb strip, then heading + one-sentence lede —
 * the former 「ページ情報」 rail (件数 / 最新 / 並び順) is removed; the list
 * itself shows the count and the order. Each entry is a compact row:
 * date + title + tags with the body collapsed behind a native
 * `<details>` (no JS needed, works in the static export) so the full
 * announcement stays one click away without stretching the page.
 */
export default function NewsPage() {
  const items = getNewsSortedByDateDesc();

  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb items={[{ href: "/", label: "ホーム" }, { label: "News" }]} />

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
            News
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
            お知らせ
          </h1>
          <p
            className={css({
              fontSize: "md",
              color: "fg.muted",
              lineHeight: "relaxed",
              maxW: "48ch",
            })}
          >
            サイト、活動、公開ツールに関する更新を掲載します。
          </p>
        </div>
      </section>

      {items.length === 0 ? (
        <section className={cx(section({ variant: "flow" }))}>
          <p
            className={css({
              fontSize: "md",
              color: "fg.muted",
              lineHeight: "relaxed",
              textAlign: "center",
            })}
          >
            まだお知らせはありません。
          </p>
        </section>
      ) : (
        <section className={cx(section({ variant: "flow" }))}>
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
            {items.map((item) => (
              <li
                key={`${item.date}-${item.title}`}
                className={cx(
                  stack({ gap: 2 }),
                  css({
                    borderBottom: "1px solid",
                    borderColor: "border.hairline",
                    paddingBottom: "5",
                    _last: { borderBottom: "none", paddingBottom: 0 },
                  }),
                )}
              >
                <div
                  className={css({
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    gap: "3",
                  })}
                >
                  <time
                    className={css({
                      color: "fg.subtle",
                      fontFamily: "mono",
                      fontSize: "sm",
                    })}
                    dateTime={item.date}
                  >
                    {formatNewsDate(item.date)}
                  </time>
                  {item.tags && item.tags.length > 0 ? (
                    <ul
                      aria-label="タグ"
                      className={css({
                        display: "flex",
                        flexWrap: "wrap",
                        gap: "2",
                        margin: 0,
                        padding: 0,
                        listStyleType: "none",
                      })}
                    >
                      {item.tags.map((tag) => (
                        <li
                          key={tag}
                          className={css({
                            display: "inline-flex",
                            alignItems: "center",
                            bg: "bg.muted",
                            color: "fg.muted",
                            borderRadius: "full",
                            paddingInline: "3",
                            paddingBlock: "1",
                            fontSize: "xs",
                            fontWeight: "medium",
                          })}
                        >
                          {tag}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
                <h2
                  className={css({
                    margin: 0,
                    fontSize: { base: "lg", md: "xl" },
                    fontWeight: "semibold",
                    lineHeight: "tight",
                  })}
                >
                  {item.title}
                </h2>
                <details>
                  <summary
                    className={css({
                      cursor: "pointer",
                      fontSize: "sm",
                      color: "fg.muted",
                      _hover: { color: "fg.DEFAULT" },
                    })}
                  >
                    本文を読む
                  </summary>
                  <div className={cx(stack({ gap: 3 }), css({ marginTop: "3" }))}>
                    <MarkdownBody source={item.body} />
                  </div>
                </details>
              </li>
            ))}
          </ol>
        </section>
      )}
    </main>
  );
}
