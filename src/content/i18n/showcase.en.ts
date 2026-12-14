/**
 * English translations for the /showcase page (Issue #23).
 *
 * Mirrors the page copy and `SHOWCASE_SUBMISSION_GUIDE` in
 * `src/content/showcase.ts`. The submission contract is translated
 * as-is: `SHOWCASE_ENTRIES` ships empty and lists only works whose
 * author has permitted the listing — no work is ever invented for
 * either locale.
 */

import { SHOWCASE_ENTRIES, SHOWCASE_SUBMISSION_GUIDE } from "../showcase";

/** Page copy for the en twin of /showcase. */
export const SHOWCASE_PAGE_EN = {
  title: "Showcase",
  description:
    "A showcase of extensions, scripts and works made by members of the ido-bata community. Only works the author has permitted are listed.",
  breadcrumb: "Showcase",
  lede: "Introducing extensions, scripts and other works made by members of the community. Only works the author has permitted are listed.",
  pageInfo: {
    heading: "Page information",
    listedCount: "Listed works",
    policy: "Publishing policy",
    policyValue: "Permitted works only",
  },
  emptyStateAriaLabel: "About the showcase",
  cta: "Submissions and consultations about works are handled on the Discord server.",
} as const;

/** English translation of `SHOWCASE_SUBMISSION_GUIDE` (same shape, same meaning). */
export const SHOWCASE_SUBMISSION_GUIDE_EN = {
  emptyStateLead:
    "No works with the author's permission have been collected yet. Works made in the community are added over time, only once the author has permitted the listing.",
  emptyStateBody: [
    'If you would like to share something you made (After Effects extensions, scripts, video works, web services, and so on), apply through the "Work listing request" Issue form on GitHub, or let the administrators know on Discord.',
    "Listing a work requires the author's own permission. Works without permission, or third-party works, are never introduced without consent.",
  ],
  submissionFields: [
    "Work title",
    "Author name",
    "Work URL (omit if not public)",
    "Tech stack",
    "Summary",
    "Tags (optional)",
  ],
} as const;

/** Completeness check: the guide mirror must match the ja shape. */
export function assertShowcaseTranslationsComplete(): void {
  if (
    SHOWCASE_SUBMISSION_GUIDE_EN.emptyStateBody.length !==
    SHOWCASE_SUBMISSION_GUIDE.emptyStateBody.length
  ) {
    throw new Error(
      "SHOWCASE_SUBMISSION_GUIDE_EN.emptyStateBody does not mirror the ja paragraphs.",
    );
  }
  if (
    SHOWCASE_SUBMISSION_GUIDE_EN.submissionFields.length !==
    SHOWCASE_SUBMISSION_GUIDE.submissionFields.length
  ) {
    throw new Error("SHOWCASE_SUBMISSION_GUIDE_EN.submissionFields does not mirror the ja fields.");
  }
  // The showcase lists only permitted works and currently ships empty —
  // this fails if someone seeds a fabricated entry.
  if (SHOWCASE_ENTRIES.length !== 0) {
    throw new Error("SHOWCASE_ENTRIES needs the author's permission before an entry is appended.");
  }
}
