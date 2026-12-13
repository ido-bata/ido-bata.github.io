import type { ReactNode } from "react";
import { ViewTransition } from "react";
import { Noto_Sans_JP, Zen_Kaku_Gothic_New } from "next/font/google";
import { css } from "@/styled-system/css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import { Analytics } from "@/components/analytics/Analytics";
import { buildSiteJsonLd } from "@/lib/structured-data";
import { CHROME_COPY, HTML_LANG, type Locale } from "@/lib/i18n";
import "@/app/globals.css";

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

/**
 * Shared document shell for both root layouts (Issue #23).
 *
 * The site has two root layouts — `src/app/(site)/layout.tsx` (Japanese,
 * bare paths, the canonical site) and `src/app/(en)/en/layout.tsx`
 * (English, `/en` subpath) — because `<html lang>` must be rendered by a
 * root layout and the static export cannot switch it per request. Both
 * layouts delegate to this component so the chrome (fonts, theme
 * bootstrap, skip link, header / footer, JSON-LD) cannot drift apart;
 * only `<html lang>` and the copy deck differ.
 *
 * Referrer-Policy meta (Issue #37): GitHub Pages cannot send HTTP
 * response headers, so the policy is declared with the meta-tag fallback.
 * The parts of #37 that genuinely need response headers (CSP, HSTS,
 * Permissions-Policy, X-Content-Type-Options) are recorded as
 * unimplementable on GitHub Pages in docs/spec/site-expansion-0-6-0.md §B3.
 */
export function HtmlShell({ locale, children }: { locale: Locale; children: ReactNode }) {
  const copy = CHROME_COPY[locale];
  return (
    <html
      lang={HTML_LANG[locale]}
      data-theme="light"
      suppressHydrationWarning
      className={`${notoSansJP.variable} ${zenKakuGothicNew.variable}`}
    >
      <head>
        {/* Referrer-Policy via meta tag — GitHub Pages cannot set the
            HTTP header (Issue #37). */}
        <meta name="referrer" content="strict-origin-when-cross-origin" />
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
          {copy.skipLink}
        </a>
        <Header locale={locale} />
        {/* Route-change view transitions (Issue #39). React's
            <ViewTransition> activates on App Router navigations; the
            reduced-motion rule in globals.css collapses the animation
            for `prefers-reduced-motion: reduce`, and browsers without
            the View Transitions API swap content instantly. */}
        <ViewTransition>{children}</ViewTransition>
        <Footer locale={locale} />
        {/* Production-only service worker registration (Issue #61).
            Rendered as a client component so the register() call ships
            only in the production bundle (dev is untouched). */}
        <ServiceWorkerRegister />
        {/* Cookieless page-view analytics (Issue #55, ADR-0006). Fully
            inert unless both NEXT_PUBLIC_ANALYTICS_* build variables are
            set: nothing is rendered, no request is sent, no script tag
            is emitted. See src/components/analytics/Analytics.tsx and
            docs/privacy.md §2 for the privacy contract. */}
        <Analytics />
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
