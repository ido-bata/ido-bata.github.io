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
