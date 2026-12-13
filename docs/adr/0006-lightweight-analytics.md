---
title: "軽量アナリティクスの契約 (cookieless, 導入は privacy 更新後)"
adr_id: "0006"
status: "Proposed"
date: "2026-12-13"
deciders: ["samuido"]
---

# Context

Issue #55 は GA を使わないプライバシー重視の PV 計測 (Plausible / Umami) を
要求する。`docs/privacy.md` §5 は「アクセス解析を追加する前に privacy
ポリシーを更新し、取得データ・目的・第三者提供を事前に明示する。事前告知
なく後付けで有効化しない」と定めており、script tag 追加はこの契約の
下でしか行えない。

# Decision

cookieless の軽量アナリティクスを採用候補とし、**今回のリリースでは script
tag を一切追加しない**。代わりに `.env.example` の設定契約と有効化手順
(privacy 更新 → 承認 → script 追加) を ADR として確定する。

## SaaS 比較 (要約)

| 観点              | Plausible                   | Umami                                   |
| ----------------- | --------------------------- | --------------------------------------- |
| 形態              | SaaS (有料, self-host も可) | OSS (cloud 有料 / self-host 可)         |
| cookie            | 不使用 (cookieless)         | 不使用 (cookieless)                     |
| script            | 1 script tag (data-domain)  | 1 script tag (data-website-id)          |
| 運営負担          | 最小 (SaaS 任せ)            | self-host 時は運用あり                  |
| コスト目安        | 有料 subscription           | cloud 有料 / self-host はサーバーコスト |
| GitHub Pages 適合 | 良 (script 1 本)            | 良 (script 1 本)                        |

Plausible (SaaS) を第一候補とする: 運営負担が最小で、cookieless / GDPR 対応を
SaaS 側が担う。self-host Umami はサーバー運用 (更新・監視) が残るため、
運営リソースが限られる現状では第二候補。最終選定は有効化時の承認 boundary
で行う (比較はこの ADR に記録済み)。

## 設定契約 (`.env.example`)

有効化時に使用する環境変数を `.env.example` に契約として追記済み:

- `NEXT_PUBLIC_ANALYTICS_DOMAIN`: 計測対象ドメイン (例: `ido-bata.github.io`)
- `NEXT_PUBLIC_ANALYTICS_SCRIPT_URL`: script 配信 URL (Plausible: `https://plausible.io/js/script.js`、Umami: cloud / self-host URL)

未設定の場合は script を一切読み込まない (build が落ちない、空の script tag を
出さない)。この契約を満たす実装は承認後に追加する。

## 有効化手順 (承認 boundary)

1. privacy.md の更新 (取得データ・目的・第三者提供・発効日を事前掲載)
2. SaaS 選定・アカウント作成・ドメイン登録の承認 (samuido)
3. script tag 追加 (上記 2 変数を使用)。**承認前に実行しない**
4. e2e: script tag が「変数設定時のみ」出力されることの確認

## 明示的にやらないこと

- Google Analytics (cookie / 広告連携を伴うため不採用)
- 今回の script tag 追加 (privacy 事前掲載と承認が先)

# Alternatives Considered

## Umami self-host

コストを最小化できるが、サーバー運用 (更新・バックアップ・監視) が
運営負担として残る。self-host 環境が既にある場合のみ再評価する。

## Google Analytics 4

privacy.md の方針 (プライバシー重視・cookie なし運用) と矛盾。不採用。

## 自作 analytics (server log 集計)

GitHub Pages では log にアクセスできず、外部 runtime が必要。要件の
「軽量」に対して過剰。不採用。

# Consequences

Positive:

- privacy 事前掲載契約と整合し、有効化までの進め方が明確になった
- `.env.example` に契約が残るため、承認後の実装が局所的に済む

Negative:

- 今回のリリースでは PV は計測されない (承認 boundary として意図的)

# Follow-ups

- privacy.md の analytics 追記案の作成と samuido 承認
- 承認後: script tag 追加 (2 変数契約に従う) と e2e
