import { describe, expect, it } from "vitest";
import { SITE_LINKS } from "@/content/nav";
import {
  CHROME_COPY,
  DEFAULT_LOCALE,
  HTML_LANG,
  LOCALES,
  LOCALE_ENTRY_PATH,
  OG_LOCALE,
  englishPageAlternates,
  hasEnglishPage,
  isLocale,
  japanesePageAlternates,
  localeAlternates,
  toEnglishPath,
  toJapanesePath,
  type ChromeCopy,
} from "./i18n";
import { navLabel } from "@/content/nav";

/** Flatten an object into "a.b.c" key paths (arrays keyed by index). */
function keyPaths(value: unknown, prefix = ""): string[] {
  if (value === null || typeof value !== "object") return [prefix];
  return Object.entries(value as Record<string, unknown>).flatMap(([key, child]) =>
    keyPaths(child, prefix ? `${prefix}.${key}` : key),
  );
}

function functionKeyPaths(copy: ChromeCopy, prefix = "chrome"): string[] {
  return [
    `${prefix}.themeAriaTemplate`,
    `${prefix}.themeTitleTemplate`,
    `${prefix}.footer.adminPhotoAlt`,
  ];
}

describe("i18n foundation (Issue #23)", () => {
  it("keeps Japanese as the default and canonical locale", () => {
    expect(LOCALES).toEqual(["ja", "en"]);
    expect(DEFAULT_LOCALE).toBe("ja");
    expect(HTML_LANG.ja).toBe("ja");
    expect(LOCALE_ENTRY_PATH.ja).toBe("/");
    expect(LOCALE_ENTRY_PATH.en).toBe("/en/");
  });

  it("recognizes supported locales and rejects others", () => {
    expect(isLocale("ja")).toBe(true);
    expect(isLocale("en")).toBe(true);
    expect(isLocale("fr")).toBe(false);
  });

  it("has a complete en translation of the shared chrome", () => {
    // Parity by key path: every ja chrome string must have an en
    // counterpart (functions excluded — they are checked by shape below).
    const jaKeys = keyPaths(CHROME_COPY.ja).filter(
      (key) => !functionKeyPaths(CHROME_COPY.ja).some((fn) => key === fn),
    );
    const enKeys = keyPaths(CHROME_COPY.en).filter(
      (key) => !functionKeyPaths(CHROME_COPY.en).some((fn) => key === fn),
    );
    expect(enKeys.sort()).toEqual(jaKeys.sort());
  });

  it("does not translate brand names and keeps the ja copy stable", () => {
    expect(CHROME_COPY.ja.skipLink).toBe("本文へスキップ");
    expect(CHROME_COPY.ja.discordCta).toBe("Discord に参加");
    expect(CHROME_COPY.ja.footer.philosophyHeading).toBe("理念");
    expect(CHROME_COPY.ja.footer.philosophy.map((item) => item.term)).toEqual([
      "実利",
      "情報共有主体",
      "自由参加・自由脱退",
    ]);
    // Brand names stay in Latin in both locales.
    for (const locale of LOCALES) {
      expect(CHROME_COPY[locale].homeLinkLabel).toContain("ido-bata");
    }
  });

  it("renders the three philosophy principles in English", () => {
    const en = CHROME_COPY.en.footer.philosophy;
    expect(en).toHaveLength(3);
    expect(en[0]?.term).toBe("Practical value");
    expect(en[2]?.term).toBe("Free to join, free to leave");
    expect(en.every((item) => item.description.length > 0)).toBe(true);
  });

  it("falls back to the Japanese label when a route has no English label", () => {
    const unlabeled = SITE_LINKS.find((link) => link.labelEn === undefined);
    // Bot has no English label on purpose — the label is already Latin.
    expect(unlabeled?.href).toBe("/bot");
    expect(navLabel(unlabeled!, "en")).toBe(unlabeled!.label);
    expect(navLabel({ href: "/projects", label: "プロジェクト", labelEn: "Projects" }, "en")).toBe(
      "Projects",
    );
    expect(navLabel({ href: "/projects", label: "プロジェクト", labelEn: "Projects" }, "ja")).toBe(
      "プロジェクト",
    );
  });
});

describe("locale route contract (Issue #23)", () => {
  const covered = [
    "/",
    "/about/",
    "/welcome/",
    "/activities/idobata-time/",
    "/members/",
    "/showcase/",
    "/bot/",
    "/news/",
    "/projects/",
    "/projects/ae-a8n/",
    "/faq/",
    "/events/",
    "/blog/",
    "/contact/",
    "/channels/",
    "/links/",
    "/community/rules/",
  ];

  const uncovered = ["/blog/2026-12-12-v0-5-0-release/"];

  it("maps every covered ja path to its /en twin and back", () => {
    for (const jaPath of covered) {
      expect(hasEnglishPage(jaPath), jaPath).toBe(true);
      const enPath = toEnglishPath(jaPath);
      if (jaPath === "/") {
        expect(enPath).toBe("/en/");
      } else {
        expect(enPath, jaPath).toBe(`/en${jaPath}`);
      }
      // The mapping is an involution: ja -> en -> ja.
      expect(toJapanesePath(enPath), enPath).toBe(jaPath);
    }
  });

  it("never maps an uncovered ja path to a dead en URL", () => {
    for (const jaPath of uncovered) {
      expect(hasEnglishPage(jaPath), jaPath).toBe(false);
      // The switcher degrades to the en entry page instead of a 404.
      expect(toEnglishPath(jaPath)).toBe("/en/");
    }
  });

  it("maps every en path back to its ja twin", () => {
    expect(toJapanesePath("/en/")).toBe("/");
    expect(toJapanesePath("/en")).toBe("/");
    expect(toJapanesePath("/en/about/")).toBe("/about/");
    expect(toJapanesePath("/en/projects/ty-plus/")).toBe("/projects/ty-plus/");
  });

  it("builds hreflang alternates for covered ja pages (en + x-default = ja)", () => {
    expect(localeAlternates("/about/")).toEqual({
      ja: "/about/",
      en: "/en/about/",
      "x-default": "/about/",
    });
    // The newly covered community pages get the same hreflang set.
    expect(localeAlternates("/welcome/")).toEqual({
      ja: "/welcome/",
      en: "/en/welcome/",
      "x-default": "/welcome/",
    });
    expect(localeAlternates("/search/")).toEqual({
      ja: "/search/",
      en: "/en/search/",
      "x-default": "/search/",
    });
    // Blog posts are Japanese-only items: no languages block.
    expect(localeAlternates("/blog/2026-12-12-v0-5-0-release/")).toBeUndefined();
  });

  it("builds alternates metadata with the en canonical for en pages", () => {
    expect(englishPageAlternates("/faq")).toEqual({
      canonical: "/en/faq/",
      languages: { ja: "/faq/", en: "/en/faq/", "x-default": "/faq/" },
    });
  });

  it("builds alternates metadata for ja pages with the en twin when covered", () => {
    expect(japanesePageAlternates("/about")).toEqual({
      canonical: "/about/",
      languages: { ja: "/about/", en: "/en/about/", "x-default": "/about/" },
    });
    expect(japanesePageAlternates("/welcome")).toEqual({
      canonical: "/welcome/",
      languages: { ja: "/welcome/", en: "/en/welcome/", "x-default": "/welcome/" },
    });
  });

  it("keeps the BCP 47 / og:locale mappings", () => {
    expect(HTML_LANG).toEqual({ ja: "ja", en: "en" });
    expect(OG_LOCALE).toEqual({ ja: "ja_JP", en: "en_US" });
  });
});
