/**
 * English translations for the /faq page (Issue #23).
 *
 * Mirrors `FAQ_ITEMS` in `src/content/faq.ts` entry-for-entry (same
 * `id`s, same order, one translated paragraph per Japanese paragraph).
 * The completeness test (`translations.test.ts`) fails if the two
 * arrays drift apart. Answers are faithful translations of the
 * Japanese copy — no new claims. Like the Japanese file, the Idobata
 * Time name/time are pulled from `IDOBATA_TIME` so a schedule change
 * only has to land in one place.
 */

import { IDOBATA_TIME } from "../activities";

export type FaqItemEn = {
  readonly id: string;
  readonly question: string;
  readonly answer: readonly string[];
};

export const FAQ_ITEMS_EN: readonly FaqItemEn[] = [
  {
    id: "who-can-join",
    question: "Who can join?",
    answer: [
      "Creators and engineers at the core — anyone who wants to move their making or development forward can join.",
      "After joining, use the channels that match your interests whenever you need them.",
    ],
  },
  {
    id: "what-to-post",
    question: "What can I post?",
    answer: [
      "Works in progress, technical questions, know-how, announcements, casual chat — post them in the channel that matches the topic.",
      "It is also used for mid-progress questions and sharing, not only for finished results.",
    ],
  },
  {
    id: "voice-required",
    question: "Do I have to speak in voice channels?",
    answer: [
      `No. There are channels for quiet work, and you can join ${IDOBATA_TIME.name} without speaking or reacting either.`,
    ],
  },
  {
    id: "idobata-time",
    question: `What is ${IDOBATA_TIME.name}?`,
    answer: [
      `A daily focus block (until ${IDOBATA_TIME.time}) for concentrating on something other than your job.`,
      "A bot announces the switches between work and break sessions.",
    ],
  },
];
