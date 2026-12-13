# Spec — サイト機能拡張・全公開プロジェクト掲載 (v0.6.0)

> Status: draft (確定は release freeze 時) / Baseline: `main` @ `702ae46f2e19a9b7e31283f7b4ea442f50888d26` (v0.5.0) / 親Issue: #160

## 目的

v0.5.0 は既存サイトの保守・部分更新だった。v0.6.0 では (A) 公開プロジェクトの全件掲載、(B) 積んでいたサイト機能の実装、(C) 外部連携・運営機能の実現可能範囲の前進を行い、「案内ページ」から「活動・制作物・情報発信・機能を実際に利用できるサイト」へ発展させる。

エンドユーザー向け配布成熟度による掲載除外、#128 triage の「later / backlog — 実装義務なし」判断は今回の前提としない。掲載可否は状態・導線の表現に反映する。

## 正本データ

- 公開 org repositories (8件、サイト自身込み): `Ae_LayerNote`, `ido-bata-server-bot`, `ido-bata.github.io`, `ae-devtools`, `ae-a8n`, `ae-test`, `ty-plus`, `aepic`。`ae-farm` は private のため掲載しない (実行時再取得で新規 public repo があれば追加)。
- 一次情報: 各 repo の README / GitHub Releases / package registry / 公開サイト。実装時に `gh api` で再取得し、取得日を記録する。未公開機能を提供済みと書かない。
- 復元済みIssue: #31 (プロジェクト共有ショーケース), #32 (イベント・勉強会ログ)。

## 領域分解と並列実装

各領域は独立した ticket branch (`<issue-number>` → `release-0-6-0`) と Draft PR で実装する。`src/content/nav.ts` の単一ファイル競合を避けるため、nav は B2 領域のみが編集する。

### A — プロジェクト掲載 (Issue A-projects)

