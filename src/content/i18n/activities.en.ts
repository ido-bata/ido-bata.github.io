/**
 * English translations for the /activities/idobata-time page (Issue #23).
 *
 * Mirrors `IDOBATA_TIME` in `src/content/activities.ts`. The activity
 * name is a proper noun on the server ("いど端 底力 タイム") — the en
 * FAQ already refers to it verbatim, so the name and the Discord
 * channel name stay untranslated; the summary / participation prose and
 * the schedule phase labels are translated below.
 */

import { IDOBATA_TIME, type ActivityPhase } from "../activities";

/** Activity name — a proper noun on the server, kept verbatim. */
export const IDOBATA_TIME_NAME_EN = IDOBATA_TIME.name;

/** Translated summary paragraph (canonical text: `IDOBATA_TIME.summary`). */
export const IDOBATA_TIME_SUMMARY_EN =
  "A daily work session that opens at a fixed time every day, for focusing on something other than work.";

/** Translated participation paragraph (canonical text: `IDOBATA_TIME.participation`). */
export const IDOBATA_TIME_PARTICIPATION_EN =
  "No messages or reactions are required. On the days you need it, you can join simply as your own working time.";

/** English translation of each schedule phase label, keyed by the ja label. */
export const PHASE_LABELS_EN: Readonly<Record<ActivityPhase["label"], string>> = {
  "作業 1": "Work 1",
  "作業 2": "Work 2",
  "作業 3": "Work 3",
  休憩: "Break",
};

/** Completeness check: every schedule label must have an English translation. */
export function assertActivityTranslationsComplete(): void {
  for (const phase of IDOBATA_TIME.schedule) {
    if (!PHASE_LABELS_EN[phase.label]) {
      throw new Error(`PHASE_LABELS_EN is missing the phase label "${phase.label}".`);
    }
  }
}
