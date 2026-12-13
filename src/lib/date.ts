/**
 * Japanese date formatting shared across pages.
 *
 * `2026-12-12` -> `2026年12月12日`.
 *
 * Formatted by hand instead of `toLocaleDateString` so the output does not
 * depend on the ICU data of whichever machine runs the static export
 * (same rule as the news page's local helper).
 */
export function formatJapaneseDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-");
  if (!year || !month || !day) {
    return isoDate;
  }
  return `${year}年${Number(month)}月${Number(day)}日`;
}
