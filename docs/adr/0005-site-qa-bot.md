---
title: "サイト内 Q&A ボットの外部サービス境界 (edge function + 公開 docs RAG)"
adr_id: "0005"
status: "Proposed"
date: "2026-12-13"
deciders: ["samuido"]
---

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
2. Workers の RAG endpoint (retrieval + generation + rate limit)
3. インデックス生成の build 統合 (pagefind index の再利用) — 済み
   (`scripts/qa-index.ts`)
4. rate limit / 429 / 出典表示の e2e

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
- 承認後: Workers endpoint 実装、`RemoteLlmAdapter` の有効化 (`NEXT_PUBLIC_QA_ENDPOINT`)、e2e
- 承認前: コーディネーターによる `QaBot` の `/faq` マウント、FAQ ページ
  (`src/content/faq.ts`) の拡充
