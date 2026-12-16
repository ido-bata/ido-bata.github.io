/**
 * English translations for the /about page content (Issue #23).
 *
 * Mirrors `src/content/community.ts` (`ADMINISTRATOR` +
 * `ABOUT_SECTIONS`) entry-for-entry. These are translations of the
 * existing Japanese copy — no facts, members or works are added.
 * The completeness test (`translations.test.ts`) fails if the two
 * arrays drift apart in length or keys.
 */

import type { AboutSection, ContributionLink } from "../community";
import { CONTRIBUTION_LINKS } from "../community";

/**
 * English mirror of `CONTRIBUTION_LINKS`, keyed by `ContributionLink.kind`.
 * The labels reuse the `labelEn` values already published in the canonical
 * data file; the descriptions are translations of the Japanese copy —
 * nothing invented.
 */
export const CONTRIBUTION_LINKS_EN: Readonly<
  Record<ContributionLink["kind"], { label: string; description: string }>
> = {
  repository: {
    label: "GitHub repository",
    description: "View the site's source code and change history.",
  },
  issues: {
    label: "Issues",
    description: "Check and propose bugs and improvements.",
  },
  guide: {
    label: "Contribution guide",
    description: "Read the steps before proposing a change.",
  },
};

/** Sanity check used by the unit tests (throws on any drift). */
export function assertContributionLinksComplete(): void {
  for (const link of CONTRIBUTION_LINKS) {
    if (!CONTRIBUTION_LINKS_EN[link.kind]) {
      throw new Error(`Missing English copy for contribution link: ${link.kind}`);
    }
  }
}

/**
 * English copy for the site-info / external-links / join sections of the
 * expanded /about page (redesign spec §6.5, issue #173). Translations of
 * the Japanese copy rendered inline on the ja page.
 */
export const ABOUT_PAGE_EN = {
  siteHeading: "This website",
  siteLead:
    "The official website of the ido-bata community. The source code is published on GitHub.",
  linksHeading: "External links",
  joinHeading: "Joining",
  joinLeadBefore: "New here? Start from ",
  joinLinkLabel: "Getting started",
  joinLeadAfter: ", which walks you through the joining steps.",
} as const;

export const ADMINISTRATOR_EN = {
  role: "Server administrator / ido-bata organizer",
  summary: "Runs the ido-bata community and designs the tools and activities that support it.",
} as const;

export const ABOUT_SECTIONS_EN: readonly AboutSection[] = [
  {
    kind: "Principle",
    title: "Practical value first",
    body: "Ask questions in your speciality, show works in progress, share materials you find useful. The server values conversations that connect you with the right person when it matters, so that making and development actually move forward.",
  },
  {
    kind: "Use",
    title: "Use it for your own work",
    body: "The server is split by purpose — topic channels, a sharing area, WIP, PDCA, focused work time and more. It is a server each member uses to start and keep going on what they want to make.",
  },
  {
    kind: "Contribute",
    title: "Improve this website",
    body: "Changes to the site are proposed through an Issue. Even for a small change, opening an Issue first aligns everyone on the background and the scope of the change.",
    links: [
      { href: "https://github.com/ido-bata/ido-bata.github.io/issues", label: "Issues" },
      {
        href: "https://github.com/ido-bata/ido-bata.github.io/blob/main/CONTRIBUTING.md",
        label: "Contribution guide",
      },
    ],
  },
];