- **対象Issue**: 新規 area issue (← #160 §A)
- 全公開 repo (8件) を `src/content/projects.ts` へ掲載。既存3件に `ae-a8n` / `ae-test` / `ae-devtools` / `aepic` を加え、website 自身も運営/開発情報として掲載。
- 各 repo の README・Releases・docs・公開サイトを一次情報として照合。成熟度・対象者・配布の有無は掲載可否ではなく状態・導線として表現する。
  - `ae-a8n`: Node から AE を操作、0.x 限定保証
  - `ae-test`: AE テスト・snapshot/trace
  - `ae-devtools`: CLI/JSX toolchain shipped。VSCode/MCP 等は実装状態を区別
  - `aepic`: Rust AEGP framework、pre-release
- 一覧は利用目的とカテゴリ (制作ツール / AE開発・自動化・テスト基盤 / コミュニティ運営) を識別可能にする。同質な3行カードに全件を押し込まない。
- 詳細ページ: 機能、対象者、利用例、現行状態、対応環境、導入・配布、docs/source/公式サイトの実在する導線、関連プロジェクト。AE開発基盤同士の関係も一次資料から説明する。
- Home / navigation / projects / detail を一体更新。`HOMEPAGE_FEATURED_PROJECTS_LIMIT` 固定2件の制約を掲載判断の理由にしない。
- **受入**: プロジェクト一覧と詳細の全件到達を契約テスト。全件が一次情報と整合 (取得日つき)。

### B1 — コンテンツ基盤: Blog / RSS / Events

- **対象Issue**: #13 (Blog/Posts), #25 (RSS/Atom), #32 (イベント・勉強会ログ — 復元済み)
- `/blog` 一覧 + `/blog/<slug>` 詳細。`src/content/posts/` の Markdown を build 時にレンダリング (gray-matter + remark、train に導入済み)。frontmatter: title / date / tags / draft / summary。
- `draft: true` は build 成果物に含まれない。一覧はページネーション可能。
- `/feed.xml` (RSS 2.0) を build 時に生成。ブログ記事 or news を対象。`<link rel="alternate">` を head に追加。
- `/events` 一覧 + 各イベント詳細。スライドURL / 録画URL / 当日の話題タグ。**実イベントの出典を確認し、未取得時に架空のイベントを作らない** — 実データ未取得なら空状態 + 投稿用データ契約を明示。
- **受入**: 実データ or 明示的空状態。draft 除外のテスト。feed の妥当性検証。

### B2 — ページ拡張: Search / Members / Showcase / Bot / Links / Contact

- **対象Issue**: #44 (サイト内検索 — Pagefind), #30 (メンバー紹介 — opt-in), #31 (共有作品ショーケース), #47 (Bot案内), #48 (外部サービス/リンク一覧), #43 (問い合わせ導線)
- `/search`: Pagefind を build 後に out/ へインデックス、検索結果 UI。新旧公開コンテンツを対象、検索結果から到達可能。
- `/members`: 公開 OK のメンバーのみ、opt-in ベース。実データ未取得なら空状態 + 参加導線。実在メンバーを推測で生成しない。
- `/showcase`: コミュニティ共有作品 (作者・URL・技術スタック・概要、任意タグ)。許諾済み投稿だけ実掲載、未取得なら投稿用データ契約と受付導線・空状態。
- `/bot` (or `/community/bots`): Bot の説明・招待導線・推奨用途。実在 Bot のみ。
- `/links`: 実在する外部プラットフォーム (X / Bluesky / GitHub / その他) のアイコン + URL + 用途。実在アカウントのみ、推測で作らない。
- `/contact`: 外部フォームサービス連携。スパム対策 (honeypot)、privacy へのリンク。サービス選定と送信境界は C 領域 ADR と整合。外部設定 (フォーム作成) が未了なら実装境界 + 残存依存を明示し、安全な代替 (Discord 導線) を既定表示。
- nav.ts 編集は本領域のみが担当。
- **受入**: 各 route が公開情報で利用可能 or 明示的空状態。pagefind のインデックス生成を build に統合。

### B3 — 技術基盤: Meta / a11y / UX (統合後に着手)

- **対象Issue**: #24 (ページ別OG), #26 (sitemap/robots), #27 (JSON-LD), #23 (多言語), #34/#35 (キーボード・reduced motion), #39 (遷移), #60 (print), #61 (offline), #62 (理念導線), #29/#36/#37/#58 (品質・配信制約 — 実装に応じて解消)
- 他領域の統合後に着手する (横断的変更のため競合回避)。静的 export の制約と実際の出力を区別する (例: GitHub Pages は HTTP headers を設定できない → CSP は meta 等の代替で成立範囲を検証)。
- **受入**: 各機能の実現範囲を spec に記録し、未実装部分を隠さない。

#### B3 実装記録 (branch `169`)

| Issue | 実装                                                                                                                                                                                                                                                    | 実現範囲 / 制約                                                                                                                                                                                                                                                     |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| #24   | `src/app/opengraph-image.tsx` (root default) + `src/app/blog/[slug]/opengraph-image.tsx` (記事別)。`next/og` `ImageResponse` を build 時に prerender (`output: "export"` 互換)。日本語タイトルは Google Fonts の Noto Sans JP を build 時に取得して描画 | 全 public route が root default を cascade で継承し、記事詳細は記事タイトル付きカードで上書き。フォント取得に失敗した offline build ではカードの Latin 部分のみ Satori 既定フォントで描画される                                                                     |
| #26   | `src/app/sitemap.ts` / `src/app/robots.ts` (metadata Route Handler, `dynamic = "force-static"`)。全 26 URL (静的 17 + blog 記事 + project 詳細) を `src/lib/public-routes.ts` から生成                                                                  | `next build` が `out/sitemap.xml` / `out/robots.txt` を prerender することを実機で確認                                                                                                                                                                              |
| #27   | root layout に Organization + WebSite の `@graph`、blog 記事に Article (`src/lib/structured-data.ts`)                                                                                                                                                   | 投稿者は Organization (管理者個人への sameAs 付き)。記事ページ以外のページにも root 経由で同一 graph が出る                                                                                                                                                         |
| #34   | skip link (本文へスキップ、`<main id="main">` が全ページに存在) + Panda globalCss で `:focus-visible` フォーカスリングを全インタラクティブ要素に baseline 適用                                                                                          | マウス利用者には non-visual、キーボード利用者には accent 色リング                                                                                                                                                                                                   |
| #35   | `globals.css` に `prefers-reduced-motion: reduce` の全体 kill switch (transition / animation / view-transition 疑似要素)                                                                                                                                | `motionSafe` 条件で gated されていない transition もこの規則で潰れる                                                                                                                                                                                                |
| #39   | root layout の `{children}` を React `<ViewTransition>` で包み、ルート遷移時に cross-fade を有効化                                                                                                                                                      | Next 16.3.5 同梱 React 19.3.0 が `ViewTransition` を export (installed docs: `node_modules/next/dist/docs/01-app/02-guides/view-transitions.md`)。`output: "export"` でも SSR HTML は変化せず、クライアント遷移時のみ発火。reduced-motion では CSS で即時切替に崩落 |
| #60   | `@media print`: `body > header` / `body > footer` (サイト chrome) を非表示、本文リンクは `::after` で URL を印字、Panda semantic token 変数を light 値に上書きし dark テーマでも白地に黒で読める                                                        | 記事内の `<header>` (タイトル帯) は印刷に残す                                                                                                                                                                                                                       |

未実装 / 残件: #23 (多言語) は B3 のこの統合では対象外 (spec の対象Issue 行には列挙されているが、別 ticket として管理)。#61 (offline) も本 branch では未着手。

#### B3 実装記録 (branch `170`)

#23 (i18n ja/en) / #61 (offline SW) / #37 (security headers の実現可能範囲) を実装し、#29/#36/#58 は実装なしで現状評価のみを記録した。

| Issue | 実装                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | 実現範囲 / 制約                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| #23   | locale ルーティング: 日本語を canonical とし既存の全 route を bare path に維持したまま、`src/app` を route group `app/(site)/` (日本語 root layout) と `app/(en)/en/` (英語 root layout) に分割。`<html lang>` は root layout が静的に出力 (`(site)` → `ja`、`(en)` → `en`)。`output: "export"` では middleware/proxy が使えず per-request locale negotiation が不可能なため自動リダイレクトは無し。言語切替 (`LanguageSwitcher`) を header に追加。`/en/` トップページを新規実装 (hero / destinations / 翻訳範囲の明示)。hreflang は Metadata API `alternates.languages` で 2 つのトップページのみ相互宣言 (layout-level では宣言しない — 未翻訳ページに英語版が存在しないため)。sitemap に `/en/` を追加 | **翻訳範囲 (本 iteration)**: 共有 chrome (header nav / footer 全体 / 共通ボタン / skip link / ThemeToggle など a11y ラベル — `src/lib/i18n.ts` の chrome 辞書) と英語トップページのみ。コンテンツページ (about / activities / projects 詳細 / blog / channels 等) は日本語のみで、英語トップページから日本語ページへリンクし、その旨をページ上に明記。今後 en tree を広げる場合は `(en)/en/` 配下に route を追加し、各ページの `alternates.languages` を page-level で対にする。辞書の ja/en 完全性は `src/lib/i18n.test.ts` が保証 |
| #61   | 手書き Service Worker (`public/sw.js`、依存追加なし)。cache versioning (`ido-bata-static-v1` + activate 時に旧 cache 削除)、`skipWaiting` + `clients.claim()` で新 worker 即 activation (静的サイトのため旧 worker 生存中の競合リスクは低いと判断)。戦略: `/_next/static/*` は cache-first (content-hashed URL で陳腐化しない)、navigation は network-first → cache → `/offline/` fallback。cross-origin と非 GET、`/pagefind/` は透過。登録は `ServiceWorkerRegister` (client component) が production bundle のみで実行 (`process.env.NODE_ENV` が build 時に置換され dev ではコードが消える)、load 後登録、失敗は握りつぶし (progressive enhancement)                                                   | 検証: `out/` を `python3 -m http.server` で配信し Playwright chromium で実機確認 (`tests/e2e/sw.spec.ts`) — 登録→active 遷移、オフラインでの cached page 再生、未キャッシュ route の `/offline/` fallback が合格 (25/25 e2e 通過)。`next dev` では登録されないことを `NODE_ENV` 分岐で保証。更新 UX の skipWaiting-on-user-action 方式は不採用 (即 activation + 旧 cache 削除で代替)。`/offline/` ページは sitemap 対象外                                                                                                           |
| #37   | GitHub Pages は HTTP response headers を設定できないため、実現可能な meta tag 代替のみ実装: `<meta name="referrer" content="strict-origin-when-cross-origin">` を全ページ (`HtmlShell`、ja/en 両 root layout) に出力。外部リンクは既存の `rel="noopener noreferrer"` を維持                                                                                                                                                                                                                                                                                                                                                                                                                                | **GitHub Pages 制約で不可能 (headers 必須)**: CSP (`Content-Security-Policy`)、HSTS (`Strict-Transport-Security`)、`Permissions-Policy`、`X-Content-Type-Options` は response header でしか機能しないため実装不可。Pages の代替として可能な範囲: referrer meta (実装済み)、`rel="noopener noreferrer"` (実装済み)。CSP を meta CSP で代用しない理由: meta CSP は report-only 相当の制約が多く (`frame-ancestors` 等非対応)、誤検知を避けるため導入しない。これらは Pages 以外の配信 (Cloudflare Pages 等) へ移行する場合に実装する  |
| #29   | 実装なし (ツール追加禁止)。Lighthouse / Lighthouse CI は `node_modules` に存在せず、network install を避ける方針のため **未計測 (not run)**。静的評価のみ: 事実として `out/_next/static` は JS chunks 12 file / 約 676KB + CSS 3 file / 約 676KB、フォントは next/font の unicode-range 分割 woff2 608 file。計測は Lighthouse 利用可能な環境 (CI) で別 ticket 実施                                                                                                                                                                                                                                                                                                                                        | 記録のみ。次の機会に Lighthouse CI を導入する場合は #29 の受入条件 (PR / main push で実行、threshold fail) に従う                                                                                                                                                                                                                                                                                                                                                                                                                   |
| #36   | 実装なし (ツール追加禁止・評価のみ)。フォントは既に `next/font` (`Noto_Sans_JP` / `Zen_Kaku_Gothic_New`、`display: "swap"`) で自己ホスト + Google Fonts 側の unicode-range サブセット分割 (woff2 608 file、日本語グリフは範囲ごとに分割配信)。Critical CSS の inline 化は未実装 (Panda CSS 出力は build 時に静的 CSS として配信、layout 1 枚あたり 2–3 chunks)                                                                                                                                                                                                                                                                                                                                             | FCP/LCP の実測は #29 の Lighthouse 計測に依存するため未実施。フォント subsetting については next/font 経由で成立済みと評価                                                                                                                                                                                                                                                                                                                                                                                                          |
| #58   | 実装なし (評価のみ)。`images.unoptimized: true` は維持 — GitHub Pages には画像 CDN / on-the-fly リサイズがなく、`next/image` の最適化 runtime が静的 export で動かないため。現状の画像は `public/` 配下の静的 asset (アイコン・サイト内画像素材) と Discord CDN / pbs.twimg.com 直参照が大半で、生成時にリサイズする仕組み (build 時 sharp) は現状なし。カスタム loader 採用は評価対象: コスト (ビルド時処理の複雑さ) に対し恩恵が小さいと判断                                                                                                                                                                                                                                                             | 評価のみ。エンドユーザー配信の大半が外部 CDN (Twitter/Discord) に乗っており、サイト内画像は静的 asset として十分軽量。今後重い画像 (スクリーンショット等) を掲載する場合に build 時リサイズ (sharp は既に devDependencies にある) を再評価する                                                                                                                                                                                                                                                                                      |

##### #23 翻訳範囲の契約 (この iteration の正確な記録)

- 日本語 (canonical): 全既存 route を bare path で維持。`/` は常に日本語。
- 英語: `/en/` トップページ + 共有 chrome のみ実在。`/en/about` 等は 404 (global-not-found は日本語)。
- chrome 辞書: `src/lib/i18n.ts` (`CHROME_COPY`) — nav (`src/content/nav.ts` の `labelEn`)、footer (理念 3 項目含む)、共通ボタン、a11y ラベル。
- 未翻訳: コンテンツページ全般 (about / activities / blog / projects 詳細 / channels / welcome / faq / events / members / showcase / bot / links / contact / search / news / community/rules)。

##### #61 SW 更新フローの決定記録

- 採用: install 時に precache (`/offline/`, `/`, `/en/`) + `skipWaiting` + activate 時に旧 cache 削除 + `clients.claim()`。
- 不採用: ユーザーアクション付き skipWaiting (更新通知 UI)。静的サイトでは activation 遅延の害が小さいため、UI を持たない即 activation を選んだ。更新通知 UI が必要になった場合は `ServiceWorkerRegister` に `registration.waiting` 監視を追加する。

### C — 外部連携・運営機能と残存 backlog

- **対象Issue**: #33 (Discord OAuth), #57 (Q&A), #54 (Discord 告知), #42/#157 (統計自動更新), #55 (analytics), #41/#50/#51/#52/#53/#56/#88 (運営・開発要望), #51-ADR トーン&マナー (#50 は ADR-0003 既存のため要求のみ照合), #51 CNAME, #148 (Bot 照合 handoff 維持)
- 静的サイトの制約だけで却下しない。必要な場合は最小の外部サービス境界を ADR に確定し、実行可能な実装・設定契約・テストまで進める。
- 秘密・外部課金・OAuth登録・個人データ処理・公開範囲の承認が必要な操作は無断実行しない。実環境でのみ成立する要件は未完として具体的担当・残条件を記録する。
- 不要/重複 close は実際に同じ受入条件が満たされた場合のみ行う。ユーザー未承認の「低優先度だから今回は実装しない」は不可。
- #125 は素材納品 (PR #159) と CMS 反映を区別。CMS 反映は横断監督側担当。

### C. backlog 対応表

全 open backlog の対応状況 (implemented-in-v0.6.0 / in-progress /
pending-external / superseded) と Proof は
[backlog-ledger-0-6-0.md](./backlog-ledger-0-6-0.md) に記録する。
C 領域の成果物: ADR-0004 (Discord OAuth #33 — issue #172 で v0.6.0 scope 外/Deferred) / ADR-0005 (Q&A bot #57 — クライアント完結 Q&A を出荷、remote LLM mode は scope 外) /
ADR-0006 (analytics #55) / ADR-0007 (トーン&マナー #50) /
`discord-announce.yml` (#54) / `discord-stats-pr.yml` (#42/#157)。

### Delivery chores (train 直下)

- `publish-release.yml` の `docs/CHANGELOG.md` 整合 + no-op の明示化 (本 spec と同時 commit 済み)
- `docs/CHANGELOG.md` に [0.6.0] セクションを追加 (freeze 時)
- `package.json` version → `0.6.0`

## 品質ゲート

- 通常 ticket: 変更範囲に応じた局所検証 (lint / typecheck / unit / 対象 e2e)
- freeze 後: 全体 build / e2e / 視覚証跡 (更新前後の実画面)
- main merge / tag / Release / deploy は明示承認まで禁止
