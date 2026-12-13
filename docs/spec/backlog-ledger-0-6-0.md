# Backlog 対応表 (v0.6.0 / spec §C)

> Status: 2026-12-13 時点 (branch `164`, base `release-0-6-0` @ `c7153c8`) /
> 親Issue: #164 (#160 §C) / spec: [site-expansion-0-6-0.md](./site-expansion-0-6-0.md)
>
> 「不要/重複 close」は実際に同じ受入条件が満たされた場合のみ行う (#160 §C 方針)。
> 本表は Issue を close するものではなく、対応状況の ledger である。
> Issue の close は各受入条件が承認者によって確認された後に行う。

## 状態の定義

| 状態                  | 意味                                                                                               |
| --------------------- | -------------------------------------------------------------------------------------------------- |
| implemented-in-v0.6.0 | v0.6.0 train 上で受入条件 (または契約部分) が実装済み                                              |
| in-progress           | 実装途中。対応 branch / PR / 領域を明記                                                            |
| pending-external      | 実装の前提が外部承認・外部作業 (OAuth 登録・secret 登録・課金・実データ取得等)。担当と残条件を明記 |
| superseded            | 同じ受入条件が別の実装で実際に満たされている (検証済みのもののみ)                                  |

## C 領域 — 外部連携・運営機能

| Issue | 題目                                   | 状態                  | 根拠 / 残条件                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ----- | -------------------------------------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| #33   | Discord OAuth (メンバー限定機能)       | pending-external      | 境界 ADR を確定: [ADR-0004](../adr/0004-discord-oauth-member-features.md) (status: Proposed)。残条件: OAuth app 登録・bot token 保管・Cloudflare Workers 利用・個人データ処理方針の承認 (担当: samuido)。承認後に Workers 実装 + `NEXT_PUBLIC_MEMBER_API_BASE` 契約追加                                                                                                                                                                                                                                                                                                                                             |
| #57   | サイト内 Q&A ボット                    | pending-external      | 境界 ADR を確定: [ADR-0005](../adr/0005-site-qa-bot.md) (status: Proposed)。インデックス元は公開 docs 限定 / rate limit・保管無し方針を契約済み。残条件: LLM API 選定・課金上限の承認 (担当: samuido)。承認前の暫定措置は FAQ (`src/content/faq.ts`) 拡充                                                                                                                                                                                                                                                                                                                                                           |
| #54   | Discord Webhook 告知                   | implemented-in-v0.6.0 | `.github/workflows/discord-announce.yml` を新設 (release published + workflow_dispatch)。Webhook URL は secrets `DISCORD_WEBHOOK_URL` のみから読み、未設定なら notice を出して skip (失敗しない)。残条件: secret 登録 (担当: samuido)。実 URL は commit していない                                                                                                                                                                                                                                                                                                                                                  |
| #42   | Discord サーバ統計の表示               | implemented-in-v0.6.0 | 統計値・取得日表示は v0.5.0 で実装済み (`src/content/discord-stats.json` / `stats:fetch`)。v0.6.0 では更新経路 (#157) を整備 (下段)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| #157  | 統計自動更新の起動保証・freeze 保護    | in-progress           | 設計決定: scheduled trigger は無効のまま (`.github/workflows/discord-stats.yml.disabled` は変更しない)。代替として workflow_dispatch 専用の PR 経路 `.github/workflows/discord-stats-pr.yml` を新設 — active train 解決・`release-freeze` ラベルによる freeze 保護・値不変時 no-op・GITHUB_TOKEN PR では ci.yml が自動起動しない制限を明示 (恒久対応は PAT `STATS_BOT_TOKEN`、登録は samuido 承認事項)。#157 は受入条件の残部 (起動実証) が残るため open のまま                                                                                                                                                     |
| #55   | 軽量アナリティクス                     | pending-external      | 比較・契約 ADR を確定: [ADR-0006](../adr/0006-lightweight-analytics.md) (status: Proposed)。Plausible (第一候補) / Umami (第二候補) を比較、`.env.example` に `NEXT_PUBLIC_ANALYTICS_DOMAIN` / `NEXT_PUBLIC_ANALYTICS_SCRIPT_URL` の契約を追加 (コメントアウト、未設定時 script 無し)。**script tag は本リリースでは追加しない** — privacy.md §5 の「事前掲載 → 承認 → 有効化」契約が先。残条件: privacy.md 更新案の作成と承認 (担当: samuido)                                                                                                                                                                      |
| #50   | トーン & マナー ADR                    | implemented-in-v0.6.0 | Issue は `ADR-0003` 番号を要求したが、ADR-0003 は既に release branching 契約として使用済みのため番号衝突。本 release で [ADR-0007](../adr/0007-tone-and-manner.md) (status: Proposed) に採番し、NG/OK 表現・アイコンルール・4 基準値 (実利 / 情報共有 / 自由度 / コミュ障への優しさ) を明文化。残条件: samuido による承認 (Proposed → Accepted)                                                                                                                                                                                                                                                                     |
| #51   | カスタムドメイン (CNAME)               | pending-external      | 検証結果: `public/CNAME` は未作成、`html_url` は `ido-bata.github.io`。ドメイン取得・GitHub Pages の custom domain 設定・DNS 登録は実環境の作業であり、承認前にファイルだけ置くと Pages 配信を壊し得るため本 release では実装しない。残条件: ドメイン名の決定・取得 (担当: samuido) → 承認後に `public/CNAME` + Pages 設定 + `metadataBase`/`html_url` 更新を 1 commit で実施                                                                                                                                                                                                                                       |
| #52   | バンドル分析                           | pending-external      | 検証結果: `@next/bundle-analyzer` は devDependency の新規追加を伴う。本 release は「新規依存を追加しない」制約かつ導入に decision record が前提のため未実装。受入条件 (`bun run analyze` / CI artifact) は維持。残条件: devDep 追加の承認 (担当: samuido) — 承認後に別 ticket で実装                                                                                                                                                                                                                                                                                                                                |
| #53   | Renovate 評価                          | pending-external      | 評価結果 (ledger 記録): Dependabot は週次 npm 更新 + major ignore ([.github/dependabot.yml](../../.github/dependabot.yml)) で運用中。Renovate が補える粒度は (a) lockfile 維持更新の PR 統合 (b) workflow / action pin 更新 (c) 自動 rebase。Bun (`bun.lock`) の更新対応は Renovate が有利。ただし導入は Dependabot との二重 PR を生むため、evaluation-only とし本 release では `renovate.json` を追加しない。残条件: 採用判断 (担当: samuido) — 採用なら Dependabot を無効化した上で `renovate.json` を追加                                                                                                        |
| #56   | devcontainer                           | pending-external      | 検証結果: `.devcontainer/` は未整備。Stack は Node + Bun (+ Postgres 不要: DB 未使用)。本 release では decision record 無しに足場を追加しない方針のため未実装。残条件: Codespaces 利用の要否判断 (担当: samuido) — 採用なら別 ticket で `devcontainer.json` + Bun install script                                                                                                                                                                                                                                                                                                                                    |
| #88   | TS 7 / ESLint 10 / @types/node 26 追従 | pending-external      | 現状判定 (web 調査 2026-12-13): typescript-eslint は TS 7 を **まだ未対応** — upstream issue [typescript-eslint#10940](https://github.com/typescript-eslint/typescript-eslint/issues/10940) は open。TS 7.0 には programmatic API が無く typescript-eslint の前提を満たさず、対応は TS 7.1 API 前提で WIP (2026-11 時点で "looking more and more stable" とされるが stable リリースは未出)。peer range も TS 7.x を許容しない。→ 結論: 現行 pin (typescript ^5 / eslint ^9 / @types/node ^20) を維持し、typescript-eslint の TS 7.1 対応 stable リリース後に再 challenge。バージョン bump は本 release では行わない |
| #148  | Bot チャネル一覧の正規化更新 (handoff) | pending-external      | チャネル一覧の正本更新は bot 稼働環境での read-only 取得が前提 (v0.5.0 からの handoff)。担当: samuido (bot 環境での取得)。素材側の進捗は PR #159 (#125) を参照。サイト本体の変更は本領域対象外                                                                                                                                                                                                                                                                                                                                                                                                                      |

## 他領域 (A / B1 / B2 / B3) の backlog — 本 Issue (#164) では実装しない

以下は spec §A–§B3 の担当領域であり、#164 §C では対応表の記録のみ行う。
状態は branch / PR の実在を 2026-12-13 時点で確認した結果を反映する。

| Issue | 題目                                       | 状態        | 根拠 / 担当領域                                                                                                                          |
| ----- | ------------------------------------------ | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| #13   | Blog / Posts                               | in-progress | spec §B1 (担当: B1 領域 branch — 2026-12-13 時点で branch 未 push)。`src/content/posts/` + gray-matter/remark 契約は spec §B1 に定義済み |
| #25   | RSS / Atom フィード                        | in-progress | spec §B1 (`/feed.xml`、`<link rel="alternate">`)。担当: B1                                                                               |
| #32   | イベント・勉強会ログ                       | in-progress | spec §B1 (`/events`、実データ未取得なら空状態 + データ契約)。担当: B1                                                                    |
| #30   | メンバー紹介                               | in-progress | spec §B2 (`/members`、opt-in)。担当: B2                                                                                                  |
| #31   | プロジェクト共有ショーケース               | in-progress | spec §B2 (`/showcase`)。担当: B2                                                                                                         |
| #47   | Discord Bot 案内                           | in-progress | spec §B2 (`/bot`、実在 Bot のみ)。担当: B2                                                                                               |
| #48   | 連携プラットフォーム一覧                   | in-progress | spec §B2 (`/links`)。担当: B2                                                                                                            |
| #43   | お問い合わせフォーム                       | in-progress | spec §B2 (`/contact`、C 領域 ADR と整合・外部設定未了なら Discord 導線を既定表示)。担当: B2                                              |
| #44   | サイト内検索                               | in-progress | spec §B2 (`/search`、pagefind)。担当: B2                                                                                                 |
| #24   | カスタム OG 画像                           | in-progress | spec §B3 (統合後着手)。担当: B3                                                                                                          |
| #26   | sitemap.xml / robots.txt                   | in-progress | spec §B3。担当: B3                                                                                                                       |
| #27   | JSON-LD                                    | in-progress | spec §B3。担当: B3                                                                                                                       |
| #23   | i18n (ja / en)                             | in-progress | spec §B3。担当: B3                                                                                                                       |
| #34   | キーボード操作 / フォーカス順序の監査      | in-progress | spec §B3。担当: B3                                                                                                                       |
| #35   | prefers-reduced-motion                     | in-progress | spec §B3。担当: B3                                                                                                                       |
| #39   | View Transitions API                       | in-progress | spec §B3。担当: B3                                                                                                                       |
| #60   | print stylesheet                           | in-progress | spec §B3。担当: B3                                                                                                                       |
| #61   | Service Worker オフライン対応              | in-progress | spec §B3。担当: B3                                                                                                                       |
| #62   | サイトマップにメンション表記               | in-progress | spec §B3。担当: B3                                                                                                                       |
| #29   | Lighthouse 100                             | in-progress | spec §B3 (品質制約、実装に応じて解消)。担当: B3                                                                                          |
| #36   | Critical CSS / Font subsetting             | in-progress | spec §B3。担当: B3                                                                                                                       |
| #37   | CSP / Permissions-Policy / Referrer-Policy | in-progress | spec §B3 (静的 export の制約と実際の出力を区別して検証)。担当: B3                                                                        |

## superseded 判定

なし。全 36 issue の受入条件を照合した結果、別実装で同一の受入条件が
満たされている事実は確認できなかった。特に:

- #50 は ADR-0003 (release branching) が存在するが受入条件は別物 →
  ADR-0007 を新規採番して充足 (superseded ではない)
- #42 は #157 と更新経路を共有するが、統計表示と自動化の保証は
  別の受入条件 → 両方を ledger に保持

## Proof (実装の証跡)

- ADR: `docs/adr/0004`〜`0007` (2026-12-13 追加。全て Proposed — 承認は samuido)
- Workflow: `.github/workflows/discord-announce.yml` (#54)、
  `.github/workflows/discord-stats-pr.yml` (#42/#157) — いずれも YAML parse 検証済み
- `.env.example`: analytics 契約変数をコメントで追加 (#55)
- #88 の判定は 2026-12-13 の web 調査 (typescript-eslint#10940 の状態) に基づく
