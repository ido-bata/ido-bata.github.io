import Link from "next/link";
import { css, cx } from "@/styled-system/css";
import { stack } from "@/styles/recipes";
import { HomeSection } from "@/components/home/HomeSection";

/** One list row: a date + title (+ optional tag) linking to its page. */
export type HomeLatestRow = {
  /** ISO 8601 date (`YYYY-MM-DD`) — the `<time dateTime>` value. */
  date: string;
  /** Localised display form of the date. */
  dateLabel: string;
  title: string;
  /** Optional label such as `サイト更新`. */
  tag?: string;
  href: string;
};

export type HomeLatestProps = {
  id: string;
  heading: string;
  /** Group label above the news rows (e.g. お知らせ). */
  newsLabel: string;
  /** Group label above the blog rows (e.g. ブログ). */
  postsLabel: string;
  /** Up to 3 latest news items (spec §5.2). */
  news: readonly HomeLatestRow[];
  /** Up to 2 latest blog posts (spec §5.2). */
  posts: readonly HomeLatestRow[];
  /** Optional one-line note under the rows (en twin: language note). */
  note?: string;
};

const groupLabel = css({
  fontSize: "xs",
  color: "fg.subtle",
  letterSpacing: "0.08em",
  textTransform: "uppercase",
});

const list = cx(
  stack({ gap: 1 }),
  css({ width: "100%", listStyle: "none", margin: 0, padding: 0 }),
);

const row = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "baseline",
  gap: "2",
  paddingY: "3",
  borderTop: "1px solid",
  borderColor: "border.hairline",
  _first: { borderTop: "none", paddingTop: 0 },
  _last: { paddingBottom: 0 },
});

const rowLink = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "baseline",
  gap: "2",
  minWidth: 0,
  color: "fg.DEFAULT",
  textDecoration: "none",
  _hover: { color: "accent.default" },
  _focusVisible: { outline: "2px solid", outlineColor: "accent.default", outlineOffset: "2px" },
});

const date = css({
  fontSize: "sm",
  color: "fg.subtle",
  fontVariantNumeric: "tabular-nums",
});

const title = css({
  fontSize: "md",
  fontWeight: "medium",
  color: "fg.DEFAULT",
  lineHeight: "snug",
  minWidth: 0,
});

const tagChip = css({
  fontSize: "2xs",
  color: "fg.muted",
  border: "1px solid",
  borderColor: "border.hairline",
  borderRadius: "full",
  paddingX: "2",
  paddingY: "0.5",
  whiteSpace: "nowrap",
});

function LatestRows({ rows, ariaLabel }: { rows: readonly HomeLatestRow[]; ariaLabel: string }) {
  return (
    <ul aria-label={ariaLabel} className={list}>
      {rows.map((row_) => (
        <li key={`${row_.href}-${row_.date}`} className={row}>
          <time dateTime={row_.date} className={date}>
            {row_.dateLabel}
          </time>
          <Link href={row_.href} className={rowLink}>
            <span className={title}>{row_.title}</span>
            {row_.tag ? <span className={tagChip}>{row_.tag}</span> : null}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/**
 * 最新情報 section (spec §5.2, T5): the 3 latest news items and the 2
 * latest blog posts as plain list rows — date + title (+ tag), never
 * cards. Details live on /news and /blog, which the rows link to.
 */
export function HomeLatest({
  id,
  heading,
  newsLabel,
  postsLabel,
  news,
  posts,
  note,
}: HomeLatestProps) {
  return (
    <HomeSection id={id} heading={heading} withDivider={false}>
      <div className={cx(stack({ gap: 5 }), css({ width: "100%" }))}>
        <div className={cx(stack({ gap: 2 }))}>
          <p className={groupLabel}>{newsLabel}</p>
          <LatestRows rows={news} ariaLabel={newsLabel} />
        </div>
        <div className={cx(stack({ gap: 2 }))}>
          <p className={groupLabel}>{postsLabel}</p>
          <LatestRows rows={posts} ariaLabel={postsLabel} />
        </div>
        {note ? (
          <p className={css({ fontSize: "xs", color: "fg.subtle", lineHeight: "relaxed" })}>
            {note}
          </p>
        ) : null}
      </div>
    </HomeSection>
  );
}
