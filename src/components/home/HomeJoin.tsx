import Link from "next/link";
import { css } from "@/styled-system/css";
import { HomeSection } from "@/components/home/HomeSection";

export type HomeJoinLink = {
  label: string;
  /** Optional one-line description under the label. */
  description?: string;
  href: string;
};

export type HomeJoinProps = {
  id: string;
  heading: string;
  links: readonly HomeJoinLink[];
};

const linkRow = css({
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

const link = css({
  display: "inline-flex",
  alignItems: "baseline",
  gap: "2",
  color: "fg.DEFAULT",
  textDecoration: "none",
  _hover: { color: "accent.default" },
  _focusVisible: { outline: "2px solid", outlineColor: "accent.default", outlineOffset: "2px" },
});

const label = css({
  fontSize: "md",
  fontWeight: "semibold",
});

/**
 * 参加 section (spec §5.5, T1/T2): the newcomer guide link plus the rules
 * link — one row each, no procedural repetition. The full steps live on
 * /welcome and the long-form text on /community/rules.
 */
export function HomeJoin({ id, heading, links }: HomeJoinProps) {
  return (
    <HomeSection id={id} heading={heading}>
      <ul className={css({ width: "100%", listStyle: "none", margin: 0, padding: 0 })}>
        {links.map((l) => (
          <li key={l.href} className={linkRow}>
            <Link href={l.href} className={link}>
              <span className={label}>{l.label}</span>
              <span aria-hidden="true" className={css({ color: "fg.subtle", fontSize: "sm" })}>
                →
              </span>
            </Link>
            {l.description ? (
              <span className={css({ fontSize: "sm", color: "fg.muted", lineHeight: "relaxed" })}>
                {l.description}
              </span>
            ) : null}
          </li>
        ))}
      </ul>
    </HomeSection>
  );
}
