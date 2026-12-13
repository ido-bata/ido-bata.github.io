/**
 * English translations for the /links page (Issue #23).
 *
 * Mirrors `EXTERNAL_LINKS` in `src/content/links.ts` entry-for-entry,
 * keyed by the link URL (stable — the canonical data file only lists
 * verified URLs). The completeness test (`translations.test.ts`)
 * fails if the two lists drift apart.
 */

import { EXTERNAL_LINKS } from "../links";

export const EXTERNAL_LINKS_EN: Readonly<Record<string, { name: string; description: string }>> = {
  "https://github.com/ido-bata": {
    name: "GitHub (ido-bata server)",
    description: "Source code and documentation for the community's projects.",
  },
  "https://x.com/361do_sleep": {
    name: "X (@361do_sleep)",
    description:
      "Account of the operator, samuido. Server-related announcements are posted here as well.",
  },
  "https://ty-plus-web.rebuild-up-up.workers.dev/": {
    name: "ty-plus official site",
    description:
      "Introduction site for the After Effects extension ty-plus. Usage and release information.",
  },
};

/** Sanity check used by the unit tests (throws on any drift). */
export function assertLinkTranslationsComplete(): void {
  for (const link of EXTERNAL_LINKS) {
    if (!EXTERNAL_LINKS_EN[link.url]) {
      throw new Error(`Missing English copy for external link: ${link.url}`);
    }
  }
}
