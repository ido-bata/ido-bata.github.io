"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { css } from "@/styled-system/css";
import {
  LOCALE_ENTRY_PATH,
  getChromeCopy,
  hasEnglishPage,
  toEnglishPath,
  toJapanesePath,
  type Locale,
} from "@/lib/i18n";

/**
 * Language switcher (Issue #23).
 *
 * Route contract (see `src/lib/i18n.ts` ── Locale route contract ──):
 * the switcher maps the *current page* to its twin in the other locale
 * — the ja twin of `/en/about/` is `/about/`, and a ja page with an en
 * twin switches to `/en` + the same path. When the current ja page has
 * no en twin, the target is the English entry page (`/en/`) instead of
 * a 404.
 *
 * The visible label is the *target* locale (short code for Latin
 * script, the native name otherwise) and the accessible name describes
 * the action in the *current* locale.
 *
 * Client component because `usePathname()` is the only way to learn the
 * current page; everything else is pure functions from `@/lib/i18n`.
 */
export function LanguageSwitcher({ locale }: { locale: Locale }) {
  const rawPathname = usePathname() ?? LOCALE_ENTRY_PATH[locale];
  const copy = getChromeCopy(locale);

  const targetPath = locale === "ja" ? toEnglishPath(rawPathname) : toJapanesePath(rawPathname);

  // On the ja side the target is the page's en twin when one exists,
  // otherwise the en entry page — the accessible name says which.
  const landsOnEntry = locale === "ja" && !hasEnglishPage(rawPathname);
  const ariaLabel = landsOnEntry ? copy.switcher.switchEntry : copy.switcher.switchPage;

  return (
    <Link
      href={targetPath}
      aria-label={ariaLabel}
      title={copy.switcher.title}
      className={css({
        display: "inline-flex",
        alignItems: "center",
        height: "8",
        px: "3",
        borderRadius: "sm",
        border: "1px solid",
        borderColor: "border.subtle",
        color: "fg.muted",
        fontSize: "sm",
        textDecoration: "none",
        _hover: { color: "fg.DEFAULT", borderColor: "border.strong" },
        _focusVisible: {
          outline: "2px solid",
          outlineColor: "accent.DEFAULT",
          outlineOffset: "2px",
        },
      })}
    >
      <span aria-hidden="true">{locale === "ja" ? "EN" : "日本語"}</span>
    </Link>
  );
}
