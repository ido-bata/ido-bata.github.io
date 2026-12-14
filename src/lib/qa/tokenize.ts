/**
 * Query / text tokenization for the local retrieval scorer.
 *
 * The site content is Japanese-first, so plain whitespace splitting is
 * not enough. Strategy (no dependencies, deterministic):
 *
 *   - NFKC normalize + lowercase (folds full-width latin, katakana
 *     width, etc.);
 *   - latin / digit runs become single tokens (`pagefind`-like);
 *   - kana / kanji runs become character bigrams (single character if
 *     the run has length 1), which is the classic lightweight CJK
 *     matching trick and needs no dictionary.
 */

/** Kana / kanji range used for bigram runs (includes the prolonged sound mark ー). */
const CJK_RUN = /[a-z0-9]+|[ぁ-んァ-ヶー一-龠々]+/gu;
const LATIN = /^[a-z0-9]+$/;

/** Tokenize a query or document fragment into matchable units. */
export function tokenizeQaText(input: string): string[] {
  const normalized = input.normalize("NFKC").toLowerCase();
  const tokens: string[] = [];
  for (const match of normalized.matchAll(CJK_RUN)) {
    const run = match[0];
    if (LATIN.test(run) || run.length === 1) {
      tokens.push(run);
      continue;
    }
    for (let i = 0; i < run.length - 1; i += 1) {
      tokens.push(run.slice(i, i + 2));
    }
  }
  return tokens;
}

/** Distinct tokens of a query, in first-occurrence order. */
export function tokenizeQaQuery(input: string): string[] {
  return [...new Set(tokenizeQaText(input))];
}
