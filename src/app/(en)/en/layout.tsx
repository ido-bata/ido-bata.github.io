import type { Metadata } from "next";
import type { ReactNode } from "react";
import { HtmlShell } from "@/components/layout/HtmlShell";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { EN_TOP_PATH } from "@/lib/i18n";

/**
 * Root layout for the English tree (Issue #23).
 *
 * Lives in its own route group so it can be a *second root layout* and
 * render `<html lang="en">` — the static export cannot swap the lang
 * attribute per request. Japanese keeps the bare paths as the canonical
 * locale; everything in this group is served under `/en`.
 *
 * Translation scope (this iteration): the shared chrome (header nav /
 * footer / common buttons / a11y labels — `src/lib/i18n.ts`) and the
 * English top page only. Every other content route still exists in
 * Japanese only; the English top page links into it and says so. Full
 * coverage is recorded as backlog in docs/spec/site-expansion-0-6-0.md
 * §B3 実装記録.
 */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "ido-bata is a small Discord community where people bring works-in-progress to move making and development forward.",
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_US",
    url: `${SITE_URL}${EN_TOP_PATH}`,
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function EnglishRootLayout({ children }: { children: ReactNode }) {
  return <HtmlShell locale="en">{children}</HtmlShell>;
}
