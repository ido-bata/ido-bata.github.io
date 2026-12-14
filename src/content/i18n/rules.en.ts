/**
 * English translations for the /community/rules page (Issue #23).
 *
 * Same shape as `RulesContent` in `src/content/rules.ts`, section for
 * section. Channel names stay verbatim (they are on-server Discord
 * names); the copy around them is translated.
 */

import type { RulesContent } from "../rules";

export const RULES_EN: RulesContent = {
  lastUpdated: "2026-09-16",

  philosophy: {
    id: "philosophy",
    title: "Principles",
    body: "This is a place for actually moving making and development forward. Respect each other's time and output, keep conversations connected to the work, and leave what you learn in a form others can find later.",
  },

  recommended: {
    id: "recommended",
    title: "Recommended behaviour",
    bullets: [
      "Aim feedback at the statement, the work or the behaviour — not at the person",
      "Make context, assumptions and reproduction steps explicit",
      "Mark the areas where you are still learning and ask for review or help",
      "Leave know-how in a searchable form (articles, ADRs, Issues) so it outlives the conversation",
      "Define terms when they are not obvious — members span languages, cultures and experience levels",
    ],
  },

  prohibited: {
    id: "prohibited",
    title: "Prohibited behaviour",
    body: "The list below summarises the main prohibitions; the full policy is the code of conduct.",
    links: [
      {
        label: "Code of conduct",
        href: "https://github.com/ido-bata/ido-bata.github.io/blob/main/docs/code-of-conduct.md",
      },
    ],
    bullets: [
      "Personal attacks, discrimination, harassment or threats",
      "Posting confidential information, PII or credentials (tokens, API keys, passwords)",
      "Spam, flooding or scam / phishing links",
      "Reposting other people's statements or work without permission (allowed when the source and the licence are clearly stated)",
      "Organised proselytising for political or religious positions",
      "Publicly attacking a moderation decision instead of raising it constructively",
    ],
  },

  channels: {
    intro:
      "Each channel has its own purpose. Check the description before posting and use the channel that matches your topic.",
    items: [
      {
        name: "wip",
        purpose: "A place to share works in progress.",
        rules: [
          "You can post unfinished states",
          "If you want a specific kind of reaction, say so in the message body",
        ],
      },
      {
        name: "転送-補足",
        purpose: "A forum for collecting supplements and feedback on work being reviewed.",
        rules: [
          "State the target and what you are struggling with concretely",
          "Discuss the work or the implementation, not the person",
        ],
      },
      {
        name: "宣伝・拡散希望",
        purpose: "A place to announce work you have published.",
        rules: [
          "Include a description that explains what it is",
          "Avoid posting the same announcement repeatedly",
        ],
      },
    ],
  },

  enforcement: {
    id: "enforcement",
    title: "Enforcement",
    body: "Moderators review reports and may delete posts, issue warnings, suspend or remove members as needed. How to report a violation is described in the code of conduct.",
    links: [
      {
        label: "Code of conduct (how to report)",
        href: "https://github.com/ido-bata/ido-bata.github.io/blob/main/docs/code-of-conduct.md",
      },
    ],
  },

  meta: {
    id: "meta",
    title: "Revisions and contact",
    body: "These rules are updated as the community's operations evolve. Violations are reported through the channels listed in the code of conduct.",
    links: [
      {
        label: "Code of conduct",
        href: "https://github.com/ido-bata/ido-bata.github.io/blob/main/docs/code-of-conduct.md",
      },
    ],
  },
};
