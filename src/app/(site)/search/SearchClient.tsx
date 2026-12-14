"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { css, cx } from "@/styled-system/css";
import { stack } from "@/styles/recipes";

/**
 * Pagefind search UI (client-only).
 *
 * Pagefind runs entirely in the browser: the index is generated after
 * `next build` (see `scripts/pagefind-index.ts`) into `out/pagefind`,
 * and this component loads `/pagefind/pagefind.js` at runtime. The
 * script cannot be bundled by Next (it only exists in the build
 * output), so it is injected via a `<script>` tag — the documented
 * usage for bundler-less Pagefind deployments.
 *
 * States:
 *   - `loading`: script tag in flight (also the SSR markup).
 *   - `unavailable`: `/pagefind/pagefind.js` missing — happens in dev
 *     (`next dev` serves no build output) or when the index step did
 *     not run. Renders an explicit empty state, never a broken widget.
 *   - `ready`: searches are wired to the input (300 ms debounce).
 *
 * Refs: https://pagefind.app/docs/ (JS API: `pagefind.search()`).
 */

type PagefindResult = {
  data: () => Promise<{
    url: string;
    meta?: { title?: string };
    excerpt: string;
  }>;
};

type PagefindApi = {
  search: (query: string) => Promise<{ results: PagefindResult[] }>;
};

type SearchHit = {
  url: string;
  title: string;
  excerpt: string;
};

type Status = "loading" | "ready" | "unavailable";

/**
 * Localized labels of the search widget (Issue #23).
 *
 * The widget itself (input, debounced pagefind queries, result list) is
 * shared between the locales; only these strings differ. The Japanese
 * default keeps the ja page rendering byte-identical, and the en page
 * passes `SEARCH_CLIENT_EN` (`src/content/i18n/search.en.ts`) around
 * the *same* pagefind index.
 */
export interface SearchClientCopy {
  /** `placeholder` of the search input. */
  placeholder: string;
  /** `aria-label` of the search input. */
  inputAriaLabel: string;
  /** Status line while the pagefind script loads. */
  loading: string;
  /** Status line while the query is empty. */
  idleHint: string;
  /**
   * Template for a result count. `{count}` is replaced with the number —
   * a plain string (not a function) because this copy crosses the RSC
   * serialization boundary when the en page passes it as a prop.
   */
  resultCountTemplate: string;
  /**
   * "Index unavailable" empty state, split around the inline
   * `bun run build` code fragment.
   */
  unavailable: { before: string; after: string };
}

const SEARCH_CLIENT_JA: SearchClientCopy = {
  placeholder: "サイト内を検索",
  inputAriaLabel: "サイト内検索",
  loading: "検索を読み込んでいます…",
  idleHint: "キーワードを入力して、サイト内のページを検索できます。",
  resultCountTemplate: "{count}件の結果",
  unavailable: {
    before:
      "検索インデックスを読み込めませんでした。サイトがデプロイ済みでない場合（ローカルの開発サーバなど）、",
    after: "後に生成される静的書き出しからご利用ください。",
  },
};

const listStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "4",
  listStyle: "none",
  padding: 0,
  margin: 0,
});

