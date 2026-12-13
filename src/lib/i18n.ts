/**
 * i18n foundation (Issue #23).
 *
 * Japanese is the default and canonical locale: every existing route stays
 * at its bare path (`/about/`, `/blog/`, …) and is rendered in Japanese.
 * English lives under the `/en` subpath. All public content routes —
 * the common info pages (about / projects + detail / faq / events / blog
 * list / contact / channels / links / community rules) and the community
 * pages (welcome / activities / members / showcase / bot / news /
 * search) — have English twins under `/en`. Blog posts and event records
 * are Japanese-only as items (their per-item translation state is
 * declared in data — see `src/lib/translations.ts`) and are a recorded
 * backlog item (see docs/spec/site-expansion-0-6-0.md §B3 実装記録).
 *
 * The static export cannot run locale negotiation middleware, so there is
 * no automatic redirect: `/` is always Japanese, `/en/` is always English,
 * and the language switcher in the shared chrome is the manual route
 * between them.
 *
 * This module holds:
 *   - the *shared chrome* copy deck (header / footer / common buttons /
 *     a11y labels), and
 *   - the *locale route contract* used by the language switcher, the
 *     per-page hreflang alternates and the sitemap (see
 *     `LOCALE_ROUTE_CONTRACT` below).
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
 * Entry-page path for each locale. The language switcher falls back to
 * these entry pages when the *current page* has no equivalent in the
 * target locale.
 */
export const LOCALE_ENTRY_PATH: Record<Locale, string> = {
  ja: "/",
  en: "/en/",
};

/** Sitemap-visible URL of the English top page. */
export const EN_TOP_PATH = "/en/";

/** URL path prefix of the English tree. */
export const EN_PATH_PREFIX = "/en";

/**
 * ── Locale route contract ─────────────────────────────────────────────
 *
 * English routes are a strict mirror of the Japanese routes they cover:
 * the en twin of a Japanese page at `/x/` is `/en/x/`, and the en twin
 * of `/` is `/en/`. Project detail slugs are identical in both locales
 * (`/projects/<slug>/` ↔ `/en/projects/<slug>/`), so they are covered by
 * a prefix rule instead of being enumerated.
 *
 * The contract has three consumers and they must never disagree:
 *   1. `LanguageSwitcher` (maps the current page to the other locale)
 *   2. per-page `alternates` / hreflang (`localeAlternates()`)
 *   3. the sitemap (`src/lib/public-routes.ts`, which mirrors this list)
 *
 * A route may only be listed here when the en page actually exists under
 * `src/app/(en)/en/` and exports to `out/` — a listed-but-missing route
 * would ship a dead hreflang target.
 */
export const EN_COVERED_JA_PATHS: readonly string[] = [
  "/",
  "/about/",
  "/welcome/",
  "/activities/idobata-time/",
  "/members/",
  "/showcase/",
  "/bot/",
  "/news/",
  "/projects/",
  "/faq/",
  "/events/",
  "/blog/",
  "/contact/",
  "/channels/",
  "/links/",
  "/community/rules/",
  "/search/",
];

/** Normalize a route path to trailing-slash form ("/" stays "/"). */
function withTrailingSlash(path: string): string {
  return path.endsWith("/") ? path : `${path}/`;
}

/**
 * Whether the Japanese page at `jaPath` has an English twin under `/en`.
 * Accepts paths with or without a trailing slash.
 */
export function hasEnglishPage(jaPath: string): boolean {
  const normalized = withTrailingSlash(jaPath);
  if (EN_COVERED_JA_PATHS.includes(normalized)) return true;
  // Project detail slugs are shared between locales — the en detail
  // routes are generated for the same PROJECTS list (see
  // `src/app/(en)/en/projects/[slug]/page.tsx`).
  return /^\/projects\/[a-z0-9-]+\/$/.test(normalized);
}

/**
 * English twin of a Japanese route path.
 *
 * Returns the English top page (`/en/`) when the route has no en twin —
 * the switcher never points at a 404, it degrades to the locale entry
 * page (see the LanguageSwitcher header comment).
 */
export function toEnglishPath(jaPath: string): string {
  if (jaPath.startsWith(`${EN_PATH_PREFIX}/`) || jaPath === EN_PATH_PREFIX) {
    return withTrailingSlash(jaPath);
  }
  const normalized = withTrailingSlash(jaPath);
  if (!hasEnglishPage(normalized)) return EN_TOP_PATH;
  return normalized === "/" ? EN_TOP_PATH : `${EN_PATH_PREFIX}${normalized}`;
}

/**
 * Japanese twin of an English route path (`/en/x/` → `/x/`).
 *
 * Every en route is, by the contract above, a mirror of a ja route, so
 * the mapping always succeeds; anything outside the en prefix is
 * returned unchanged.
 */
export function toJapanesePath(path: string): string {
  if (path === EN_PATH_PREFIX) return "/";
  if (!path.startsWith(`${EN_PATH_PREFIX}/`)) return withTrailingSlash(path);
  return withTrailingSlash(path.slice(EN_PATH_PREFIX.length));
}

/**
 * hreflang alternates for a Japanese page: the en twin plus `x-default`
 * pointing at the canonical (Japanese) URL, or `undefined` when the
 * page is Japanese-only (no languages block is emitted for those — a
 * self-referencing hreflang on a ja-only page is noise).
 */
export function localeAlternates(jaPath: string): Record<string, string> | undefined {
  if (!hasEnglishPage(jaPath)) return undefined;
  return {
    ja: withTrailingSlash(jaPath),
    en: toEnglishPath(jaPath),
    "x-default": withTrailingSlash(jaPath),
  };
}

/**
 * `alternates` metadata for an English page: canonical en URL + hreflang
 * set pointing back at the Japanese twin (which stays the x-default).
 */
export function englishPageAlternates(jaPath: string): {
  canonical: string;
  languages: Record<string, string>;
} {
  return {
    canonical: toEnglishPath(jaPath),
    languages: {
      ja: withTrailingSlash(jaPath),
      en: toEnglishPath(jaPath),
      "x-default": withTrailingSlash(jaPath),
    },
  };
}

/**
 * `alternates` metadata for a Japanese page: canonical bare-path URL,
 * plus the hreflang set when the page has an en twin. Japanese-only
 * pages get a self-referencing canonical and no `languages` block.
 */
export function japanesePageAlternates(jaPath: string): {
  canonical: string;
  languages?: Record<string, string>;
} {
  return {
    canonical: withTrailingSlash(jaPath),
    languages: localeAlternates(jaPath),
  };
}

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
  /**
   * Language switcher copy (Issue #23). The visible label is the
   * *target* locale's short code ("EN" / 日本語); these strings name
   * the action in the *current* locale.
   */
  switcher: {
    /** `aria-label` when the current page has a twin in the other locale. */
    switchPage: string;
    /** `aria-label` fallback when only the other locale's entry page exists. */
    switchEntry: string;
    /** `title` tooltip text. */
    title: string;
  };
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
    switcher: {
      switchPage: "このページを英語で表示する",
      switchEntry: "英語版トップページへ切り替える",
      title: "English",
    },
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
    switcher: {
      switchPage: "View this page in Japanese",
      switchEntry: "Switch to the Japanese top page",
      title: "日本語",
    },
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
