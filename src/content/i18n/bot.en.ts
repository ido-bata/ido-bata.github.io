/**
 * English translations for the /bot page (Issue #23).
 *
 * Mirrors `BOTS` in `src/content/bots.ts` entry-for-entry, keyed by the
 * bot name. The same honesty boundary as the Japanese data applies:
 * only features verified against the bot's repository are described,
 * and no invite URL is invented (the page links to the repository).
 */

import { BOTS, type BotGuide } from "../bots";

/** Page copy for the en twin of /bot. */
export const BOT_PAGE_EN = {
  title: "Bot",
  description: "The bots active on the ido-bata Discord server, and how to use them.",
  breadcrumb: "Bot",
  lede: "Introducing the bots active on the ido-bata Discord server. The information here is based on each bot's repository.",
  pageInfo: {
    heading: "Page information",
    listedCount: "Listed bots",
    source: "Source",
    sourceValue: "Each bot's repository",
  },
  listAriaLabel: "Bot list",
  featuresHeading: "What it can do",
  recommendedUseHeading: "Good fits",
  repositoryLink: "View the GitHub repository",
} as const;

/** English copy of one bot, keyed by the bot name (a shared proper noun). */
export interface BotCopyEn {
  description: string;
  features: readonly string[];
  recommendedUse: string;
}

export const BOT_COPY_EN: Readonly<Record<string, BotCopyEn>> = {
  "ido-bata-server-bot": {
    description:
      'A bot that supports the day-to-day operation of the ido-bata Discord server. It acts as the timekeeper of the daily work session "いど端 底力 タイム" (the idobata focus time).',
    features: [
      "Starts the focus time every day at 21:00 (JST) and announces the switches between work and break sessions with audio and text",
      "Handles participants' audio in the voice channel and plays a cue one minute before each phase ends",
      "Reaction roles: grant and remove roles from emoji reactions on a message",
      "Consent registry: manages the data-use consent message and records the consented scope through reactions",
    ],
    recommendedUse:
      "Joining the focus time every day. The bot announces the start of work, breaks and restarts automatically, so you can keep concentrating on your work.",
  },
};

/** Completeness check: every bot in BOTS must have an English copy. */
export function assertBotTranslationsComplete(): void {
  for (const bot of BOTS as readonly BotGuide[]) {
    const copy = BOT_COPY_EN[bot.name];
    if (!copy) {
      throw new Error(`BOT_COPY_EN is missing the bot "${bot.name}".`);
    }
    if (copy.features.length !== bot.features.length) {
      throw new Error(`BOT_COPY_EN["${bot.name}"].features does not mirror the ja bullets.`);
    }
  }
}
