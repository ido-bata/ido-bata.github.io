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

## 暫定決定 (Interim, issue #57 — 2026-12-13): クライアント完結検索を Q&A の暫定 Q&A 経路とする

本 ADR の本決定 (edge function + LLM) は未承認のため、承認前の暫定 Q&A
経路として **既存の `/search` ページ (Pagefind クライアント完結検索) を
暫定契約とする**。本決定セクションは LLM 承認後に本決定へ置き換えられる
まで有効。

暫定契約:

- **検索経路**: `/search` (`src/app/(site)/search/`)。Pagefind がブラウザ内で
  完結して動作し、ビルド済みインデックス (`out/pagefind/`) を静的配信から
  取得する。検索クエリ・入力内容は **どこにも送信されない** (ブラウザ内
  処理のみ、保持データゼロ)
- **インデックス範囲**: 本決定と同一の「公開 docs のみ」境界。
  `scripts/pagefind-index.ts` が `postbuild` で `<main>` 内容のみを
  インデックスし (`header, footer, nav, [data-pagefind-ignore]` は除外)、
  メンバー限定・未公開情報はインデックスされない
- **保持データ**: なし。クエリも結果も永続化されず、サーバー側ログも
  存在しない (静的配信のみ)
- **LLM**: 不使用。回答生成ではなく、インデックスされた公開ドキュメント
  への直接リンク (出典 URL + 抜粋) を返す

検証 (2026-12-13):

- `bun run search:index` が `out/` に対して 31 ページ (ja 30 + en 1) の
  インデックスを生成することを確認。公開 docs (`/about`, `/faq`,
  `/community/rules`, `/channels`, `/projects/*`) と blog 記事
  (`/blog/2026-12-12-v0-5-0-release/`) が含まれ、site chrome
  (header / footer / nav) は除外されることを確認
- `tests/e2e/search.spec.ts` (新設): 公開 project / blog 内容の実クエリが
  出典リンク付きでヒットすること、結果リンクがすべてサイト内 URL である
  ことを Playwright chromium で合格 (3/3)

暫定契約の限界: LLM による回答生成がないため「その場で聞ける」要件は
完全には満たさない。質問が検索で見つからない場合の導線は /contact と
Discord CTA に委ねる。

## 承認が必要な操作 (無断実行しない)

| 操作                                          | 承認者  |
| --------------------------------------------- | ------- |
| LLM API の選定とアカウント・課金設定          | samuido |
| Workers 利用 (ADR-0004 と同一 boundary)       | samuido |
| 入力プロンプトの取り扱い (ログ無し方針の確認) | samuido |

## 実装可能範囲 (承認後)

1. `/qa` UI (静的側。未承認の間は表示しない)
2. Workers の RAG endpoint (retrieval + generation + rate limit)
3. インデックス生成の build 統合 (pagefind index の再利用)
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
- 承認後: Workers endpoint 実装、`/qa` UI、e2e
- 承認前の暫定措置: FAQ ページ (`src/content/faq.ts`) の拡充