export function SearchClient({
  copy = SEARCH_CLIENT_JA,
}: {
  /** Localized labels; omit for the Japanese rendering (Issue #23). */
  copy?: SearchClientCopy;
}) {
  const [status, setStatus] = useState<Status>("loading");
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [resultCount, setResultCount] = useState<number | null>(null);
  const pagefindRef = useRef<PagefindApi | null>(null);
  const debounceRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    // Pagefind's pagefind.js is a pure ES module (it uses `import.meta`)
    // and exposes no global, so load it with a runtime `import()` inside
    // an inline module script and stash the module on `window.pagefind`.
    // The specifier is assembled at runtime so neither webpack nor
    // Turbopack tries to resolve it at build time.
    const loader = document.createElement("script");
    loader.type = "module";
    loader.textContent = [
      "try {",
      "  const pagefind = await import('/pagefind/pagefind.js');",
      "  window.pagefind = pagefind;",
      "  window.dispatchEvent(new Event('pagefind:ready'));",
      "} catch {",
      "  window.dispatchEvent(new Event('pagefind:error'));",
      "}",
    ].join("\n");
    const onReady = () => {
      const api = (window as { pagefind?: PagefindApi }).pagefind;
      if (api) pagefindRef.current = api;
      setStatus("ready");
    };
    const onError = () => setStatus("unavailable");
    window.addEventListener("pagefind:ready", onReady);
    window.addEventListener("pagefind:error", onError);
    // Defensive timeout in case neither event ever fires.
    const timeout = window.setTimeout(() => {
      setStatus((current) => (current === "loading" ? "unavailable" : current));
    }, 8000);
    document.body.appendChild(loader);
    return () => {
      window.removeEventListener("pagefind:ready", onReady);
      window.removeEventListener("pagefind:error", onError);
      window.clearTimeout(timeout);
      loader.remove();
    };
  }, []);

  const runSearch = useCallback(async (rawQuery: string) => {
    const api = pagefindRef.current;
    if (!api) return;
    const trimmed = rawQuery.trim();
    if (trimmed.length === 0) {
      setHits([]);
      setResultCount(null);
      return;
    }
    try {
      const response = await api.search(trimmed);
      const data = await Promise.all(response.results.map((result) => result.data()));
      setHits(
        data.map((item) => ({
          url: item.url,
          title: item.meta?.title ?? item.url,
          excerpt: item.excerpt,
        })),
      );
      setResultCount(response.results.length);
    } catch {
      setHits([]);
      setResultCount(0);
    }
  }, []);

  const onQueryChange = useCallback(
    (value: string) => {
      setQuery(value);
      if (debounceRef.current !== undefined) window.clearTimeout(debounceRef.current);
      debounceRef.current = window.setTimeout(() => {
        void runSearch(value);
      }, 300);
    },
    [runSearch],
  );

  if (status === "unavailable") {
    return (
      <p
        role="status"
        className={cx(
          stack({ gap: 2 }),
          css({ fontSize: "md", color: "fg.muted", lineHeight: "relaxed" }),
        )}
      >
        {copy.unavailable.before}
        <code className={css({ fontFamily: "mono" })}>bun run build</code> {copy.unavailable.after}
      </p>
    );
  }

  return (
    <div className={cx(stack({ gap: 5 }))}>
      <input
        type="search"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        placeholder={copy.placeholder}
        aria-label={copy.inputAriaLabel}
        aria-disabled={status === "loading"}
        disabled={status === "loading"}
        className={css({
          width: "100%",
          height: "12",
          paddingX: "5",
          fontSize: "md",
          color: "fg.DEFAULT",
          bg: "bg.canvas",
          border: "1px solid",
          borderColor: "border",
          borderRadius: "lg",
          _placeholder: { color: "fg.subtle" },
          _focusVisible: {
            outline: "2px solid",
            outlineColor: "accent.DEFAULT",
            outlineOffset: "1px",
          },
        })}
      />

      <p
        role="status"
        aria-live="polite"
        className={css({ fontSize: "sm", color: "fg.muted", minHeight: "5" })}
      >
        {status === "loading"
          ? copy.loading
          : resultCount === null
            ? copy.idleHint
            : copy.resultCountTemplate.replace("{count}", String(resultCount))}
      </p>

      {hits.length > 0 ? (
        <ul className={listStyle}>
          {hits.map((hit) => (
            <li
              key={hit.url}
              className={css({
                paddingY: "4",
                borderBottom: "1px solid",
                borderColor: "border.hairline",
                _last: { borderBottom: "none" },
              })}
            >
              <a
                href={hit.url}
                className={css({
                  display: "block",
                  fontSize: "md",
                  fontWeight: "medium",
                  color: "fg.DEFAULT",
                  textDecoration: "none",
                  _hover: { textDecoration: "underline" },
                })}
              >
                {hit.title}
              </a>
              <p
                className={css({
                  fontSize: "sm",
                  color: "fg.muted",
                  lineHeight: "relaxed",
                  marginTop: "1",
                })}
                // Pagefind returns sanitized HTML with `<mark>` highlights.
                dangerouslySetInnerHTML={{ __html: hit.excerpt }}
              />
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
