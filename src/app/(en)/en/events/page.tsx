import type { Metadata } from "next";
import { css, cx } from "@/styled-system/css";
import { container, section, stack } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { EventCard } from "@/components/EventCard";
import { getEventsSortedByDateDesc } from "@/content/events";
import { formatEnglishDate } from "@/lib/date";
import { englishPageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Events",
  description:
    "A log of study sessions and LT meetups held by ido-bata, with links to slides and recordings.",
  alternates: englishPageAlternates("/events"),
};

/**
 * English twin of the Japanese `/events` page (Issue #23).
 *
 * Reuses the shared `EventCard` (with a localized date renderer); the
 * event log itself (`EVENTS` in `src/content/events.ts`) is empty — no
 * real event has been held yet — so this page renders the honest empty
 * state, same as the Japanese page. Event titles / summaries are authored
 * per record; when the first event lands, its record is written in the
 * language(s) it was held in.
 */
export default function EventsPageEn() {
  const events = getEventsSortedByDateDesc();

  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb items={[{ href: "/en/", label: "Home" }, { label: "Events" }]} />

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
            Events and study-session log
          </h1>
          <p
            className={css({
              fontSize: "md",
              color: "fg.muted",
              lineHeight: "relaxed",
              maxW: "48ch",
            })}
          >
            A log of the study sessions and LT meetups the community has held, published together
            with links to slides and recordings.
          </p>
        </div>
      </section>

      <section className={cx(section({ variant: "flow" }))} aria-label="Event list">
        {events.length === 0 ? (
          <div className={cx(stack({ gap: 3 }))}>
            <p
              className={css({
                fontSize: "md",
                color: "fg.muted",
                lineHeight: "relaxed",
              })}
            >
              No event records have been published yet.
            </p>
            <p
              className={css({
                fontSize: "sm",
                color: "fg.subtle",
                lineHeight: "relaxed",
              })}
            >
              Records of study sessions and LT meetups (title / date / summary / topic tags / slide
              and recording URLs) are added to{" "}
              <a
                href="https://github.com/ido-bata/ido-bata.github.io/blob/main/src/content/events.ts"
                className={css({
                  color: "accent.DEFAULT",
                  textDecoration: "underline",
                  textUnderlineOffset: "2px",
                })}
              >
                src/content/events.ts
              </a>{" "}
              following its data contract, and then appear in this list. Events that never happened
              are never listed. Each record is published in the language the event was held in
              (currently Japanese); a record declares its own English-translation state through the
              optional <code>translations</code> field of that contract.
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
                <EventCard
                  event={event}
                  formatDate={formatEnglishDate}
                  jaOnlyBadgeLabel="Japanese only"
                  englishBadgeLabel="Read in English"
                />
              </li>
            ))}
          </ol>
        )}
      </section>
    </main>
  );
}
