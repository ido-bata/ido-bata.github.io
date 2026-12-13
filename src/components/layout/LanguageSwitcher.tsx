import Link from "next/link";
import { css } from "@/styled-system/css";
import { LOCALE_ENTRY_PATH, LOCALE_LABEL, type Locale } from "@/lib/i18n";

/**
 * Language switcher (Issue #23).
 *
 * Rendered in the header chrome. It routes between the two locale
 * entry pages: Japanese (canonical, `/`) and English (`/en/`).
 *
 * Per-page locale equivalents do not exist yet — the en tree currently
 * covers only its top page — so the switcher always lands on the other
 * locale's entry page rather than pretending a translated twin of the
 * current page exists. The visible label is the *target* locale
 * (short code for Latin script, the native name otherwise) and the
 * accessible name describes the action in the *current* locale.
 */
export function LanguageSwitcher({ locale }: { locale: Locale }) {
  const target: Locale = locale === "ja" ? "en" : "ja";
  const shortLabel = target === "en" ? "EN" : LOCALE_LABEL[target];

  return (
    <Link
      href={LOCALE_ENTRY_PATH[target]}
      aria-label={
        locale === "ja" ? "英語版トップページへ切り替える" : "Switch to the Japanese top page"
      }
      title={locale === "ja" ? "English" : "日本語版トップページへ"}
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
      <span aria-hidden="true">{shortLabel}</span>
    </Link>
  );
}
