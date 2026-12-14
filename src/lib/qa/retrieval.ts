/**
 * Lightweight BM25-style retrieval over the build-time Q&A index.
 *
 * Pure functions, no network, no DOM: scoring happens entirely in the
 * browser against the static JSON asset (`out/qa-index.json`), so a
 * question never leaves the visitor's machine (ADR-0005 interim mode).
 */

import { tokenizeQaQuery, tokenizeQaText } from "./tokenize";
import type { QaChunk, QaIndex, QaSource } from "./types";

/** BM25 saturation knob. */
const K1 = 1.2;
/** BM25 length-normalization strength. */
const B = 0.75;
/** How many chunks a single answer may cite. */
export const DEFAULT_MAX_SOURCES = 3;

export interface RetrievalHit {
  readonly chunk: QaChunk;
  readonly score: number;
}

export interface RetrieveOptions {
  /** Maximum number of hits returned. Default: `DEFAULT_MAX_SOURCES`. */
  readonly limit?: number;
}

/** Weighted haystack for one chunk: title hits count more than body hits. */
function chunkHaystack(chunk: QaChunk): { text: string; titleBoost: Map<string, number> } {
  const titleTokens = tokenizeQaText(chunk.title);
  const headingTokens = chunk.heading === undefined ? [] : tokenizeQaText(chunk.heading);
  const boost = new Map<string, number>();
  for (const token of titleTokens) boost.set(token, (boost.get(token) ?? 0) + 3);
  for (const token of headingTokens) boost.set(token, (boost.get(token) ?? 0) + 2);
  return { text: `${chunk.text}`, titleBoost: boost };
}

function countOccurrences(haystack: string, needle: string): number {
  if (needle.length === 0) return 0;
  let count = 0;
  let index = haystack.indexOf(needle);
  while (index !== -1) {
    count += 1;
    index = haystack.indexOf(needle, index + needle.length);
  }
  return count;
}

/**
 * Rank index chunks against a query. Returns hits with score > 0 only,
 * best first. Ties break by URL then chunk id so ordering is stable.
 */
export function retrieveChunks(
  index: QaIndex,
  query: string,
  options?: RetrieveOptions,
): RetrievalHit[] {
  const limit = options?.limit ?? DEFAULT_MAX_SOURCES;
  const tokens = tokenizeQaQuery(query);
  if (tokens.length === 0 || index.chunks.length === 0) return [];

  const chunks = index.chunks;
  const docFrequency = new Map<string, number>();
  const haystacks = chunks.map((chunk) => {
    const { text, titleBoost } = chunkHaystack(chunk);
    const normalized = text.normalize("NFKC").toLowerCase();
    const seen = new Set<string>();
    for (const token of tokens) {
      const tf = countOccurrences(normalized, token) + (titleBoost.get(token) ?? 0);
      if (tf > 0) {
        seen.add(token);
        docFrequency.set(token, (docFrequency.get(token) ?? 0) + 1);
      }
    }
    return { chunk, normalized, length: normalized.length, matched: seen, titleBoost };
  });

  const avgLength = haystacks.reduce((sum, item) => sum + item.length, 0) / haystacks.length || 1;
  const totalDocs = haystacks.length;

  const scored: RetrievalHit[] = [];
  for (const item of haystacks) {
    if (item.matched.size === 0) continue;
    let score = 0;
    for (const token of item.matched) {
      const df = docFrequency.get(token) ?? 1;
      const idf = Math.log(1 + (totalDocs - df + 0.5) / (df + 0.5));
      const tf = countOccurrences(item.normalized, token) + (item.titleBoost.get(token) ?? 0);
      score += (idf * (tf * (K1 + 1))) / (tf + K1 * (1 - B + (B * item.length) / avgLength));
    }
    if (score > 0) scored.push({ chunk: item.chunk, score });
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.chunk.url !== b.chunk.url) return a.chunk.url.localeCompare(b.chunk.url);
    return a.chunk.id.localeCompare(b.chunk.id);
  });
  return scored.slice(0, limit);
}

/** Maximum snippet length in characters. */
const SNIPPET_MAX_CHARS = 160;

/**
 * Extractive snippet: the chunk text trimmed to a readable window. The
 * local generator never rewrites content, so the snippet is always a
 * substring of the indexed public text.
 */
export function makeSnippet(text: string, maxLength = SNIPPET_MAX_CHARS): string {
  const collapsed = text.replace(/\s+/gu, " ").trim();
  if (collapsed.length <= maxLength) return collapsed;
  const cut = collapsed.slice(0, maxLength);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > maxLength / 2 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}

/** Convert a retrieval hit into a cited `QaSource`. */
export function hitToSource(hit: RetrievalHit): QaSource {
  return {
    url: hit.chunk.url,
    title: hit.chunk.title,
    heading: hit.chunk.heading,
    snippet: makeSnippet(hit.chunk.text),
  };
}
