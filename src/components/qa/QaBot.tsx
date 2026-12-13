"use client";

import { useCallback, useRef, useState } from "react";
import { css, cx } from "@/styled-system/css";
import { button, stack } from "@/styles/recipes";
import { createDefaultAnswerGenerator } from "@/lib/qa/generator-factory";
import { QA_RATE_LIMIT, QA_RATE_WINDOW_MS, SlidingWindowRateLimiter } from "@/lib/qa/rate-limit";
import type { AnswerGenerator, QaAnswer } from "@/lib/qa/types";

/**
 * Q&A bot UI (site-internal, issue #57 — ADR-0005 interim mode).
 *
 * ## Mounting contract (for the coordinator)
 *
 * This component is NOT mounted anywhere by this task. To wire it up
 * (planned for `/faq`), render it inside the page's content flow:
 *
 * ```tsx
 * // src/app/(site)/faq/page.tsx
 * import { QaBot } from "@/components/qa";
 * ...
 * <QaBot />   // inside <main>, after the FAQ list
 * ```
 *
 * Requirements for the mounting site:
 *   - any client component position works (the component is fully
 *     self-contained, `"use client"`, no props required);
 *   - the build must run `bun run qa:index` after `next build`
 *     (wired into `postbuild`) so `/qa-index.json` exists; without it
 *     the component renders the "index unavailable" error state;
 *   - optional prop overrides (`generator`, `rateLimiter`) exist for
 *     tests only — do not pass them from pages.
 *
 * Behavior (ADR-0005 interim contract):
 *   - default build (`NEXT_PUBLIC_QA_ENDPOINT` unset): answers are
 *     produced by `LocalRetrievalAnswerGenerator` from the build-time
 *     index, entirely in the browser. Every answer lists site-internal
 *     source citations; nothing is transmitted anywhere.
 *   - asks are throttled client-side at 10 / 10 minutes (ADR-0005's
 *     server-side limit, mirrored locally; nothing persisted).
 *   - `NEXT_PUBLIC_QA_ENDPOINT` set at build time switches to the
 *     reserved `RemoteLlmAdapter` (future approved LLM mode).
 */

type ViewState =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "answer"; answer: QaAnswer }
  | { kind: "no-result"; answer: QaAnswer }
  | { kind: "rate-limited"; retryAfterSeconds: number }
  | { kind: "error"; reason: "generator" | "index" };

const wrapperStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "4",
  marginTop: "6",
  paddingTop: "6",
  borderTop: "1px solid",
  borderColor: "border.hairline",
});

const formStyle = css({
  display: "flex",
  flexDirection: { base: "column", sm: "row" },
  gap: "2",
});

const inputStyle = css({
  flex: "1",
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
});

const submitStyle = css({
  flexShrink: 0,
});

const noteStyle = css({
  fontSize: "sm",
  color: "fg.muted",
  lineHeight: "relaxed",
});

const statusStyle = css({
  fontSize: "md",
  lineHeight: "relaxed",
  color: "fg.DEFAULT",
});

const sourceListStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "3",
  listStyle: "none",
  padding: "4",
  margin: "0",
  bg: "bg.subtle",
  borderRadius: "lg",
});

export interface QaBotProps {
  /** Generator override (tests). Default: `createDefaultAnswerGenerator()`. */
  readonly generator?: AnswerGenerator;
  /** Rate limiter override (tests). Default: 10 asks / 10 minutes. */
  readonly rateLimiter?: SlidingWindowRateLimiter;
}

function isSiteInternalUrl(url: string): boolean {
  return url.startsWith("/");
}

