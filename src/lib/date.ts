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

/**
 * English date formatting for the en tree (Issue #23).
 *
 * `2026-12-12` -> `Dec 12, 2026`.
 *
 * Also formatted by hand (no `toLocaleDateString`) so the output does
 * not depend on the ICU data of the build machine.
 */
export function formatEnglishDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-");
  if (!year || !month || !day) {
    return isoDate;
  }
  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const monthName = monthNames[Number(month) - 1];
  if (!monthName) {
    return isoDate;
  }
  return `${monthName} ${Number(day)}, ${year}`;
}
