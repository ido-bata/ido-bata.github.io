import type { Metadata } from "next";
import Link from "next/link";
import { css, cx } from "@/styled-system/css";
import { container, grid, section, stack } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { IDOBATA_TIME } from "@/content/activities";
import {
  IDOBATA_TIME_NAME_EN,
  IDOBATA_TIME_PARTICIPATION_EN,
  IDOBATA_TIME_SUMMARY_EN,
  PHASE_LABELS_EN,
} from "@/content/i18n/activities.en";
import { englishPageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: IDOBATA_TIME_NAME_EN,
  description: IDOBATA_TIME_SUMMARY_EN,
  alternates: englishPageAlternates("/activities/idobata-time"),
};

/**
 * English twin of the Japanese `/activities/idobata-time` page (Issue #23).
 *
 * Layout mirrors `src/app/(site)/activities/idobata-time/page.tsx`: the
 * session schedule (phases, times) is shared canonical data and only the
 * surrounding copy is translated (`src/content/i18n/activities.en.ts`).
 * The activity name is a proper noun on the server and stays verbatim —
 * the en FAQ already refers to it the same way. The bot link points at
 * the en twin of the bot's project page.
 */
export default function IdobataTimePageEn() {
  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb items={[{ href: "/en/", label: "Home" }, { label: IDOBATA_TIME_NAME_EN }]} />

      <section aria-labelledby="activity-heading" className={cx(section({ variant: "flow" }))}>
        <div className={cx(grid({ cols: 12, gap: 6 }))}>
          <div className={cx(stack({ gap: 4 }), css({ gridColumn: { base: "1", md: "span 7" } }))}>
            <p
              className={css({
                fontSize: "xs",
                fontWeight: "medium",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "fg.muted",
              })}
            >
              Daily work session
            </p>
            <h1
              id="activity-heading"
              className={css({
                fontSize: { base: "3xl", md: "4xl" },
                fontWeight: "bold",
                lineHeight: "tight",
                color: "fg.DEFAULT",
              })}
            >
              {IDOBATA_TIME_NAME_EN}
            </h1>
            <p
              className={css({
                fontSize: { base: "md", md: "lg" },
                lineHeight: "relaxed",
                color: "fg.muted",
                maxW: "44ch",
              })}
            >
              {IDOBATA_TIME_SUMMARY_EN}
            </p>
            <Button asChild variant="outline" size="lg">
              <Link href="/en/projects/server-bot">See how the bot runs it</Link>
            </Button>
          </div>
          <aside
            aria-label="Participation details"
            className={cx(
              stack({ gap: 4 }),
              css({
                gridColumn: { base: "1", md: "span 5" },
                bg: "bg.subtle",
                border: "1px solid",
                borderColor: "border.subtle",
                borderRadius: "lg",
                padding: { base: "5", md: "6" },
              }),
            )}
          >
            <p className={css({ fontWeight: "semibold", color: "fg.DEFAULT" })}>
              Every day {IDOBATA_TIME.time}
            </p>
            <div>
              <p className={css({ fontSize: "xs", color: "fg.muted", marginBottom: "1" })}>Venue</p>
              <p className={css({ color: "fg.DEFAULT", fontFamily: "mono" })}>
                {IDOBATA_TIME.channel}
              </p>
            </div>
            <p className={css({ fontSize: "sm", lineHeight: "relaxed", color: "fg.muted" })}>
              {IDOBATA_TIME_PARTICIPATION_EN}
            </p>
          </aside>
        </div>
      </section>

      <section
        aria-labelledby="schedule-heading"
        className={cx(section({ variant: "flow" }), stack({ gap: 5 }))}
      >
        <h2
          id="schedule-heading"
          className={css({ fontSize: "2xl", fontWeight: "bold", color: "fg.DEFAULT" })}
        >
          How the session runs
        </h2>
        <ol
          className={cx(
            // 5-up schedule on the same coordinate system the rest of
            // the site uses (`minmax(0, 1fr)` from the grid recipe, so
            // long phase labels cannot push the row wider than the
            // container) — same composition as the ja page.
            grid({ cols: 5, gap: 3 }),
            css({ listStyle: "none", padding: 0, margin: 0 }),
          )}
        >
          {IDOBATA_TIME.schedule.map((phase) => (
            <li
              key={`${phase.label}-${phase.time}`}
              className={cx(
                stack({ gap: 2 }),
                css({
                  padding: "4",
                  borderRadius: "md",
                  border: "1px solid",
                  borderColor: "border.subtle",
                  bg: phase.kind === "work" ? "bg.surface" : "bg.subtle",
                }),
              )}
            >
              <span className={css({ fontWeight: "semibold", color: "fg.DEFAULT" })}>
                {PHASE_LABELS_EN[phase.label]}
              </span>
              <span className={css({ fontSize: "sm", color: "fg.muted", fontFamily: "mono" })}>
                {phase.time}
              </span>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
