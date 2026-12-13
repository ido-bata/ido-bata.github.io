import type { Metadata } from "next";
import type { ReactNode } from "react";
import { HtmlShell } from "@/components/layout/HtmlShell";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

/**
 * Root layout for the Japanese site (the canonical locale).
 *
 * Issue #23 introduced a second root layout for the English tree
 * (`src/app/(en)/en/layout.tsx`): `<html lang>` can only be rendered by
 * a root layout and the static export cannot swap it per request, so
 * the two locales live in two route groups. Japanese keeps the bare
 * paths — every URL under `(site)` is unchanged from before the split.
 *
 * The document shell (fonts, theme bootstrap, chrome, JSON-LD) is
 * shared via `src/components/layout/HtmlShell.tsx`; this file owns the
 * Japanese metadata only.
 */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "ja_JP",
    url: SITE_URL,
    // og:title / og:description are derived per page from `title` /
    // `description` metadata above (template applied), so a blog post
    // unfurls with its own title instead of the site default.
  },
  // Card type only — title / description / image are mirrored from the
  // openGraph metadata (and the file-convention images) per page, so a
  // blog post unfurls with its own title instead of the site default.
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <HtmlShell locale="ja">{children}</HtmlShell>;
}
