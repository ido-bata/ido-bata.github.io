import type { Metadata } from "next";
import { NotFoundContent } from "@/components/NotFoundContent";
import { HtmlShell } from "@/components/layout/HtmlShell";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "404 — ページが見つかりません",
  description: "お探しのページは見つかりませんでした。",
  robots: { index: false, follow: false },
};

/**
 * Global 404 (Issue #170 / #23 機構変更).
 *
 * With two root layouts (`(site)` ja + `(en)` en) there is no single
 * root layout for Next to compose a route-level `not-found.tsx` from,
 * so the global 404 uses the `global-not-found` convention: this file
 * must render a **full HTML document** (including `<html>`) and is
 * emitted directly by the static export. The document shell is the same
 * `HtmlShell` the real pages use, so the 404 page keeps the theme
 * bootstrap, fonts and chrome. Japanese copy is used because the ja
 * locale is the site default (`x-default`).
 */
export default function GlobalNotFound() {
  return (
    <HtmlShell locale="ja">
      <NotFoundContent />
    </HtmlShell>
  );
}
