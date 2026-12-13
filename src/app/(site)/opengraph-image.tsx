import { ImageResponse } from "next/og";
import { OG_IMAGE_SIZE, OgCard, loadOgFonts } from "@/lib/og";

/**
 * Site-default OGP image, generated at build time (Issue #24).
 *
 * File-convention metadata image for the root segment: Next.js
 * prerenders it to a static PNG and injects the `og:image` /
 * `twitter:image` tags for the root route **and every child route that
 * does not override it** — so every public page ships an OGP image with
 * zero per-page wiring. The blog post detail pages override this with
 * their own per-post card
 * (`src/app/blog/[slug]/opengraph-image.tsx`).
 *
 * Static export compatibility: this is a build-time Route Handler, so
 * `output: "export"` writes the PNG into `out/` verbatim. See
 * node_modules/next/dist/docs/01-app/03-api-reference/
 * 03-file-conventions/01-metadata/opengraph-image.md.
 */

export const alt = "ido-bata — つくる途中を持ち寄り、制作や開発を前へ進めるDiscordサーバー";
export const size = OG_IMAGE_SIZE;
export const contentType = "image/png";

export const dynamic = "force-static";

export default async function OpengraphImage() {
  return new ImageResponse(<OgCard />, {
    ...size,
    fonts: await loadOgFonts(),
  });
}
