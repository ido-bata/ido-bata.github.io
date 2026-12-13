/**
 * English translations for the /about page content (Issue #23).
 *
 * Mirrors `src/content/community.ts` (`ADMINISTRATOR` +
 * `ABOUT_SECTIONS`) entry-for-entry. These are translations of the
 * existing Japanese copy — no facts, members or works are added.
 * The completeness test (`translations.test.ts`) fails if the two
 * arrays drift apart in length or keys.
 */

import type { AboutSection } from "../community";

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
