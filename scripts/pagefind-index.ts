/**
 * Build the Pagefind search index from the static export in `out/`.
 *
 * Runs as part of `postbuild` (after `next build` has written `out/`),
 * so it must tolerate being run in environments where the `pagefind`
 * binary is not installed: in that case it prints a warning and exits
 * 0 so `bun run build` stays green (the /search page itself degrades
 * to an "index unavailable" empty state in the browser).
 *
 * The site chrome (Header / Footer / breadcrumb) is excluded from the
 * index so search results only match page content.
 */
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(HERE, "..");
const OUT_DIR = resolve(REPO_ROOT, "out");
const PAGEFIND_WRAPPER = resolve(REPO_ROOT, "node_modules/pagefind/lib/runner/bin.cjs");

if (!existsSync(OUT_DIR)) {
  console.error(`[pagefind] ${OUT_DIR} does not exist — run \`bun run build\` first.`);
  process.exit(1);
}

// Site chrome is re-rendered on every page; indexing it would make
// every query match every page. Only content inside <main> is indexed.
const result = spawnSync(
  process.execPath,
  [
    PAGEFIND_WRAPPER,
    "--site",
    OUT_DIR,
    "--exclude-selectors",
    "header,footer,nav,[data-pagefind-ignore]",
    "--quiet",
  ],
  { stdio: "inherit" },
);

if (result.error) {
  // Binary missing (deps not installed / unsupported platform): keep the
  // build green — the /search page renders an explicit empty state.
  console.warn(`[pagefind] skipped: ${(result.error as Error).message}`);
  process.exit(0);
}

if (result.status !== 0) {
  console.error(`[pagefind] indexing failed with exit code ${result.status}`);
  process.exit(result.status ?? 1);
}

console.log("[pagefind] index written to out/pagefind");
