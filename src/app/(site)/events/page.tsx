import type { Metadata } from "next";
import { css, cx } from "@/styled-system/css";
import { container, section, stack, surface } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { getEventsSortedByDateDesc, type EventRecord } from "@/content/events";
import { formatJapaneseDate } from "@/lib/date";

export const metadata: Metadata = {
  title: "イベント",
  description:
    "ido-bata で開催した勉強会・LT会などの記録。スライドや録画のリンクとあわせて掲載します。",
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

function EventCard({ event }: { event: EventRecord }) {
  return (
    <article
      className={cx(
        surface({ elevation: "flat" }),
        css({
          padding: { base: "5", md: "6" },
          display: "flex",
          flexDirection: "column",
          gap: "2",
        }),
      )}
    >
      <time
        dateTime={event.date}
        className={css({ color: "fg.subtle", fontFamily: "mono", fontSize: "sm" })}
      >
        {formatJapaneseDate(event.date)}
      </time>
      <h2
        className={css({
          margin: 0,
          fontSize: { base: "xl", md: "2xl" },
          fontWeight: "semibold",
          lineHeight: "tight",
        })}
      >
        {event.title}
      </h2>
      <p className={css({ margin: 0, fontSize: "md", color: "fg.muted", lineHeight: "relaxed" })}>
        {event.summary}
      </p>
      {event.tags && event.tags.length > 0 ? (
        <ul
          aria-label="話題タグ"
          className={css({
            display: "flex",
            flexWrap: "wrap",
            gap: "2",
            margin: 0,
            padding: 0,
            listStyleType: "none",
          })}
        >
          {event.tags.map((tag) => (
            <li key={tag} className={tagStyle}>
              {tag}
            </li>
          ))}
        </ul>
      ) : null}
    </article>
  );
}

export default function EventsPage() {
  const events = getEventsSortedByDateDesc();

  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb items={[{ href: "/", label: "ホーム" }, { label: "イベント" }]} />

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
            Events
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
            イベント・勉強会ログ
          </h1>
          <p
            className={css({
              fontSize: "md",
              color: "fg.muted",
              lineHeight: "relaxed",
              maxW: "48ch",
            })}
          >
            開催した勉強会・LT会の記録を、スライドや録画のリンクとあわせて掲載します。
          </p>
        </div>
      </section>

      <section className={cx(section({ variant: "flow" }))} aria-label="イベント一覧">
        {events.length === 0 ? (
          <div className={cx(stack({ gap: 3 }))}>
            <p
              className={css({
                fontSize: "md",
                color: "fg.muted",
                lineHeight: "relaxed",
              })}
            >
              まだ掲載できるイベントの記録はありません。
            </p>
            <p
              className={css({
                fontSize: "sm",
                color: "fg.subtle",
                lineHeight: "relaxed",
              })}
            >
              実施した勉強会・LT会の記録 (タイトル / 日付 / 概要 / 話題タグ / スライドURL・録画URL)
              は、
              <a
                href="https://github.com/ido-bata/ido-bata.github.io/blob/main/src/content/events.ts"
                className={css({
                  color: "accent.DEFAULT",
                  textDecoration: "underline",
                  textUnderlineOffset: "2px",
                })}
              >
                src/content/events.ts
              </a>
              のデータ契約に従って追加すると、この一覧と詳細ページに掲載されます。実在しないイベントを掲載することはありません。
            </p>
          </div>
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
            {events.map((event) => (
              <li key={event.slug}>
                <EventCard event={event} />
              </li>
            ))}
          </ol>
        )}
      </section>
    </main>
  );
}
