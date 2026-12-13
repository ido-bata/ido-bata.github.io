/**
 * Component catalog CLI (Issue #41).
 *
 * Thin wrapper around the pure module `src/catalog/catalog.tsx`:
 * renders the catalog entries to `.catalog-out/` (gitignored).
 *
 * Usage: `bun run catalog` (defined in package.json).
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { renderCatalogEntries, renderCatalogIndex } from "../src/catalog/catalog";

const OUT_DIR = ".catalog-out";

const renders = renderCatalogEntries();

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(join(OUT_DIR, "index.html"), renderCatalogIndex(renders));
for (const render of renders) {
  writeFileSync(join(OUT_DIR, `${render.id}.html`), render.html);
}

const analyticsInert = renders.find((render) => render.name === "Analytics" && render.body === "");
if (!analyticsInert) {
  // ADR-0006: the unconfigured build must render nothing. If this ever
  // changes the catalog should fail loudly rather than ship a leak.
  throw new Error("Analytics must render nothing when unconfigured (ADR-0006)");
}

console.log(
  `Component catalog: wrote ${renders.length + 1} files to ${OUT_DIR}/ (index.html + ${renders.length} entries)`,
);
