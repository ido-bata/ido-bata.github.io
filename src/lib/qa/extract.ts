/**
 * HTML → `QaChunk` extraction for the build-time Q&A index.
 *
 * BUILD-TIME ONLY: this module is imported by `scripts/qa-index.ts`
 * (and by unit tests). It must never be imported from client code —
 * it pulls in `happy-dom`, which has no business in the browser bundle.
 *
 * Source list contract: identical to `scripts/pagefind-index.ts` —
 * the pages of the static export in `out/`, content inside `<main>`
 * only, with site chrome and `[data-pagefind-ignore]` subtrees
 * removed. Everything in `out/` is already public (it is what gets
 * deployed), so indexing it cannot widen the ADR-0005 boundary.
 */

import { Window } from "happy-dom";
import type { QaChunk } from "./types";

/** Selectors excluded from the index, mirroring pagefind's exclusion list. */
const EXCLUDED_SELECTORS = "header, footer, nav, [data-pagefind-ignore]";

/** Target maximum characters per chunk. */
const CHUNK_TARGET_CHARS = 480;
/** Chunks below this size are merged forward instead of emitted alone. */
const MIN_CHUNK_CHARS = 60;

/** Block elements treated as chunk boundaries / units. */
const BLOCK_SELECTOR = "h1, h2, h3, h4, h5, h6, p, li, dd, dt, blockquote, pre, figcaption, td";

/** Result of extracting one page's main content. */
export interface PageExtraction {
  /** Site-internal page URL (trailing slash), e.g. `/about/`. */
  readonly url: string;
  /** Page `<title>` (falls back to the URL). */
  readonly title: string;
  readonly chunks: readonly QaChunk[];
}

/** `/about/index.html` → `/about/`, `/index.html` → `/` (trailing-slash contract). */
export function outPathToUrlPath(relPath: string): string {
  const normalized = relPath.replaceAll("\\", "/");
  let path = `/${normalized}`;
  if (path.endsWith("/index.html")) {
    path = path.slice(0, -"index.html".length);
  } else if (path.endsWith(".html")) {
    path = path.slice(0, -".html".length);
  }
  return path.endsWith("/") ? path : `${path}/`;
}

function collapseWhitespace(text: string): string {
  return text.replace(/\s+/gu, " ").trim();
}

/**
 * Extract the title and text chunks from one exported HTML page.
 * Returns an empty chunk list when the page has no `<main>` content
 * (e.g. the 404 shell) — the caller may skip such pages.
 */
export function extractPageChunks(html: string, urlPath: string): PageExtraction {
  const window = new Window();
  try {
    const document = window.document;
    const titleMatch = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
    const title = collapseWhitespace(titleMatch?.[1] ?? "") || urlPath;

    const mainMatch = /<main\b[^>]*>([\s\S]*?)<\/main\s*>/i.exec(html);
    if (mainMatch === null) {
      return { url: urlPath, title, chunks: [] };
    }
    document.body.innerHTML = mainMatch[1];

    for (const excluded of document.querySelectorAll(EXCLUDED_SELECTORS)) {
      excluded.remove();
    }

    // Split main into chunks: every heading starts a fresh chunk, and
    // blocks accumulate until the target size. Short trailing groups
    // are merged so tiny fragments do not pollute the index.
    const blocks: Array<{ heading: string | undefined; text: string }> = [];
    let currentHeading: string | undefined;
    for (const element of document.querySelectorAll(BLOCK_SELECTOR)) {
      if (element.matches("h1, h2, h3, h4, h5, h6")) {
        currentHeading = collapseWhitespace(element.textContent ?? "") || undefined;
        continue;
      }
      const text = collapseWhitespace(element.textContent ?? "");
      if (text.length === 0) continue;
      blocks.push({ heading: currentHeading, text });
    }

    const chunks: QaChunk[] = [];
    let pendingTexts: string[] = [];
    let pendingHeading: string | undefined;
    const flush = () => {
      if (pendingTexts.length === 0) return;
      const text = pendingTexts.join(" ");
      chunks.push({
        id: `${urlPath}#${chunks.length}`,
        url: urlPath,
        title,
        heading: pendingHeading,
        text,
      });
      pendingTexts = [];
    };

    for (const block of blocks) {
      if (block.heading !== pendingHeading) {
        flush();
        pendingHeading = block.heading;
      }
      pendingTexts.push(block.text);
      if (pendingTexts.join(" ").length >= CHUNK_TARGET_CHARS) flush();
    }
    // Keep the trailing fragment only if it is substantive; otherwise
    // fold it into the previous chunk to avoid tiny stubs.
    if (pendingTexts.length > 0) {
      const trailing = pendingTexts.join(" ");
      if (trailing.length >= MIN_CHUNK_CHARS || chunks.length === 0) {
        flush();
      } else {
        const last = chunks[chunks.length - 1];
        chunks[chunks.length - 1] = { ...last, text: `${last.text} ${trailing}` };
        pendingTexts = [];
      }
    }

    return { url: urlPath, title, chunks };
  } finally {
    window.happyDOM?.close().catch(() => undefined);
  }
}
