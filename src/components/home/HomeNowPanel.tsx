import Link from "next/link";
import { css, cx } from "@/styled-system/css";
import { stack } from "@/styles/recipes";

export type HomeNowRow = {
  /** ISO 8601 date (`YYYY-MM-DD`). */
  date: string;
  title: string;
  href: string;
  /**
   * Optional small chip after the title, e.g. the "Japanese only"
   * translation-state label on the en page (Issue #23 contract).
   */
  tag?: string;
};

/**
 * The home "今のサーバー" panel (spec §5.1 third pass): the recurring
 * activity first, then the merged chronological updates. One panel,
 * plain rows — details live on the linked pages, nothing is described
 * twice.
 */
export function HomeNowPanel({
  id,
  heading,
  latestLabel,
  activity,
  latest,
}: {
  /** Element id of the panel's `h2`. */
  id: string;
  /** Panel heading, e.g. 「今のサーバー」 / "Now". */
  heading: string;
  /** Small-caps label of the updates list, e.g. 「最近の更新」 / "Updates". */
  latestLabel: string;
  /** The recurring activity: label + note (schedule) + destination. */
  activity: { label: string; note?: string; href: string };
  /** Merged chronological updates (news + blog), newest first. */
  latest: readonly HomeNowRow[];
}) {
  return (
    <aside
      aria-labelledby={id}
      className={cx(
        stack({ gap: 4 }),
        css({ bg: "bg.subtle", borderRadius: "xl", padding: { base: "5", md: "6" } }),
      )}
    >
      <h2
        id={id}
        className={css({
          fontSize: "sm",
          fontWeight: "medium",
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          color: "fg.muted",
        })}
      >
        {heading}
      </h2>

      <Link href={activity.href} className={row}>
        <span className={css({ fontSize: "md", fontWeight: "semibold" })}>{activity.label}</span>
        {activity.note ? <span className={date}>{activity.note}</span> : null}
      </Link>

      <p className={groupLabel}>{latestLabel}</p>
      <ul className={css({ listStyle: "none", margin: 0, padding: 0, width: "100%" })}>
        {latest.map((item) => (
          <li key={`${item.href}-${item.date}`}>
            <Link href={item.href} className={row}>
              <time dateTime={item.date} className={date}>
                {item.date}
              </time>
              <span className={css({ fontSize: "sm", minWidth: 0 })}>{item.title}</span>
              {item.tag ? <span className={tag}>{item.tag}</span> : null}
            </Link>
          </li>
        ))}
      </ul>
    </aside>
  );
}

const groupLabel = css({
  fontSize: "xs",
  color: "fg.subtle",
  letterSpacing: "0.08em",
  textTransform: "uppercase",
});

const row = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "baseline",
  gap: "2",
  paddingY: "2",
  color: "fg",
  textDecoration: "none",
  borderTop: "1px solid",
  borderColor: "border.hairline",
  _hover: { color: "accent" },
});

const date = css({
  fontSize: "sm",
  color: "fg.subtle",
  fontVariantNumeric: "tabular-nums",
  whiteSpace: "nowrap",
});

const tag = css({
  display: "inline-flex",
  alignItems: "center",
  border: "1px solid",
  borderColor: "border.subtle",
  color: "fg.muted",
  borderRadius: "full",
  paddingInline: "2",
  fontSize: "xs",
  lineHeight: "1.6",
  whiteSpace: "nowrap",
});
