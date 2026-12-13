/**
 * Typed loader for the build-time retrieval index asset
 * (`out/qa-index.json`, written by `scripts/qa-index.ts`).
 *
 * The asset is same-origin by contract (it is generated from the
 * public static export and served next to the pages), so a relative
 * URL is enforced: absolute / cross-origin URLs are rejected instead
 * of being fetched — the index must never become a side channel to a
 * third-party host.
 */

import { QaIndexError, type QaChunk, type QaIndex } from "./types";

/** Default asset path served from the static export root. */
export const DEFAULT_QA_INDEX_URL = "/qa-index.json";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/** Runtime validation of the index JSON. Throws `QaIndexError` on any drift. */
export function parseQaIndex(payload: unknown): QaIndex {
  if (!isRecord(payload)) {
    throw new QaIndexError("Q&A index: payload is not an object");
  }
  if (payload.version !== 1) {
    throw new QaIndexError(`Q&A index: unsupported version ${String(payload.version)}`);
  }
  if (payload.source !== "public-site-export") {
    throw new QaIndexError("Q&A index: unexpected source marker");
  }
  if (typeof payload.generatedAt !== "string" || payload.generatedAt.length === 0) {
    throw new QaIndexError("Q&A index: generatedAt must be a non-empty string");
  }
  if (!Array.isArray(payload.chunks)) {
    throw new QaIndexError("Q&A index: chunks must be an array");
  }
  const chunks: QaChunk[] = [];
  for (const raw of payload.chunks) {
    if (!isRecord(raw)) {
      throw new QaIndexError("Q&A index: chunk is not an object");
    }
    const { id, url, title, text, heading } = raw as Record<string, unknown>;
    if (typeof id !== "string" || id.length === 0) {
      throw new QaIndexError("Q&A index: chunk.id must be a non-empty string");
    }
    if (typeof url !== "string" || !url.startsWith("/")) {
      throw new QaIndexError("Q&A index: chunk.url must be a site-internal path");
    }
    if (typeof title !== "string" || title.length === 0) {
      throw new QaIndexError("Q&A index: chunk.title must be a non-empty string");
    }
    if (typeof text !== "string" || text.length === 0) {
      throw new QaIndexError("Q&A index: chunk.text must be a non-empty string");
    }
    if (heading !== undefined && typeof heading !== "string") {
      throw new QaIndexError("Q&A index: chunk.heading must be a string when present");
    }
    chunks.push(
      heading === undefined ? { id, url, title, text } : { id, url, title, text, heading },
    );
  }
  return {
    version: 1,
    generatedAt: payload.generatedAt,
    source: "public-site-export",
    chunks,
  };
}

/**
 * Fetch and validate the index. Only same-origin (relative) URLs are
 * accepted; any fetch error surfaces as `QaIndexError`.
 */
export async function fetchQaIndex(url: string = DEFAULT_QA_INDEX_URL): Promise<QaIndex> {
  if (!url.startsWith("/")) {
    throw new QaIndexError(`Q&A index: refusing non-same-origin URL ${JSON.stringify(url)}`);
  }
  let response: Response;
  try {
    response = await fetch(url, { headers: { accept: "application/json" } });
  } catch (error: unknown) {
    throw new QaIndexError("Q&A index: fetch failed", error);
  }
  if (!response.ok) {
    throw new QaIndexError(`Q&A index: HTTP ${response.status} for ${url}`);
  }
  let payload: unknown;
  try {
    payload = await response.json();
  } catch (error: unknown) {
    throw new QaIndexError("Q&A index: response is not valid JSON", error);
  }
  return parseQaIndex(payload);
}
