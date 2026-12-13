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
 * English coverage: the top page plus the common public info pages
 * (about / projects / faq / events / contact / channels / links /
 * community rules). The remaining content routes (activity details,
 * members, showcase, blog posts) are Japanese-only; the language
 * switcher and the hreflang alternates only ever point at pages that
 * actually exist (see `src/lib/i18n.ts`, the locale route contract).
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
