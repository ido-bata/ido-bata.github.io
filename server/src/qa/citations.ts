/**
 * Citation verification for the Q&A endpoint (issue #57, ADR-0005).
 *
 * Rule: every source URL returned to a client MUST exist in the served
 * public-site index. Providers (including an LLM) may only *nominate*
 * URLs; the endpoint normalizes them, drops anything that is not a
 * site-internal path present in the index, and then rebuilds the source
 * objects (title / snippet) from the index itself. Client-sent or
 * provider-invented citations can never reach a response.
 */

import { makeSnippet } from "../../../src/lib/qa/retrieval";
import type { QaChunk, QaIndex, QaSource } from "../../../src/lib/qa/types";

/**
 * Base origin used only to parse site-internal paths with the WHATWG
 * URL parser. Responses never contain this origin — only the path.
 */
const PARSE_BASE = "https://qaparse.invalid";

/**
 * Normalize a site-internal URL into canonical index form:
 *   - must start with `/` (no absolute, no protocol-relative URLs);
 *   - query string and fragment are stripped;
 *   - duplicate slashes collapse;
 *   - extension-less paths gain a trailing slash (index URLs are
 *     directory-style, e.g. `/about/`).
 *
 * Returns `undefined` for anything that is not a site-internal path.
 */
export function normalizeInternalUrl(raw: string): string | undefined {
  if (!raw.startsWith("/") || raw.startsWith("//")) return undefined;
  let parsed: URL;
  try {
    parsed = new URL(raw, PARSE_BASE);
  } catch {
    return undefined;
  }
  if (parsed.origin !== PARSE_BASE) return undefined; // protocol-relative slipped through
  if (parsed.username !== "" || parsed.password !== "") return undefined;

  let path = parsed.pathname.replace(/\/{2,}/gu, "/");
  if (path !== "/" && !path.endsWith("/") && !path.includes(".")) {
    path = `${path}/`;
  }
  return path;
}

/** Set of canonical index URLs, for O(1) membership checks. */
export function indexUrlSet(index: QaIndex): Set<string> {
  return new Set(index.chunks.map((chunk) => chunk.url));
}

/**
 * Verify nominated URLs against the served index. Returns the canonical
 * index-form URLs that exist in the index, deduplicated, in nomination
 * order. Everything else (external, malformed, off-index) is dropped.
 */
export function verifyCitations(
  nominated: readonly string[],
  allowedUrls: ReadonlySet<string>,
): string[] {
  const verified: string[] = [];
  for (const raw of nominated) {
    if (typeof raw !== "string") continue;
    const normalized = normalizeInternalUrl(raw);
    if (normalized === undefined || !allowedUrls.has(normalized)) continue;
    if (!verified.includes(normalized)) verified.push(normalized);
  }
  return verified;
}

/**
 * Build response sources from verified URLs, resolving each URL to a
 * chunk of the served index (preferring chunks that were actually
 * retrieved). Title and snippet always come from the index — never
 * from the provider — so a response can only describe indexed public
 * text.
 */
export function buildSourcesFromIndex(
  verifiedUrls: readonly string[],
  index: QaIndex,
  retrieved: readonly QaChunk[],
): QaSource[] {
  const byUrl = new Map<string, QaChunk>();
  for (const chunk of retrieved) {
    // Highest-ranked chunk first: do not let lower hits overwrite it.
    if (!byUrl.has(chunk.url)) byUrl.set(chunk.url, chunk);
  }
  for (const chunk of index.chunks) {
    if (!byUrl.has(chunk.url)) byUrl.set(chunk.url, chunk);
  }

  const sources: QaSource[] = [];
  for (const url of verifiedUrls) {
    const chunk = byUrl.get(url);
    if (chunk === undefined) continue; // unreachable by construction; kept as a guard
    sources.push({
      url: chunk.url,
      title: chunk.title,
      heading: chunk.heading,
      snippet: makeSnippet(chunk.text),
    });
  }
  return sources;
}
