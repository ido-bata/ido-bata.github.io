import Link from "next/link";
import { css } from "@/styled-system/css";
import { HomeSection } from "@/components/home/HomeSection";

export type HomeProjectEntry = {
  name: string;
  listLabel: string;
  href: string;
};

const entryLink = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "baseline",
  gap: "3",
  paddingY: "2",
  color: "fg",
  textDecoration: "none",
  width: "100%",
  _hover: { color: "accent" },
  _focusVisible: { outline: "2px solid", outlineColor: "accent", outlineOffset: "2px" },
});

const entryName = css({
  fontSize: "md",
  fontWeight: "semibold",
});

const entryLabel = css({
  fontSize: "sm",
  color: "fg.muted",
  minWidth: 0,
});

/**
 * 代表プロジェクトの rows (name + short functional label)。The full
 * project list with categories, statuses and long summaries lives on
 * /projects — the home page only names the everyday tools.
 */
export function HomeProjects({
  id = "home-projects-heading",
  heading,
  entries,
  allLabel,
  allHref,
}: {
  id?: string;
  heading: string;
  entries: readonly HomeProjectEntry[];
  allLabel?: string;
  allHref?: string;
}) {
  return (
    <HomeSection id={id} heading={heading}>
      <ul
        className={css({
          listStyle: "none",
          margin: 0,
          padding: 0,
          width: "100%",
        })}
      >
        {entries.map((entry) => (
          <li key={entry.href}>
            <Link href={entry.href} className={entryLink}>
              <span className={entryName}>{entry.name}</span>
              <span className={entryLabel}>{entry.listLabel}</span>
            </Link>
          </li>
        ))}
      </ul>
      {allLabel && allHref ? (
        <Link
          href={allHref}
          className={css({
            fontSize: "sm",
            color: "fg.muted",
            textDecoration: "underline",
            textDecorationColor: "border",
            width: "fit-content",
            _hover: { color: "accent" },
          })}
        >
          {allLabel}
        </Link>
      ) : null}
    </HomeSection>
  );
}
