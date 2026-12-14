import type { Metadata } from "next";
import { css, cx } from "@/styled-system/css";
import { container, section, stack } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { getNewsSortedByDateDesc } from "@/content/news";
import { MarkdownBody } from "@/app/(site)/news/markdown";
import { NEWS_PAGE_EN } from "@/content/i18n/news.en";
import { englishPageAlternates } from "@/lib/i18n";
import { formatEnglishDate } from "@/lib/date";

export const metadata: Metadata = {
  title: NEWS_PAGE_EN.title,
  description: NEWS_PAGE_EN.lede,
  alternates: englishPageAlternates("/news"),
};

/**
 * English twin of the Japanese `/news` page (Issue #23).
 *
 * Layout mirrors `src/app/(site)/news/page.tsx` (spec §6.1): heading +
 * one-sentence lede, then a compact list of rows — date + title + tags
 * with the body collapsed behind a native `<details>`. The announcement
 * entries themselves are authored in Japanese and are NOT translated —
 * they are rendered verbatim with an explicit language note, exactly as
 * published (never paraphrased into English).
 */
export default function NewsPageEn() {
  const items = getNewsSortedByDateDesc();

  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb items={[{ href: "/en/", label: "Home" }, { label: NEWS_PAGE_EN.breadcrumb }]} />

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
            {NEWS_PAGE_EN.title}
          </h1>
          <p
            className={css({
              fontSize: "md",
              color: "fg.muted",
              lineHeight: "relaxed",
              maxW: "48ch",
            })}
          >
            {NEWS_PAGE_EN.lede}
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
            {NEWS_PAGE_EN.emptyState}
          </p>
        </section>
      ) : (
        <section className={cx(section({ variant: "flow" }))}>
          <p
            className={css({
              fontSize: "sm",
              color: "fg.subtle",
              lineHeight: "relaxed",
              margin: 0,
            })}
          >
            {NEWS_PAGE_EN.languageNote}
          </p>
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
                    {formatEnglishDate(item.date)}
                  </time>
                  {item.tags && item.tags.length > 0 ? (
                    <ul
                      aria-label={NEWS_PAGE_EN.tagsAriaLabel}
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
                    Read the full announcement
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
