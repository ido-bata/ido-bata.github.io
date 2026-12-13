import type { Metadata } from "next";
import { ViewTransition } from "react";
import { Noto_Sans_JP, Zen_Kaku_Gothic_New } from "next/font/google";
import "./globals.css";
import { css } from "@/styled-system/css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import { buildSiteJsonLd } from "@/lib/structured-data";

/**
 * Brand fonts.
 *
 * Each font is registered as a CSS variable on `<html>` and consumed
 * by Panda's `fonts.sans` / `fonts.display` tokens (see
 * `panda.config.mjs`). Keeping the loader here and the consumer in
 * Panda means every component can pick the right face via a token
 * without re-importing next/font.
 *
 *  - Noto Sans JP — body copy (high legibility for mixed JP / Latin)
 *  - Zen Kaku Gothic New — headings (geometric, heavier display voice)
 *
 * `display: "swap"` keeps text visible during font load so the FCP
 * is not blocked by the network round-trip.
 *
 * Material Icons (the icon font) is not in `next/font/google`'s
 * bundled font catalogue, so it is loaded via a CDN `<link>` in
 * `<head>` below. The `.material-icons` class is registered in
 * `panda.config.mjs#globalCss`; ligatures in span text drive the
 * glyph.
 */
const notoSansJP = Noto_Sans_JP({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-noto-sans-jp",
  display: "swap",
});

const zenKakuGothicNew = Zen_Kaku_Gothic_New({
  subsets: ["latin"],
  weight: ["400", "500", "700", "900"],
  variable: "--font-zen-kaku",
  display: "swap",
});

/**
 * Root metadata.
 *
 * - `metadataBase` resolves the relative OGP image paths emitted by the
 *   file-convention `opengraph-image.tsx` files (Issue #24) into
 *   absolute URLs for crawlers.
 * - `title.template` lets every page export just its own title and the
 *   `| ido-bata` suffix is applied centrally.
 * - `openGraph` / `twitter` defaults cascade to all routes; the OGP
 *   images themselves come from `src/app/opengraph-image.tsx` (root
 *   default) and `src/app/blog/[slug]/opengraph-image.tsx` (per-post).
 *   `twitter:card: summary_large_image` makes X/Twitter pick up the same
 *   1200×630 card.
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

/**
 * Inline FOUC-prevention script for theme switching.
 *
 * Runs synchronously in `<head>` before any paint so the page never
 * flashes the wrong colour scheme. Reads the saved preference from
 * `localStorage`, falls back to `prefers-color-scheme`, and writes the
 * resolved theme onto `<html data-theme="...">`. The Panda semantic
 * tokens with the `_darkTheme` / `_lightTheme` conditions then match
 * instantly when CSS is parsed.
 *
 * Kept as a plain string literal (no JSX, no closures) so the bundler
 * ships it verbatim and the browser can execute it without parsing a
 * module graph. `suppressHydrationWarning` on `<html>` silences React's
 * expected mismatch warning when this script mutates the attribute the
 * server originally rendered.
 *
 * The logic mirrors `src/lib/theme.ts` — keep them in sync.
 *
 * See Issue #22.
 */
const themeBootstrapScript = `
(function () {
  try {
    var KEY = 'ido-bata:theme:v1';
    var ATTR = 'data-theme';
    var stored = null;
    try { stored = localStorage.getItem(KEY); } catch (e) { stored = null; }
    var pref = (stored === 'light' || stored === 'dark' || stored === 'system')
      ? stored
      : 'system';
    var systemTheme = (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches)
      ? 'dark'
      : 'light';
    var resolved = pref === 'system' ? systemTheme : pref;
    document.documentElement.setAttribute(ATTR, resolved);
  } catch (e) {
    /* localStorage / matchMedia unavailable — leave the SSR attribute as-is */
  }
})();
`;

/**
 * Skip link — first focusable element on every page.
 *
 * Pinned above the viewport until it receives keyboard focus
 * (`_focusVisible`), then dropped into the top-left corner. It jumps
 * past the header chrome to the page `<main id="main">` (Issue #34).
 */
const skipLinkStyle = css({
  position: "fixed",
  top: "2",
  left: "2",
  paddingInline: "4",
  paddingBlock: "2",
  borderRadius: "md",
  bg: "accent.DEFAULT",
  color: "accent.fg",
  fontSize: "sm",
  fontWeight: "semibold",
  textDecoration: "none",
  transform: "translateY(-200%)",
  _focusVisible: {
    transform: "translateY(0)",
    outline: "2px solid",
    outlineColor: "accent.DEFAULT",
    outlineOffset: "2px",
  },
});

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ja"
      data-theme="light"
      suppressHydrationWarning
      className={`${notoSansJP.variable} ${zenKakuGothicNew.variable}`}
    >
      <head>
        {/* Material Icons is not in next/font/google's bundled font
            catalogue, so it is loaded via a CDN `<link>` in `<head>`
            below. The `.material-icons` class is registered in
            `panda.config.mjs#globalCss`; ligatures in span text drive
            the glyph. */}
        <link rel="stylesheet" href="https://fonts.googleapis.com/icon?family=Material+Icons" />
        {/* RSS feed discovery (Issue #25). The feed itself is prerendered
            by src/app/feed.xml/route.ts at build time. */}
        <link
          rel="alternate"
          type="application/rss+xml"
          title="ido-bata ブログ"
          href="https://ido-bata.github.io/feed.xml"
        />
        <script dangerouslySetInnerHTML={{ __html: themeBootstrapScript }} />
      </head>
      <body>
        {/* Skip link — first focusable element on every page (Issue #34). */}
        <a href="#main" className={skipLinkStyle}>
          本文へスキップ
        </a>
        <Header />
        {/* Route-change view transitions (Issue #39). React's
            <ViewTransition> activates on App Router navigations; the
            reduced-motion rule in globals.css collapses the animation
            for `prefers-reduced-motion: reduce`, and browsers without
            the View Transitions API swap content instantly. */}
        <ViewTransition>{children}</ViewTransition>
        <Footer />
        {/* Site-level Organization + WebSite graph (Issue #27).
            Article-level JSON-LD lives in src/app/blog/[slug]/page.tsx.
            `<` is escaped so a literal `</script>` inside a string can
            never terminate the script element early. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(buildSiteJsonLd()).replace(/</g, "\\u003c"),
          }}
        />
      </body>
    </html>
  );
}
