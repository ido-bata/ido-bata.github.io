/**
 * Per-item translation state for list-style content (Issue #23).
 *
 * Blog posts and event records are authored once, in the language they
 * were written in — they are never translated item-by-item into the
 * `/en` tree. Instead, each item can *declare* its translation state as
 * data, so list / detail UI and the en pages can state honestly whether
 * an English version exists.
 *
 * The field is optional and backwards compatible:
 *   - absent `translations` (the default) means "Japanese only"
 *   - `translations: { en: false }` states the same thing explicitly
 *     (useful when a translation was requested but not yet published)
 *   - `translations: { en: { url } }` declares a published English
 *     translation and where to reach it (the UI turns the item's badge
 *     into a link)
 *
 * For blog posts this is authored in frontmatter:
 *
 *     ---
 *     title: 記事タイトル
 *     date: 2026-12-12
 *     translations:
 *       en: false
 *     ---
 *
 * Nothing here fabricates availability: an absent `en` never renders as
 * an English link.
 */

/** Per-item translation availability, as authored in the data contract. */
export interface ItemTranslations {
  /**
   * English translation of this item. `false` (or absent) = none
   * published; `{ url }` = published, at an absolute or site-relative
   * URL.
   */
  en?: false | { url: string };
}

/** Item shape that can carry translation state. */
export interface TranslatableItem {
  translations?: ItemTranslations;
}

/**
 * URL of the item's English translation, when one is declared.
 * Returns `undefined` when the item is Japanese-only.
 */
export function englishTranslationUrl(item: TranslatableItem): string | undefined {
  const en = item.translations?.en;
  // `en` is `false | { url } | undefined`; falsy means Japanese-only.
  return en ? en.url : undefined;
}

/**
 * Whether the item has a published English translation.
 * Absent translation data counts as Japanese-only.
 */
export function hasEnglishTranslation(item: TranslatableItem): boolean {
  return englishTranslationUrl(item) !== undefined;
}

/**
 * Validate a parsed `translations` value (from frontmatter or any other
 * untyped source). Throws with the given subject name on a malformed
 * value so a typo breaks the build instead of silently hiding state.
 */
export function assertValidItemTranslations(value: unknown, subject: string): void {
  if (value === undefined) return;
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error(`${subject}: "translations" must be an object.`);
  }
  const en = (value as ItemTranslations).en;
  if (en === undefined || en === false) return;
  if (typeof en !== "object" || typeof (en as { url?: unknown }).url !== "string") {
    throw new Error(
      `${subject}: "translations.en" must be false or an object with a "url" string.`,
    );
  }
}
