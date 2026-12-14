import Link from "next/link";
import { css, cx } from "@/styled-system/css";
import { surface } from "@/styles/recipes";
import { formatJapaneseDate } from "@/lib/date";
import type { EventRecord } from "@/content/events";
import { EventMaterialLinks } from "@/components/EventMaterialLinks";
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
 * One card in the `/events` list.
 *
 * The title links to the event's detail page (`/events/<slug>/`), the
 * date / summary / tags mirror the record's fields, and published
 * materials (slides / recording) render as safe external links when the
 * record carries them.
 *
 * `formatDate` lets the English tree reuse the exact card markup with a
 * localized date (Issue #23); the default keeps the Japanese rendering
 * byte-identical.
 */
export function EventCard({
  event,
  formatDate = formatJapaneseDate,
  jaOnlyBadgeLabel = "日本語のみ",
  englishBadgeLabel = "英語版",
}: {
  event: EventRecord;
  formatDate?: (isoDate: string) => string;
  /** Per-item translation-state chip (Issue #23); en pages pass their own labels. */
  jaOnlyBadgeLabel?: string;
  englishBadgeLabel?: string;
}) {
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
        {formatDate(event.date)}
      </time>
      <TranslationBadge
        item={event}
        jaOnlyLabel={jaOnlyBadgeLabel}
        englishLabel={englishBadgeLabel}
      />
      <h2
        className={css({
          margin: 0,
          fontSize: { base: "xl", md: "2xl" },
          fontWeight: "semibold",
          lineHeight: "tight",
        })}
      >
        <Link
          href={`/events/${event.slug}`}
          className={css({
            color: "fg.DEFAULT",
            textDecoration: "none",
            _hover: { textDecoration: "underline", textUnderlineOffset: "2px" },
          })}
        >
          {event.title}
        </Link>
      </h2>
      <p className={css({ margin: 0, fontSize: "md", color: "fg.muted", lineHeight: "relaxed" })}>
        {event.summary}
      </p>
      <EventMaterialLinks event={event} />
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
