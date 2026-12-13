/**
 * English translations for the /welcome page (Issue #23).
 *
 * Mirrors `src/content/welcome.ts` entry-for-entry: the START_GUIDE
 * bodies and the RELATED_LINKS labels / hints. Category names are
 * canonical `ChannelCategory` values — they are translated through
 * `CHANNEL_CATEGORY_LABELS_EN` (the same labels the /en/channels page
 * uses), never re-translated here. Link hrefs stay canonical in
 * `welcome.ts`; the en page maps them to their `/en` twins.
 */

import { CHANNEL_CATEGORY_LABELS_EN } from "./channels.en";
import type { ChannelCategory } from "../channels";
import { RELATED_LINKS, START_GUIDE } from "../welcome";

/**
 * English body of each START_GUIDE entry, keyed by the category value.
 * Partial over the full `ChannelCategory` union — the guide only uses a
 * subset of the categories, and the completeness check below (plus the
 * test suite) fails if a used category has no translation.
 */
export const START_GUIDE_BODIES_EN: Readonly<Partial<Record<ChannelCategory, string>>> = {
  話題: "A place for questions and conversation in your speciality. Cross-field topics have dedicated channels too.",
  共有: "Used to share assets, tools and reference material, and to announce or look for published works.",
  雑: "For casual chat, works in progress, and thoughts that have not come together yet.",
  PDCA: "Declare what you will do, then record progress, reviews and the next improvement.",
};

/** English label / hint of each RELATED_LINKS entry, keyed by href. */
export const RELATED_LINKS_EN: Readonly<Record<string, { label: string; hint: string }>> = {
  "/channels": { label: "Channel list", hint: "Channels by category" },
  "/community/rules": {
    label: "Server rules",
    hint: "Recommendations, prohibitions, how the server is run",
  },
  "/about": { label: "About", hint: "How the server thinks" },
  "/faq": { label: "FAQ", hint: "Frequently asked questions" },
};

/** Completeness check: the en mirror must cover every ja entry, in order. */
export function assertWelcomeTranslationsComplete(): void {
  if (START_GUIDE.length !== Object.keys(START_GUIDE_BODIES_EN).length) {
    throw new Error("START_GUIDE_EN does not cover every START_GUIDE category.");
  }
  for (const entry of START_GUIDE) {
    if (!START_GUIDE_BODIES_EN[entry.category]) {
      throw new Error(`START_GUIDE_EN is missing a body for category "${entry.category}".`);
    }
    if (!CHANNEL_CATEGORY_LABELS_EN[entry.category]) {
      throw new Error(`CHANNEL_CATEGORY_LABELS_EN is missing "${entry.category}".`);
    }
  }
  if (RELATED_LINKS.length !== Object.keys(RELATED_LINKS_EN).length) {
    throw new Error("RELATED_LINKS_EN does not cover every RELATED_LINKS href.");
  }
  for (const link of RELATED_LINKS) {
    if (!RELATED_LINKS_EN[link.href]) {
      throw new Error(`RELATED_LINKS_EN is missing the href "${link.href}".`);
    }
  }
}
