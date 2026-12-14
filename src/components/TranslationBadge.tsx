import { css, cx } from "@/styled-system/css";
import {
  englishTranslationUrl,
  hasEnglishTranslation,
  type TranslatableItem,
} from "@/lib/translations";

const badgeStyle = css({
  display: "inline-flex",
  alignItems: "center",
  border: "1px solid",
  borderColor: "border.subtle",
  color: "fg.muted",
  borderRadius: "full",
  paddingInline: "3",
  paddingBlock: "1",
  fontSize: "xs",
  fontWeight: "medium",
  textDecoration: "none",
});

const linkBadgeStyle = css({
  color: "accent.DEFAULT",
  borderColor: "border",
  _hover: { textDecoration: "underline", textUnderlineOffset: "2px" },
});

/**
 * Per-item translation badge for list / detail UI (Issue #23).
 *
 * Posts and events declare their translation state as data
 * (`translations`, see `src/lib/translations.ts`); this badge surfaces
 * it honestly:
 *   - no declared English translation → a muted "Japanese only" chip
 *   - declared English translation → a link chip to the translation
 *
 * Labels are props so both locales reuse the exact markup; the defaults
 * keep the Japanese rendering unchanged.
 */
export function TranslationBadge({
  item,
  jaOnlyLabel = "日本語のみ",
  englishLabel = "英語版",
}: {
  item: TranslatableItem;
  /** Chip label when the item has no English translation. */
  jaOnlyLabel?: string;
  /** Chip label (and link) when the item declares an English translation. */
  englishLabel?: string;
}) {
  if (hasEnglishTranslation(item)) {
    return (
      <a href={englishTranslationUrl(item)} className={cx(badgeStyle, linkBadgeStyle)} lang="ja">
        {englishLabel}
      </a>
    );
  }
  return <span className={badgeStyle}>{jaOnlyLabel}</span>;
}
