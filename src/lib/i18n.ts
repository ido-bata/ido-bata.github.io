/**
 * i18n foundation (Issue #23).
 *
 * Japanese is the default and canonical locale: every existing route stays
 * at its bare path (`/about/`, `/blog/`, …) and is rendered in Japanese.
 * English lives under the `/en` subpath; in this iteration only the
 * English top page exists — the rest of the English tree is a recorded
 * backlog item (see docs/spec/site-expansion-0-6-0.md §B3 実装記録).
 *
 * The static export cannot run locale negotiation middleware, so there is
 * no automatic redirect: `/` is always Japanese, `/en/` is always English,
 * and the language switcher in the shared chrome is the manual route
 * between them.
 *
 * This module holds the *shared chrome* copy deck (header / footer /
 * common buttons / a11y labels). Content-page copy stays in each content
 * module until those pages are translated.
 */

import type { ThemePreference } from "@/lib/theme.types";

export const LOCALES = ["ja", "en"] as const;

export type Locale = (typeof LOCALES)[number];

/** Japanese is the canonical locale — bare paths belong to it. */
export const DEFAULT_LOCALE: Locale = "ja";

/** BCP 47 value rendered on `<html lang>` for each locale. */
export const HTML_LANG: Record<Locale, string> = {
  ja: "ja",
  en: "en",
};

/** `og:locale` value for each locale. */
export const OG_LOCALE: Record<Locale, string> = {
  ja: "ja_JP",
  en: "en_US",
};

/** UI-visible locale name, used by the language switcher. */
export const LOCALE_LABEL: Record<Locale, string> = {
  ja: "日本語",
  en: "English",
};

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

/**
 * Entry-page path for each locale — the only page that exists in both
 * locales in this iteration. The language switcher routes between these
 * two URLs; per-page `en` equivalents do not exist yet.
 */
export const LOCALE_ENTRY_PATH: Record<Locale, string> = {
  ja: "/",
  en: "/en/",
};

/** Sitemap-visible URL of the English top page. */
export const EN_TOP_PATH = "/en/";

/**
 * Shared chrome copy. `ja` mirrors the strings currently inlined in
 * Header / Footer / ThemeToggle / the root layout so the Japanese site
 * renders byte-identical chrome; `en` is the translation of that copy.
 */
export interface ChromeCopy {
  /** Skip link (Issue #34). */
  skipLink: string;
  /** `<nav aria-label>` for the header's primary link row. */
  primaryNavLabel: string;
  /** Accessible name of the header brand link. */
  homeLinkLabel: string;
  /** Discord CTA in the header / hero contexts. */
  discordCta: string;
  /** Discord CTA in the footer brand column (no space, ja convention). */
  discordCtaFooter: string;
  /** Default label of the shared Discord button. */
  discordCtaDefault: string;
  /** Theme labels, keyed by preference (ThemeToggle chip + aria). */
  themeLabels: Record<ThemePreference, string>;
  /** `aria-label` template: (current preference, resolved theme). */
  themeAriaTemplate: (preference: string, resolved: string) => string;
  /** `title` template: (next preference). */
  themeTitleTemplate: (next: string) => string;
  footer: {
    /** Brand paragraph under the logo. */
    tagline: string;
    /** Small mono line beside the wordmark. */
    brandSub: string;
    /** 理念 heading (Issue #62). */
    philosophyHeading: string;
    philosophy: readonly { term: string; description: string }[];
    /** `<nav aria-label>` for the Explore column. */
    siteNavLabel: string;
    /** `<nav aria-label>` for the Contribute column. */
    contributeNavLabel: string;
    /** Administrator profile photo alt. */
    adminPhotoAlt: (name: string) => string;
  };
}

export const CHROME_COPY: Record<Locale, ChromeCopy> = {
  ja: {
    skipLink: "本文へスキップ",
    primaryNavLabel: "主なページ",
    homeLinkLabel: "ido-bata トップへ戻る",
    discordCta: "Discord に参加",
    discordCtaFooter: "Discordに参加",
    discordCtaDefault: "Discord サーバーに参加",
    themeLabels: { light: "ライト", dark: "ダーク", system: "システム" },
    themeAriaTemplate: (preference, resolved) => `テーマ: ${preference} (${resolved})`,
    themeTitleTemplate: (next) => `テーマを切り替える (次: ${next})`,
    footer: {
      tagline: "つくる途中を持ち寄り、制作や開発を前へ進めるDiscordサーバー。",
      brandSub: "Discord community · 井戸端色の実験場",
      philosophyHeading: "理念",
      philosophy: [
        {
          term: "実利",
          description: "必要なときに必要な相手と対話し、制作や開発を前へ進める。",
        },
        {
          term: "情報共有主体",
          description: "情報はサーバーではなく、参加者それぞれが持ち寄り、共有する。",
        },
        {
          term: "自由参加・自由脱退",
          description: "参加も脱退も、それぞれのタイミングで自由に。",
        },
      ],
      siteNavLabel: "サイト案内",
      contributeNavLabel: "サイトへの参加",
      adminPhotoAlt: (name) => `${name}のプロフィール写真`,
    },
  },
  en: {
    skipLink: "Skip to main content",
    primaryNavLabel: "Primary pages",
    homeLinkLabel: "Back to the ido-bata home page",
    discordCta: "Join Discord",
    discordCtaFooter: "Join Discord",
    discordCtaDefault: "Join the Discord server",
    themeLabels: { light: "Light", dark: "Dark", system: "System" },
    themeAriaTemplate: (preference, resolved) => `Theme: ${preference} (${resolved})`,
    themeTitleTemplate: (next) => `Switch theme (next: ${next})`,
    footer: {
      tagline:
        "A Discord server where people bring works-in-progress to move making and development forward.",
      brandSub: "Discord community · an experiment ground in idobata colours",
      philosophyHeading: "Principles",
      philosophy: [
        {
          term: "Practical value",
          description:
            "Talk to the right person when it matters, and move making and development forward.",
        },
        {
          term: "Information shared by members",
          description:
            "Information does not belong to the server — each participant brings it and shares it.",
        },
        {
          term: "Free to join, free to leave",
          description: "Join or leave whenever the timing is right for you.",
        },
      ],
      siteNavLabel: "Site navigation",
      contributeNavLabel: "Ways to contribute",
      adminPhotoAlt: (name) => `Profile photo of ${name}`,
    },
  },
};

/** Chrome copy for a locale (type-safe accessor). */
export function getChromeCopy(locale: Locale): ChromeCopy {
  return CHROME_COPY[locale];
}
