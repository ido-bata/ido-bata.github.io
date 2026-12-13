/**
 * Build-time image optimization for shipped raster assets (Issue #58).
 *
 * Re-encodes raster images under `public/` (JPEG / PNG / WebP) with
 * `sharp`, keeping dimensions, format and filenames identical:
 *
 *   - JPEG  → libvips mozjpeg encoder (progressive, quality 85):
 *             visually lossless for photographic assets, typically a
 *             large byte reduction (recompression of already-JPEG
 *             camera / export output).
 *   - PNG   → libvips PNG encoder at maximum compression level with
 *             adaptive filtering. Fully lossless (`palette: false` —
 *             no quantization, no colormap reduction): only dead bytes
 *             from suboptimal encoder settings are removed.
 *   - WebP  → libvips WebP, lossless mode.
 *
 * Idempotency: JPEG re-encoding is never byte-stable (every pass
 * re-quantizes), so running this script repeatedly would keep shaving
 * bytes and accumulating generation loss. The script therefore records
 * the SHA-256 of each file it has produced in
 * `scripts/optimize-images.state.json` and skips files whose current
 * bytes already match a recorded output. Replacing an asset (new bytes)
 * re-enables optimization for that file.
 *
 * SVG is skipped (already text, minification is not worth the risk).
 * A file is only overwritten when the re-encode is strictly smaller;
 * otherwise the original bytes are kept untouched. The script is
 * idempotent: a second run over already-optimized assets re-encodes to
 * (byte-identical or larger) output and changes nothing.
 *
 * Deterministic and safe to run before `next build` (which copies
 * `public/` verbatim into `out/`), but it is an operator step, not
 * wired into `package.json` scripts — the coordinator owns script
 * wiring (suggested: `"prebuild": "bun scripts/optimize-images.ts"`
 * or a one-off `bun scripts/optimize-images.ts` when assets change).
 *
 * Usage: bun scripts/optimize-images.ts [--check]
 *   --check  exit 1 if any file could be smaller (CI-style check,
 *            no files modified).
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { extname, join, relative } from "node:path";
import sharp, { type Metadata, type Sharp } from "sharp";

const HERE = new URL(".", import.meta.url).pathname;
const PUBLIC_DIR = join(HERE, "..", "public");
const STATE_FILE = join(HERE, "optimize-images.state.json");

function loadState(): Record<string, string> {
  if (!existsSync(STATE_FILE)) return {};
  try {
    return JSON.parse(readFileSync(STATE_FILE, "utf8")) as Record<string, string>;
  } catch {
    return {};
  }
}

function sha256(buf: Buffer): string {
  return createHash("sha256").update(buf).digest("hex");
}

const CHECK_ONLY = process.argv.includes("--check");

/** Extensions we re-encode. Everything else is left alone. */
const OPTIMIZABLE = new Set([".jpg", ".jpeg", ".png", ".webp"]);

interface Result {
  file: string;
  before: number;
  after: number;
  width: number;
  height: number;
  format: string;
  action: "optimized" | "kept" | "would-optimize";
}

function listImages(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listImages(p));
    else if (OPTIMIZABLE.has(extname(entry.name).toLowerCase())) out.push(p);
  }
  return out;
}

/**
 * Re-encode with format-appropriate settings. Returns the optimized
 * buffer, or null when the encode did not produce a smaller file.
 */
async function optimize(buf: Buffer): Promise<{ buf: Buffer; meta: Metadata } | null> {
  const image = sharp(buf, { failOn: "none" });
  const meta = await image.metadata();
  if (!meta.format || !meta.width || !meta.height) return null;

  let candidate: Sharp;
  switch (meta.format) {
    case "jpeg":
      candidate = image.jpeg({ quality: 85, progressive: true, mozjpeg: true });
      break;
    case "png":
      // Fully lossless: palette must be off — sharp's default
      // `palette: true` quantizes RGBA to a colormap.
      candidate = image.png({ compressionLevel: 9, palette: false, adaptiveFiltering: true });
      break;
    case "webp":
      candidate = image.webp({ lossless: true, effort: 6 });
      break;
    default:
      return null;
  }
  const optimized = await candidate.toBuffer();
  if (optimized.length >= buf.length) return null;
  return { buf: optimized, meta };
}

async function main(): Promise<number> {
  const files = listImages(PUBLIC_DIR);
  if (files.length === 0) {
    console.log("optimize-images: no optimizable images under public/ — nothing to do.");
    return 0;
  }

  const results: Result[] = [];
  const state = loadState();
  let stateDirty = false;
  for (const file of files) {
    const buf = readFileSync(file);
    const before = buf.length;
    const rel = relative(PUBLIC_DIR, file);
    try {
      // Already produced by this script (bytes match a recorded
      // output)? Skip — re-encoding JPEGs again would degrade them.
      if (state[rel] === sha256(buf)) {
        results.push({
          file: rel,
          before,
          after: before,
          width: 0,
          height: 0,
          format: "-",
          action: "kept",
        });
        continue;
      }
      const optimized = await optimize(buf);
      if (!optimized) {
        results.push({
          file: rel,
          before,
          after: before,
          width: 0,
          height: 0,
          format: "-",
          action: "kept",
        });
        continue;
      }
      const { buf: outBuf, meta } = optimized;
      const after = outBuf.length;
      if (CHECK_ONLY) {
        results.push({
          file: rel,
          before,
          after,
          width: meta.width ?? 0,
          height: meta.height ?? 0,
          format: meta.format ?? "-",
          action: "would-optimize",
        });
      } else {
        writeFileSync(file, outBuf);
        state[rel] = sha256(outBuf);
        stateDirty = true;
        // Safety net: the written file must keep the exact dimensions.
        const written = await sharp(file).metadata();
        if (written.width !== meta.width || written.height !== meta.height) {
          throw new Error(`dimension mismatch after optimization: ${rel}`);
        }
        results.push({
          file: rel,
          before,
          after,
          width: meta.width ?? 0,
          height: meta.height ?? 0,
          format: meta.format ?? "-",
          action: "optimized",
        });
      }
    } catch (err) {
      console.warn(`optimize-images: skipped ${rel}: ${err instanceof Error ? err.message : err}`);
    }
  }
  if (stateDirty && !CHECK_ONLY) {
    writeFileSync(STATE_FILE, JSON.stringify(state, null, 2) + "\n");
  }

  const totalBefore = results.reduce((s, r) => s + r.before, 0);
  const totalAfter = results.reduce((s, r) => s + r.after, 0);
  const changed = results.filter((r) => r.action !== "kept");

  console.log("optimize-images — before/after (bytes, dimensions unchanged):");
  for (const r of results) {
    const delta = r.before - r.after;
    const pct = r.before > 0 ? ((delta / r.before) * 100).toFixed(1) : "0.0";
    const dim = r.width ? `${r.width}x${r.height} ${r.format}` : "";
    console.log(
      `  ${r.action === "kept" ? "kept   " : r.action === "optimized" ? "saved  " : "found  "} ` +
        `${r.file.padEnd(30)} ${String(r.before).padStart(8)} → ${String(r.after).padStart(8)}  (-${delta} B, ${pct}%)  ${dim}`,
    );
  }
  console.log(
    `total: ${totalBefore} → ${totalAfter} bytes (${totalBefore - totalAfter} B saved) across ${changed.length}/${results.length} files`,
  );

  if (CHECK_ONLY && changed.length > 0) {
    console.log("optimize-images --check: unoptimized assets found.");
    return 1;
  }
  return 0;
}

process.exitCode = await main();
