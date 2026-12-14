import Link from "next/link";
import { css, cx } from "@/styled-system/css";
import { cluster } from "@/styles/recipes";
import { HomeSection } from "@/components/home/HomeSection";

export type HomeActivityChip = {
  label: string;
  href: string;
  /** Distinct accessible name when the visible label alone is ambiguous. */
  ariaLabel?: string;
};

export type HomeActivitiesProps = {
  id: string;
  heading: string;
  /** The recurring activity line (name + schedule), linked. */
  activity: HomeActivityChip;
  /** Channel category names, rendered as chips (spec §5.4: names only). */
  chips: readonly HomeActivityChip[];
  /** Accessible label for the chip cluster. */
  chipsLabel: string;
};

const chip = css({
  fontSize: "sm",
  color: "fg.DEFAULT",
  border: "1px solid",
  borderColor: "border.hairline",
  borderRadius: "full",
  paddingX: "3",
  paddingY: "1",
  textDecoration: "none",
  whiteSpace: "nowrap",
  transition: "color 150ms ease",
  _hover: { color: "accent.default", borderColor: "border.strong" },
  _focusVisible: { outline: "2px solid", outlineColor: "accent.default", outlineOffset: "2px" },
});

const activityLink = css({
  fontSize: "lg",
  fontWeight: "semibold",
  color: "fg.DEFAULT",
  textDecoration: "none",
  _hover: { color: "accent.default" },
  _focusVisible: { outline: "2px solid", outlineColor: "accent.default", outlineOffset: "2px" },
});

/**
 * 活動 section (spec §5.4, T4): the one recurring activity line plus
 * the channel category names as chips. Per-category explanations stay
 * on /channels — the home page only names the places.
 */
export function HomeActivities({ id, heading, activity, chips }: HomeActivitiesProps) {
  return (
    <HomeSection id={id} heading={heading}>
      <div className={cx(cluster({ gap: 3 }))}>
        <Link href={activity.href} className={activityLink}>
          {activity.label}
        </Link>
        {chips.map((c) => (
          <Link
            key={`${c.href}-${c.label}`}
            href={c.href}
            className={chip}
            aria-label={c.ariaLabel}
          >
            {c.label}
          </Link>
        ))}
      </div>
    </HomeSection>
  );
}
