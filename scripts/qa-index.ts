/**
 * Build the Q&A retrieval index from the static export in `out/`.
 *
 * Runs as part of `postbuild` (after `next build`), mirroring
 * `scripts/pagefind-index.ts`: the source list is the SAME public
 * static export — every page HTML under `out/`, `<main>` content only,
 * site chrome (`header, footer, nav, [data-pagefind-ignore]`) excluded.
 * Everything in `out/` is public by construction (it is what GitHub
 * Pages serves), so the ADR-0005 "public docs only" boundary holds by
 * construction — there is no private content to leak.
 *
 * Output: `out/qa-index.json`, loaded at runtime by the Q&A UI via
 * `src/lib/qa/index-loader.ts` (same-origin fetch only).
 *
 * If the index would end up empty the script fails the build: the Q&A
 * UI degrades to an explicit "index unavailable" state in that case,
 * but a silently empty index would be an implementation bug.
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { extractPageChunks, outPathToUrlPath } from "../src/lib/qa/extract";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(HERE, "..");
const OUT_DIR = resolve(REPO_ROOT, "out");
const OUTPUT_PATH = resolve(OUT_DIR, "qa-index.json");

function collectHtmlFiles(dir: string): string[] {
  const entries: string[] = [];
  for (const name of readdirSync(dir)) {
    const fullPath = join(dir, name);
    if (statSync(fullPath).isDirectory()) {
      entries.push(...collectHtmlFiles(fullPath));
    } else if (name.endsWith(".html")) {
      entries.push(fullPath);
    }
  }
  return entries;
}

/**
 * Pages that are part of the export but are not real content: the 404
 * shell and Next.js internal routes. They stay public (they are served)
 * but carry no answerable information.
 */
function isInternalPage(urlPath: string): boolean {
  return urlPath === "/404/" || urlPath.startsWith("/_not-found/");
}

if (!statSync(OUT_DIR, { throwIfNoEntry: false })?.isDirectory()) {
  console.error(`[qa-index] ${OUT_DIR} does not exist — run \`bun run build\` first.`);
  process.exit(1);
}

const files = collectHtmlFiles(OUT_DIR);
const chunks = [];
let pageCount = 0;
let failureCount = 0;

for (const file of files) {
  const relPath = relative(OUT_DIR, file);
  try {
    const urlPath = outPathToUrlPath(relPath);
    if (isInternalPage(urlPath)) continue;
    const html = readFileSync(file, "utf8");
    const extraction = extractPageChunks(html, urlPath);
    if (extraction.chunks.length > 0) {
      pageCount += 1;
      chunks.push(...extraction.chunks);
    }
  } catch (error) {
    failureCount += 1;
    console.warn(`[qa-index] skipped ${relPath}: ${(error as Error).message}`);
  }
}

if (chunks.length === 0) {
  console.error("[qa-index] no chunks extracted — refusing to write an empty index.");
  process.exit(1);
}

const index = {
  version: 1,
  generatedAt: new Date().toISOString(),
  source: "public-site-export",
  chunks,
};

writeFileSync(OUTPUT_PATH, JSON.stringify(index));
console.log(`[qa-index] ${chunks.length} chunks from ${pageCount} pages -> out/qa-index.json`);
if (failureCount > 0) {
  console.warn(`[qa-index] ${failureCount} page(s) skipped (see warnings above).`);
}
