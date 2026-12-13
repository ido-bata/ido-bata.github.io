---
title: "サイト内 Q&A ボットの外部サービス境界 (edge function + 公開 docs RAG)"
adr_id: "0005"
status: "Proposed (remote LLM mode は v0.6.0 scope 外 — issue #172) / 一部実装 (クライアント完結 Q&A)"
date: "2026-12-13"
deciders: ["samuido"]
---

> **Scope decision (issue #172, 2026-12-13)**: v0.6.0 は GitHub Pages 単体の
> 静的サイトとして完成させる。本 ADR の remote LLM mode (remote/LLM
> endpoint・Workers RAG) は外部ランタイム・課金・secret を公開条件にしないため
> v0.6.0 の scope 外。**v0.6.0 で出荷されるのはクライアント完結 Q&A
> (`QaBot` + `LocalRetrievalAnswerGenerator` + build-time `qa-index.json`)。**
> サーバー契約の実装 (Hono) は Git 履歴 (commit `19278f6`) から取得可能。
> 出典の index 照合・出典常時表示・rate limit はクライアント側 Q&A にも適用済み。

# Context

Issue #57 は Discord メンバーが FAQ をその場で質問できるサイト内 Q&A ボット
(軽量 RAG) を要求する。本サイトは静的 export なので推論・検索はいずれも
外部 runtime で動かす必要がある。LLM API は課金・rate limit・入力データ
(プロンプトログ) の扱いを伴うため、静的サイトの制約だけでなくコストと
プライバシーの承認 boundary がある。

# Decision

Q&A ボットは「edge function 1 本 + 公開 docs だけをインデックス元とする
最小 RAG」を境界とする。実装は承認後に限る。

## 境界 (target architecture)

```text
browser (静的 export)
  └─ POST /qa → Cloudflare Workers (ADR-0004 と同一 Workers プロジェクト)
       ├─ rate limit: IP 単位 (Workers KV / Durable Object counter,
       │   例: 10 req / 10 min / IP)。超過は 429 + 「しばらく待ってから
       │   再試行」表示
       ├─ retrieval: 事前生成インデックス (pagefind index 相当の公開
       │   コンテンツ) を read-only 参照
       ├─ generation: LLM API 呼び出し。system prompt は「公開 docs の
       │   内容のみから回答し、出典 URL を添える。Discord 非公開情報・
       │   個人データには回答しない」
       └─ 入力/出力は保管しない (ログは rate limit counter のみ)
```

- インデックス元は **公開 docs のみ** (`/about`、`/rules`、`/faq`、blog など
  静的 export に含まれるページ)。pagefind の build 産物 (out/) を再利用し、
  メンバー限定・未公開情報は決してインデックスしない
- LLM API key は Workers secrets のみに置く。フロント・リポジトリには置かない
- 課金上限 (例: 月額上限、abuse 検知時の自動停止) を設定してから有効化する

## 暫定決定 (Interim, issue #57 — 2026-12-13): クライアント完結の検索回答を Q&A の暫定経路とする

本 ADR の本決定 (edge function + LLM) は未承認のため、承認前の暫定 Q&A
経路として **LLM を使わないクライアント完結の検索回答コンポーネントを実装する**。
当初の暫定契約は既存の `/search` ページ (Pagefind クライアント完結検索) だったが、
Issue #57 の実装で専用コンポーネントに置き換わった。`/search` は通常のサイト内
検索として並存し、Q&A が答えられない場合の導線としても使う。
本決定セクションは LLM 承認後に本決定へ置き換えられるまで有効。

### 実装済みの暫定契約 (issue #57 実装 — 本決定が承認されるまでの暫定モード)

- **Q&A UI**: `src/components/qa/QaBot.tsx` (`"use client"`)。質問入力、
  loading / error / empty 各状態、出典表示を持つ。この実装タスクでは
  **どのページにもマウントしない** (ページへの配線はコーディネーターが
  `/faq` に対して行う。マウント契約はコンポーネント先頭のコメント)
- **インデックス**: `scripts/qa-index.ts` が `postbuild` で `out/` 内の
  公開ページ HTML から `<main>` 内容のみを抽出し、静的アセット
  `out/qa-index.json` を生成する。ソースリストと除外条件
  (`header, footer, nav, [data-pagefind-ignore]`) は
  `scripts/pagefind-index.ts` と同一。`out/` はデプロイされる静的
  書き出しそのものなので、「公開 docs のみ」境界は構成的に成立する
  (メンバー限定・未公開情報はそもそも `out/` に存在しない)
- **回答生成**: `AnswerGenerator` インターフェース
  (`src/lib/qa/types.ts`) の下に2実装がある。
  既定は `LocalRetrievalAnswerGenerator`
  (`src/lib/qa/local-generator.ts`) — ブラウザ内でインデックスを検索し、
  上位チャンクの抽出型回答 + 出典リンク (常に対象サイト内部 URL) を返す。
  LLM は不使用で、回答文はインデックス済み公開テキストの部分文字列のみ
- **env 契約**: `NEXT_PUBLIC_QA_ENDPOINT` (`src/lib/qa/env.ts`)。
  未設定 (既定) の場合、UI は local retrieval のみを使用し、質問・入力は
  **どこにも送信されず**、サードパーティ script も読まない。
  同一オリジンの `/qa-index.json` 取得以外の network 呼び出しは存在しない。
  設定された場合のみ `RemoteLlmAdapter`
  (`src/lib/qa/remote-llm-adapter.ts`) が有効になり、承認済み Workers
  endpoint への POST のみを行う (LLM API key はクライアントに置かない)。
  `https://` 以外の endpoint 値は未設定扱い
- **rate limit**: 本決定のサーバー側上限 (10 req / 10 min / IP) を
  クライアント側でミラーする (`src/lib/qa/rate-limit.ts`)。超過時は
  「しばらく待ってから再試行」表示。保持データなし (永続化しない)
- **テスト**: 単体テスト (`src/lib/qa/*.test.ts`,
  `src/components/qa/QaBot.test.tsx`) が、fixture に対する検索精度、
  出典リンクの存在とサイト内部限定、rate limit、error handling、
  未設定時の non-active 性 (外部 fetch なし) を検証する

暫定モードの限界: LLM による回答生成がないため「その場で聞ける」要件は
完全には満たさない。回答は検索による抽出のみで、質問がインデックスに
見つからない場合は `/search` と `/contact`、Discord CTA に導線を委ねる。

## 承認が必要な操作 (無断実行しない)

| 操作                                          | 承認者  |
| --------------------------------------------- | ------- |
| LLM API の選定とアカウント・課金設定          | samuido |
| Workers 利用 (ADR-0004 と同一 boundary)       | samuido |
| 入力プロンプトの取り扱い (ログ無し方針の確認) | samuido |

## 実装可能範囲 (承認後)

1. `/qa` UI (静的側)。コンポーネント本体は暫定モードとして実装済み
   (`src/components/qa/QaBot.tsx`)。承認後は `RemoteLlmAdapter` への
   切り替えと、LLM モードであることの明示表示を追加する
2. Workers の RAG endpoint (retrieval + generation + rate limit) —
   **コード実装済み** (下記「実装済みサーバー契約」)。deploy は未実施
3. インデックス生成の build 統合 (pagefind index の再利用) — 済み
   (`scripts/qa-index.ts`)
4. rate limit / 429 / 出典表示の e2e

## 実装済みサーバー契約 (issue #57 サーバー実装 — 2026-12-13)

`server/src/qa/` に Hono 製の Q&A endpoint を実装した。コードは完成し
ローカル検証済みだが、**deploy・LLM 有効化は未実施** (承認事項のまま)。
未設定時の挙動はサイト側と同じ「inert by default」契約に従う。

### エンドポイント契約

`src/lib/qa/remote-llm-adapter.ts` が期待する形そのもの:

```text
POST { "query": string }
  -> 200 { "status": "answer" | "no-result",
           "summary": string,
           "sources": [{ "url", "title", "snippet", "heading?" }] }
```

エラーは JSON `{ "error": { "code", "message" } }` で返す:
400 invalid-query (欠落・空・501 字以上・JSON 不正) /
403 forbidden (origin 許可外) / 429 rate-limited (`Retry-After` 付き) /
502 provider-error / 503 index-unavailable / 504 provider-timeout。
該当なしの質問はエラーではなく 200 `no-result` (sources 空配列)。

### provider adapter interface

```ts
QaGenerationProvider {
  kind: "extractive" | "llm";
  generate({ query, hits, signal }): Promise<{ summary, citedUrls }>;
}
```

- `ExtractiveProvider` (既定): LLM 不使用。上位チャンクのテキストのみから
  要約を構成する (サイトの local mode のサーバー側ミラー)
- `AnthropicProvider`: Anthropic Messages API
  (`POST {baseUrl}/v1/messages`、`x-api-key` / `anthropic-version` ヘッダ)
  に対する実装。**`ANTHROPIC_API_KEY` が設定されている場合にのみ
  構築される** (`server/src/qa/runtime.ts`)。本リポジトリに鍵は存在せず、
  テストは stub provider を注入する

### citation 検証ルール

provider (LLM 含む) が返すのは URL の「候補」にすぎない。サーバーは
(a) URL を正規化し (site-internal path のみ、query/hash 除去、trailing
slash 正規化)、(b) 公開インデックスの URL 集合と照合し、(c) title /
snippet をインデックス側から再構築する。検証を通らない URL が応答に
現れることはない。リクエストは `query` のみを受け付け、クライアント送信の
citation は存在しない。全候補が不成立の場合は取得済みチャンク自身を
出典とする (これもインデックス由来)。

### rate limit とその限界

- 10 req / 10 min / client (sliding window)。window 実装は
  `src/lib/qa/rate-limit.ts` のものを再利用 (二重実装しない)
- 実装は in-memory (= Workers の per-isolate メモリ) であり、
  **ベストエフォート**: isolate の再生成でカウンタが失われ、isolate 間で
  共有されない。軽度な連打の抑制には足りるが、durable な quota では
  ない。durable な rate limiter (Durable Objects / KV + TTL) の採用は
  operator decision とし、承認・実装は運営側で行う

### その他のサーバー側保証

- 入力上限: query 500 字 / 出力上限: summary 600 字 / LLM 呼び出し:
  20 秒で中断 (504)。クライアント側タイムアウト (30 秒) より短い
- CORS: `QA_ALLOWED_ORIGINS` (カンマ区切り) のみに `Access-Control-
Allow-Origin` を返す。許可外 origin は 403。cookie / auth なし
  (保持するセッションがないため CSRF の被害価値もない)
- **ログ一切なし**: リクエスト・レスポンスを記録しない (クエリテキストを
  含む)。保持されるのは in-memory の rate limit counter のみ
- インデックスは `qa-index.json` 形式をサイト側の `parseQaIndex` で検証
  して読み込む。retrieval / tokenize / snippet も
  `src/lib/qa/retrieval.ts` / `tokenize.ts` をそのまま import して再利用
  (二重実装しない)

### サーバー側 env 契約 (Workers 側。secret 以外は Workers vars)

| 変数                 | 必須             | 意味                                                      |
| -------------------- | ---------------- | --------------------------------------------------------- |
| `QA_ALLOWED_ORIGINS` | 本番では必須     | CORS 許可 origin のカンマ区切り (サイト origin)           |
| `ANTHROPIC_API_KEY`  | LLM 有効化時のみ | Workers secret。未設定なら extractive provider のみで動作 |
| `QA_LLM_MODEL`       | 任意             | 既定 `claude-sonnet-4-5` の上書き                         |

### ローカル実行

`bun run dev:qa` で localhost:8788 に起動する (`server/src/qa/dev.ts`)。
`server/fixtures/qa-index.json` の fixture インデックスを使い、実サイトや
外部 API へのアクセスは一切発生しない。API key 未設定時は extractive
provider で動作する。

### 残る operator step (すべて samuido 承認事項)

1. LLM provider の選定とアカウント・課金上限の設定
2. `ANTHROPIC_API_KEY` を Workers secret として設定 (リポジトリには置かない)
3. Workers への deploy (`server/wrangler.jsonc`。実行は未承認)
4. `QA_ALLOWED_ORIGINS` にサイト origin を設定
5. サイト側で `NEXT_PUBLIC_QA_ENDPOINT` を設定して再ビルド (`NEXT_PUBLIC_*`
   は build 時にインラインされる)
6. (任意) durable rate limiter (Durable Objects / KV) の採用判断

# Alternatives Considered

## Discord bot として実装する

サイト外 (Discord) に閉じ、サイト内の Q&A 受入条件を満たさない。既存
ido-bata-server-bot の領域ではあるが、別の受入条件として扱う。

## クライアント完結 RAG (WASM 埋め込みモデル)

モデル配信・端末負荷が大きく、メンバー用の軽量 FAQ ツールの要件
(その場で素早く) と合わない。不採用。

## 事前生成の静的 FAQ 拡張のみ (LLM 無し)

課金・外部 runtime が不要で最も安全だが、「その場で聞ける」要件を満たさない。
Q&A ボット承認前の暫定措置 (FAQ ページ充実) として併存させる。

# Consequences

Positive:

- 公開 docs の範囲に限るため、非公開情報の漏洩経路が原理的に存在しない
- 保管データが rate limit counter のみで、プライバシー負担が最小

Negative:

- LLM API の課金と abuse 対応が運営負担として残る
- 回答品質はインデックス元の docs 整備に依存する

# Follow-ups

- LLM API 選定・課金上限の承認 (samuido)
- サーバー実装は済み (上記「実装済みサーバー契約」)。承認後の残作業:
  Workers secret 設定、deploy、`RemoteLlmAdapter` の有効化
  (`NEXT_PUBLIC_QA_ENDPOINT`)、e2e
- 承認前: コーディネーターによる `QaBot` の `/faq` マウント、FAQ ページ
  (`src/content/faq.ts`) の拡充
