import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { Breadcrumb } from "@/components/ui/breadcrumb";
import { EventCard } from "@/components/EventCard";
import { DiscordJoinButton } from "@/components/DiscordJoinButton";
import { ThemeToggle } from "@/components/ThemeToggle";
import { BlogPager } from "@/components/blog/blog-pager";
import { NotFoundContent } from "@/components/NotFoundContent";
import { Analytics } from "@/components/analytics/Analytics";
import { SITE_LINKS } from "@/content/nav";
import { DISCORD_INVITE } from "@/lib/env";
// `src/content/events.ts` ships empty by policy ("Do NOT fabricate entries"),
// so the catalog sample reuses the canonical component fixture that Issue #32
// created for exactly this purpose. Clearly labeled as fixture data below.
import { eventsFixture } from "../../tests/fixtures/events";

/**
 * Minimal server-side component catalog (Issue #41).
 *
 * A pure module (no I/O) that renders the site's core presentational
 * components to static HTML via `react-dom/server`. `scripts/catalog.ts`
 * is a thin CLI wrapper that writes the output to `.catalog-out/`; unit
 * tests import the pure functions directly.
 *
 * Refs: docs/spec/backlog-ledger-0-6-0.md (#41), src/catalog/README.md
 */

export type CatalogEntry = {
  /** URL / file slug for the generated page, e.g. `breadcrumb`. */
  id: string;
  /** Component display name, e.g. `Breadcrumb`. */
  name: string;
  /** Source module path (provenance of the rendered component). */
  source: string;
  /** Provenance of the sample data (fixture / content module). */
  sampleData: string;
  /** Extra note shown on the entry page (e.g. inert components). */
  note?: string;
  /** The rendered example element. */
  element: ReactElement;
};

/**
 * Placeholder href for external-URL props whose real value is
 * env-configured (`NEXT_PUBLIC_DISCORD_INVITE`). The catalog runs with
 * external services UNCONFIGURED, so this documents the unconfigured
 * state instead of pointing at a real invite.
 */
const UNCONFIGURED_EXTERNAL_HREF = "https://discord.example/unconfigured";

/**
 * A mid-page breadcrumb sampled from real navigation data
 * (`SITE_LINKS` in `src/content/nav.ts`) — the same route/label pair
 * a blog detail page mounts.
 */
const breadcrumbItems = [
  { href: "/", label: "ホーム" },
  (() => {
    const blog = SITE_LINKS.find((link) => link.href === "/blog");
    if (!blog) throw new Error("/blog route missing from src/content/nav.ts");
    return { href: blog.href, label: blog.label };
  })(),
  { label: "サンプル記事" },
];

export const CATALOG_ENTRIES: readonly CatalogEntry[] = [
  {
    id: "breadcrumb",
    name: "Breadcrumb",
    source: "src/components/ui/breadcrumb.tsx",
    sampleData: "src/content/nav.ts (`SITE_LINKS`) + NotFoundContent の実利用例",
    element: <Breadcrumb items={breadcrumbItems} />,
  },
  {
    id: "event-card",
    name: "EventCard",
    source: "src/components/EventCard.tsx",
    sampleData:
      "tests/fixtures/events.ts の eventsFixture[0]（実イベントはまだ 0 件のため fixture を明示的に使用）",
    element: <EventCard event={eventsFixture[0]} />,
  },
  {
    id: "discord-join-button",
    name: "DiscordJoinButton",
    source: "src/components/DiscordJoinButton.tsx",
    sampleData: "src/lib/env.ts の DISCORD_INVITE（未設定なら placeholder href を明示して使用）",
    element: <DiscordJoinButton href={DISCORD_INVITE ?? UNCONFIGURED_EXTERNAL_HREF} />,
  },
  {
    id: "theme-toggle",
    name: "ThemeToggle",
    source: "src/components/ThemeToggle.tsx",
    sampleData: "props なし（初期状態は server snapshot = system）",
    element: <ThemeToggle />,
  },
  {
    id: "blog-pager",
    name: "BlogPager",
    source: "src/components/blog/blog-pager.tsx",
    sampleData: "props: page=2 / totalPages=3（前後リンク両方が有効な中間ページ）",
    element: <BlogPager page={2} totalPages={3} />,
  },
  {
    id: "not-found-content",
    name: "NotFoundContent",
    source: "src/components/NotFoundContent.tsx",
    sampleData: "props なし（404 ページ本文をそのまま描画）",
    element: <NotFoundContent />,
  },
  {
    id: "analytics",
    name: "Analytics",
    source: "src/components/analytics/Analytics.tsx",
    sampleData: "props なし（NEXT_PUBLIC_ANALYTICS_* 未設定）",
    note: "analytics-inert check: 未設定では何もレンダリングしないこと（ADR-0006）。この項目は出力が空文字列であることが期待値。",
    element: <Analytics />,
  },
];

/** Rendered output for one catalog entry. */
export type CatalogRender = {
  id: string;
  name: string;
  /** `renderToStaticMarkup` body (no shell) — what tests assert against. */
  body: string;
  /** Full standalone HTML document for the entry page. */
  html: string;
};

const BASE_CSS = `
  :root { color-scheme: light dark; }
  body { margin: 0; padding: 2rem; font-family: system-ui, sans-serif; line-height: 1.6; }
  .entry-note { font-size: 0.875rem; color: #555; margin: 0 0 1.5rem; }
  .entry-note code { background: #f4f4f5; padding: 0 0.25rem; border-radius: 4px; }
  .example { max-width: 48rem; }
`;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function entryPageHtml(entry: CatalogEntry, body: string): string {
  const note = entry.note ? `<p class="entry-note">${escapeHtml(entry.note)}</p>` : "";
  return `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Catalog: ${escapeHtml(entry.name)}</title>
<style>${BASE_CSS}</style>
</head>
<body>
<h1>${escapeHtml(entry.name)}</h1>
<p class="entry-note">source: <code>${escapeHtml(entry.source)}</code> / sample: ${escapeHtml(entry.sampleData)}</p>
${note}
<p class="entry-note">注意: PandaCSS のスタイルは PostCSS で別途ビルドされるため、このカタログはマークアップ構造の確認用です（配色・余白は反映されません）。見た目の確認は <code>bun run dev</code> で行ってください。</p>
<div class="example">
${body}
</div>
</body>
</html>
`;
}

function indexPageHtml(entries: readonly CatalogRender[]): string {
  const items = entries
    .map((entry) => `<li><a href="./${entry.id}.html">${escapeHtml(entry.name)}</a></li>`)
    .join("\n");
  return `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Component Catalog</title>
<style>${BASE_CSS}</style>
</head>
<body>
<h1>Component Catalog</h1>
<p class="entry-note">bun run catalog が生成した静的カタログ (Issue #41)。</p>
<ul>
${items}
</ul>
</body>
</html>
`;
}

/**
 * Render every entry with `renderToStaticMarkup` and wrap each result in
 * a standalone HTML document. Pure (no filesystem access) so both the CLI
 * script and unit tests consume it directly.
 */
export function renderCatalogEntries(
  entries: readonly CatalogEntry[] = CATALOG_ENTRIES,
): CatalogRender[] {
  return entries.map((entry) => {
    const body = renderToStaticMarkup(entry.element);
    return {
      id: entry.id,
      name: entry.name,
      body,
      html: entryPageHtml(entry, body),
    };
  });
}

/** Render the index page listing every entry. */
export function renderCatalogIndex(renders: readonly CatalogRender[]): string {
  return indexPageHtml(renders);
}
