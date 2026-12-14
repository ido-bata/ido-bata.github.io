import Link from "next/link";
import { css, cx } from "@/styled-system/css";
import { HomeSection } from "@/components/home/HomeSection";

export type HomeProjectEntry = {
  name: string;
  summary: string;
  /** One status word (配布あり / ソース公開 / プレリリース …). */
  status: string;
  href: string;
};

export type HomeProjectsProps = {
  id: string;
  heading: string;
  items: readonly HomeProjectEntry[];
};

const entryLink = css({
  display: "flex",
  flexDirection: "column",
  gap: "1",
  minWidth: 0,
  color: "fg.DEFAULT",
  textDecoration: "none",
  _hover: { color: "accent.default" },
  _focusVisible: { outline: "2px solid", outlineColor: "accent.default", outlineOffset: "2px" },
});

const entryName = css({
  fontSize: "md",
  fontWeight: "semibold",
  color: "fg.DEFAULT",
});

const entryStatus = css({
  fontSize: "xs",
  color: "fg.subtle",
  whiteSpace: "nowrap",
});

const entrySummary = css({
  fontSize: "sm",
  color: "fg.muted",
  lineHeight: "relaxed",
});

/**
 * 制作ツール section (spec §5.3, T3): all projects as compact entries —
 * name + ONE-line summary + status word — in a 2-column desktop grid.
 * No category headings and no long descriptions: those live on each
 * project detail page.
 */
export function HomeProjects({ id, heading, items }: HomeProjectsProps) {
  return (
    <HomeSection id={id} heading={heading}>
      <ul
        className={cx(
          css({
            display: "grid",
            gridTemplateColumns: { base: "1fr", md: "repeat(2, minmax(0, 1fr))" },
            gap: { base: "4", md: "6" },
            listStyle: "none",
            margin: 0,
            padding: 0,
          }),
        )}
      >
        {items.map((item) => (
          <li key={item.href}>
            <Link href={item.href} className={entryLink}>
              <span className={entryName}>{item.name}</span>
              <span className={entrySummary}>{item.summary}</span>
              <span className={entryStatus}>{item.status}</span>
            </Link>
          </li>
        ))}
      </ul>
    </HomeSection>
  );
}
