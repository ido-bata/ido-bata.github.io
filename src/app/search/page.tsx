import type { Metadata } from "next";
import { css, cx } from "@/styled-system/css";
import { container, grid, section, stack } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { SearchClient } from "./SearchClient";

export const metadata: Metadata = {
  title: "サイト内検索",
  description: "ido-bata コミュニティサイト内のページを検索できます。",
};

/**
 * /search — site-wide search (Pagefind).
 *
 * Layout follows the shared page-opening band (left rail: eyebrow →
 * h1 → lede; right rail: page metadata surface) like /faq and /news.
 *
 * The index is built AFTER `next build` by `scripts/pagefind-index.ts`
 * (wired into `postbuild`), writing to `out/pagefind`. The browser
 * loads `/pagefind/pagefind.js` from the deployed static output — in
 * dev, or if the index step did not run, `SearchClient` renders an
 * explicit "index unavailable" empty state instead of a broken widget.
 *
 * Refs: issue #44, spec docs/spec/site-expansion-0-6-0.md §B2.
 */
export default function SearchPage() {
  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb items={[{ href: "/", label: "ホーム" }, { label: "検索" }]} />

      <section aria-labelledby="search-heading" className={cx(section({ variant: "flow" }))}>
        <div className={cx(grid({ cols: 12, gap: 6 }))}>
          <div className={cx(stack({ gap: 4 }), css({ gridColumn: { base: "1", md: "span 7" } }))}>
            <p
              className={css({
                fontSize: "xs",
                fontWeight: "medium",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "fg.muted",
              })}
            >
              Search
            </p>
            <h1
              id="search-heading"
              className={css({
                fontSize: { base: "3xl", md: "4xl" },
                fontWeight: "bold",
                lineHeight: "tight",
                letterSpacing: "-0.02em",
                color: "fg.DEFAULT",
              })}
            >
              サイト内検索
            </h1>
            <p
              className={css({
                fontSize: "md",
                color: "fg.muted",
                lineHeight: "relaxed",
                maxW: "48ch",
              })}
            >
              このサイトの公開ページ（プロジェクト・チャネル・ルール・お知らせなど）を横断して検索できます。
              検索はブラウザ内で完結し、入力内容はどこにも送信されません。
            </p>
          </div>

          <aside
            aria-label="ページ情報"
            className={cx(
              stack({ gap: 3 }),
              css({
                gridColumn: { base: "1", md: "span 5" },
                bg: "bg.subtle",
                borderRadius: "lg",
                padding: { base: "5", md: "6" },
              }),
            )}
          >
            <p
              className={css({
                fontSize: "xs",
                fontWeight: "medium",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "fg.subtle",
              })}
            >
              ページ情報
            </p>
            <p
              className={css({
                fontSize: "sm",
                color: "fg.muted",
                lineHeight: "relaxed",
                margin: 0,
              })}
            >
              検索インデックスはサイトの静的書き出しからビルド時に生成しています。
              新しいページは次回のリリースから検索対象になります。
            </p>
          </aside>
        </div>
      </section>

      <section aria-label="検索フォーム" className={cx(section({ variant: "tight" }))}>
        <SearchClient />
      </section>
    </main>
  );
}
