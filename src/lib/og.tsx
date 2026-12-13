/**
 * Shared building blocks for the file-convention OGP images
 * (`src/app/opengraph-image.tsx`, `src/app/blog/[slug]/opengraph-image.tsx`).
 *
 * Approach (Issue #24): Next.js App Router metadata file conventions.
 * `opengraph-image.tsx` files are Route Handlers that run at build time
 * and are prerendered to static PNGs by `output: "export"` — the
 * documented pattern in
 * node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/
 * 01-metadata/opengraph-image.md. No runtime server is involved, so this
 * is compatible with GitHub Pages.
 *
 * Rendering uses `next/og` (`ImageResponse` → Satori + resvg). Satori has
 * no bundled font with Japanese glyphs, so we load Noto Sans JP at build
 * time: the project already fetches Google Fonts at build via
 * `next/font/google` (see `src/app/layout.tsx`), so this introduces no
 * new build-time network dependency. If the fetch fails (offline build,
 * blocked egress) the card degrades to the Latin default font instead of
 * breaking the build — Japanese text would render as tofu in that case,
 * which is visible in the built PNG and therefore discoverable.
 */

import { readFile } from "node:fs/promises";
import path from "node:path";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/site";

/** OGP image canvas size (px). 1200×630 is the standard large card size. */
export const OG_IMAGE_SIZE = { width: 1200, height: 630 } as const;

/** Discord blurple — the brand colour used by the manifest / app icon. */
const BRAND_BG = "#5865F2";
const BRAND_BG_DARK = "#3c45a5";
const TEXT_PRIMARY = "#ffffff";
const TEXT_SECONDARY = "rgba(255, 255, 255, 0.78)";

/** Font family name registered with Satori for the loaded Noto Sans JP. */
const OG_FONT_FAMILY = "og-noto-sans-jp";

type FontData = { name: string; data: ArrayBuffer; weight: 400 | 700; style: "normal" };

const fontCache = new Map<number, ArrayBuffer | null>();

/**
 * Fetch a Noto Sans JP TTF for the given weight.
 *
 * Google's css2 API serves TTF URLs when the client does not advertise
 * WOFF2 support, so request the CSS with a curl-style User-Agent and
 * extract the `url(...)` of the `truetype` source. Results are cached
 * per module instance so the two `opengraph-image.tsx` files that run in
 * the same build fetch at most once per weight.
 */
export async function loadOgFont(weight: 400 | 700): Promise<FontData | null> {
  if (fontCache.has(weight)) {
    const cached = fontCache.get(weight);
    return cached ? { name: OG_FONT_FAMILY, data: cached, weight, style: "normal" } : null;
  }

  try {
    const cssUrl = `https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@${weight}&display=swap`;
    const css = await fetch(cssUrl, {
      // A non-browser UA makes Google Fonts serve TTF instead of WOFF2
      // (Satori cannot read WOFF2).
      headers: { "User-Agent": "curl/8.5.0" },
    }).then((res) => {
      if (!res.ok) throw new Error(`css2 request failed: ${res.status}`);
      return res.text();
    });

    const ttfUrl = /url\((https:[^)]+\.ttf)\)/.exec(css)?.[1];
    if (!ttfUrl) throw new Error("css2 response contains no TTF url");

    const data = await fetch(ttfUrl).then((res) => {
      if (!res.ok) throw new Error(`font download failed: ${res.status}`);
      return res.arrayBuffer();
    });

    fontCache.set(weight, data);
    return { name: OG_FONT_FAMILY, data, weight, style: "normal" };
  } catch {
    // Degraded build (no egress): cache the failure and fall back to
    // Satori's bundled Latin default. See module docblock.
    fontCache.set(weight, null);
    return null;
  }
}

/** Load the 400 + 700 faces together; used for wordmark vs. body copy. */
export async function loadOgFonts(): Promise<FontData[]> {
  const [regular, bold] = await Promise.all([loadOgFont(400), loadOgFont(700)]);
  return [regular, bold].filter((font): font is FontData => font !== null);
}

/** Base64 data URI of the brand mark, for Satori `<img src>`. */
export async function loadBrandIconDataUri(): Promise<string> {
  const bytes = await readFile(path.join(process.cwd(), "public", "ido-bata-icon.jpg"));
  return `data:image/jpeg;base64,${bytes.toString("base64")}`;
}

/** Truncate a long page title so it always fits the 1200×630 card. */
export function truncateOgTitle(title: string, maxChars = 40): string {
  const normalized = title.trim();
  if (normalized.length <= maxChars) return normalized;
  return `${normalized.slice(0, maxChars - 1)}…`;
}

export interface OgCardProps {
  /** Japanese page title. Omitted for the site-default card. */
  title?: string;
}

/**
 * The card itself: brand band (icon + site name) top-left, big message
 * centre-left, tagline bottom. Plain inline styles only — Satori
 * supports a subset of CSS and no Panda utilities.
 */
export async function OgCard({ title }: OgCardProps) {
  const icon = await loadBrandIconDataUri();
  const display = title ? truncateOgTitle(title) : SITE_TAGLINE;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "64px 72px",
        backgroundImage: `linear-gradient(135deg, ${BRAND_BG} 0%, ${BRAND_BG_DARK} 100%)`,
        color: TEXT_PRIMARY,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- Satori canvas, not a web page; alt is meaningless in an image render */}
        <img src={icon} alt="" width={88} height={88} style={{ borderRadius: "44px" }} />
        <span style={{ fontSize: 44, fontWeight: 700, letterSpacing: "-0.02em" }}>{SITE_NAME}</span>
      </div>

      <div
        style={{
          display: "flex",
          fontSize: title ? 72 : 56,
          fontWeight: 700,
          lineHeight: 1.25,
          letterSpacing: "-0.02em",
        }}
      >
        {display}
      </div>

      <div style={{ display: "flex", fontSize: 30, color: TEXT_SECONDARY }}>
        {title ? SITE_TAGLINE : "ido-bata.github.io"}
      </div>
    </div>
  );
}