export function QaBot({ generator, rateLimiter }: QaBotProps) {
  const generatorRef = useRef<AnswerGenerator | undefined>(generator);
  generatorRef.current ??= createDefaultAnswerGenerator();
  const limiterRef = useRef<SlidingWindowRateLimiter | undefined>(rateLimiter);
  limiterRef.current ??= new SlidingWindowRateLimiter({
    limit: QA_RATE_LIMIT,
    windowMs: QA_RATE_WINDOW_MS,
  });

  const [query, setQuery] = useState("");
  const [view, setView] = useState<ViewState>({ kind: "idle" });

  const onSubmit = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const trimmed = query.trim();
      if (trimmed.length === 0) return;

      // The limiter is initialized during render (`??=` above), so it is
      // always present by the time a submit callback runs. The non-null
      // assertion is type-only: TS cannot track ref mutation across closures.
      const attempt = limiterRef.current!.tryAcquire();
      if (!attempt.allowed) {
        setView({ kind: "rate-limited", retryAfterSeconds: attempt.retryAfterSeconds });
        return;
      }

      setView({ kind: "loading" });
      const activeGenerator = generatorRef.current ?? createDefaultAnswerGenerator();
      try {
        const answer = await activeGenerator.generate(trimmed);
        setView(
          answer.status === "answer" ? { kind: "answer", answer } : { kind: "no-result", answer },
        );
      } catch (error: unknown) {
        setView({
          kind: "error",
          reason: error instanceof Error && error.name === "QaIndexError" ? "index" : "generator",
        });
      }
    },
    [query],
  );

  const busy = view.kind === "loading";

  return (
    <section aria-label="サイト内Q&A" className={cx(wrapperStyle)}>
      <form onSubmit={onSubmit} className={cx(formStyle)}>
        <input
          type="text"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
          }}
          placeholder="サイトについて質問（例: 参加方法は？）"
          aria-label="質問を入力"
          disabled={busy}
          className={cx(inputStyle)}
        />
        <button
          type="submit"
          disabled={busy || query.trim().length === 0}
          className={cx(button({ variant: "solid", size: "lg" }), submitStyle)}
        >
          {busy ? "検索中…" : "質問する"}
        </button>
      </form>

      <div role="status" aria-live="polite" className={cx(stack({ gap: 3 }))}>
        {view.kind === "idle" ? (
          <p className={cx(noteStyle)}>
            サイト内の公開ページから回答を探します。入力内容はどこにも送信されません。
          </p>
        ) : null}

        {view.kind === "loading" ? (
          <p className={cx(noteStyle)}>サイト内の公開ページを検索しています…</p>
        ) : null}

        {view.kind === "rate-limited" ? (
          <p className={cx(noteStyle)}>
            質問の回数が多すぎます。しばらく待ってから（約{view.retryAfterSeconds}
            秒後）再試行してください。
          </p>
        ) : null}

        {view.kind === "error" ? (
          <p className={cx(noteStyle)}>
            {view.reason === "index"
              ? "Q&Aインデックスを読み込めませんでした。サイトがデプロイ済みでない場合（ローカルの開発サーバなど）は、`bun run build` 後の静的書き出しでご利用ください。"
              : "エラーが発生しました。しばらく待ってからもう一度お試しください。"}
          </p>
        ) : null}

        {view.kind === "answer" || view.kind === "no-result" ? (
          <div className={cx(stack({ gap: 3 }))}>
            <p className={cx(statusStyle)}>{view.answer.summary}</p>
            {view.answer.sources.length > 0 ? (
              <ul className={cx(sourceListStyle)}>
                {view.answer.sources.map((source) => (
                  <li key={`${source.url}-${source.heading ?? ""}`}>
                    {isSiteInternalUrl(source.url) ? (
                      <a
                        href={source.url}
                        className={css({
                          fontSize: "sm",
                          fontWeight: "medium",
                          color: "fg.DEFAULT",
                          textDecoration: "none",
                          _hover: { textDecoration: "underline" },
                        })}
                      >
                        {source.heading !== undefined && source.heading.length > 0
                          ? `${source.title} — ${source.heading}`
                          : source.title}
                      </a>
                    ) : (
                      <span className={css({ fontSize: "sm", color: "fg.muted" })}>
                        {source.title}
                      </span>
                    )}
                    <p
                      className={css({
                        fontSize: "sm",
                        color: "fg.muted",
                        lineHeight: "relaxed",
                        marginTop: "1",
                      })}
                    >
                      {source.snippet}
                    </p>
                  </li>
                ))}
              </ul>
            ) : null}
            <p className={cx(noteStyle)}>
              {view.answer.mode === "local-retrieval"
                ? "この回答はサイト内の公開ページの検索結果です（AIによる生成ではありません）。"
                : "この回答は承認済みのQ&Aエンドポイントから取得されています。"}
            </p>
          </div>
        ) : null}
      </div>
    </section>
  );
}
