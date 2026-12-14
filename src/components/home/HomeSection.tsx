import { css, cx } from "@/styled-system/css";
import { section } from "@/styles/recipes";

export type HomeSectionProps = {
  /** Element id of the `h2`, referenced by the section's `aria-labelledby`. */
  id: string;
  heading: string;
  /** Whether the section is separated from the one above by a hairline. */
  withDivider?: boolean;
  children: React.ReactNode;
};

const heading = css({
  fontSize: "2xl",
  fontWeight: "bold",
  color: "fg.DEFAULT",
});

/**
 * Shared shell for the home content sections (spec §5 items 2–5).
 *
 * Deliberately plain: eyebrow rails and boxed card stacks are removed
 * (spec §7) — hierarchy comes from the `section({ variant: "flow" })`
 * rhythm and a hairline divider, and each section varies its inner
 * form (list rows / grid / chips) instead of repeating one card shape.
 */
export function HomeSection({
  id,
  heading: headingText,
  withDivider = true,
  children,
}: HomeSectionProps) {
  return (
    <section
      aria-labelledby={id}
      className={cx(
        section({ variant: "flow" }),
        withDivider ? css({ borderTop: "1px solid", borderColor: "border.hairline" }) : undefined,
      )}
    >
      <h2 id={id} className={heading}>
        {headingText}
      </h2>
      {children}
    </section>
  );
}
