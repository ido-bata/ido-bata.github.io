# サイト全面更新 v0.5.0 — Route Inventory & コンテンツ出典台帳

- Status: Draft
- 対象リリース: [全面更新 v0.5.0 (#128)](https://github.com/ido-bata/ido-bata.github.io/issues/128)
- 本書が解決する ticket: [#130](https://github.com/ido-bata/ido-bata.github.io/issues/130)
- 関連: [#103 — utility-first Home / 新規 `/welcome` / `/about` の純化](https://github.com/ido-bata/ido-bata.github.io/issues/103)、[#101 — Discord 実情報による channels / rules の正規化](https://github.com/ido-bata/ido-bata.github.io/issues/101)
- 外部情報の取得日: 2026-12-12

## 1. この文書の目的

全面更新 (#128) に着手する前に、次の二点を一つの文書に確定する。

1. **Route Inventory** — `src/app` に存在する全ルートについて、目的・対象読者・主要コンテンツ・空状態・リンクを記録する。
2. **コンテンツ出典台帳** — サイトに掲載する (または掲載候補の) 情報ごとに、出典・取得日・公開可否・更新責務・状態を記録する。「推測によるコンテンツ補完をしない」という制約の監査対象であり、v0.5.0 の実装中は常に参照する。

本書は仕様書であり、実装手順書ではない。各ルートの具体的なリデザインは #128 配下の個別 ticket で行う。

## 2. Route Inventory

App Router (Next.js, `output: "export"` 静的書き出し) の全ルート。ナビゲーションは `src/content/nav.ts` が単一の source of truth で、ヘッダーは `PRIMARY_NAV_LINKS` (底力タイム / プロジェクト / チャネル)、フッターは `SITE_LINKS` (上記 + 初めての方へ / About) を出す。

### 2.1 `/` — ホーム

| 項目 | 内容 |
| --- | --- |
| 目的 | コミュニティの入口。#103 の member-utility-first 配置に従い、活動・プロジェクト・Discord を折り上げに置く |
| 対象読者 | 新規訪問者と既存メンバーの両方 |
| 主要コンテンツ | Discord 参加ボタン (`DISCORD_INVITE`)、Discord ウィンドウモック (`FeaturedPost` + `getChannelPreviewByCategory()`)、底力タイムカード (`IDOBATA_TIME`)、注目プロジェクト (`FEATURED_PROJECTS`、最大 2 件)、管理者 (`ADMINISTRATOR`) と貢献導線 (`CONTRIBUTION_LINKS`) |
| 空状態 | `DISCORD_INVITE` が未設定のときは参加 CTA を出さない。掲載データ (`activities.ts` / `projects.ts` / `channels.ts`) は静的データで、空配列時の描画は未定義 |
| リンク | `/activities/idobata-time`、`/projects/{slug}`、`/projects`、`/welcome`、Discord 招待 URL、管理者の X (Twitter) |

### 2.2 `/welcome` — 初めての方へ

| 項目 | 内容 |
| --- | --- |
| 目的 | まだ参加していない人への短い入口。参加前に何ができ、どこから始まるかを伝える (#103) |
| 対象読者 | 未参加の新規訪問者 |
| 主要コンテンツ | Discord 参加ボタン、カテゴリ別のはじめの一歩ガイド (`START_GUIDE` — `ChannelCategory` を型で参照するためカテゴリ名の不一致はビルドエラーになる)、関連リンク (`RELATED_LINKS`) |
| 空状態 | `DISCORD_INVITE` 未設定時は参加 CTA を出さない。`START_GUIDE` が空でもページは成立する |
| リンク | Discord 招待 URL、`RELATED_LINKS` で定義したサイト内・外部リンク |

### 2.3 `/activities/idobata-time` — 底力タイム

| 項目 | 内容 |
| --- | --- |
| 目的 | 日次の作業時間「いど端 底力 タイム」(21:00–22:40、作業 15 分 ×3 + 休憩 5 分 ×2) の案内 |
| 対象読者 | 参加を検討しているメンバーと新規訪問者 |
| 主要コンテンツ | 概要・時間帯 (`IDOBATA_TIME`)、時間割 (`schedule`)、進行を担う bot への案内 (`botPath` → `/projects/server-bot`) |
| 空状態 | 専用ルートは単一オブジェクトを描画するため空状態は定義されていない。活動自体が終了した場合はルート削除と導線の撤去を伴う判断になる |
| リンク | `/projects/server-bot`、Discord 招待 URL |

### 2.4 `/channels` — チャネル

| 項目 | 内容 |
| --- | --- |
| 目的 | 参加前にサーバーの話題構成を確認できるようにする (#101) |
| 対象読者 | 参加検討者と既存メンバー |
| 主要コンテンツ | 12 カテゴリのチャネル一覧 (`CHANNELS` / `CHANNEL_CATEGORIES`)、最終更新日 (`CHANNEL_SNAPSHOT_DATE` = 2026-09-13)、「随時変動するため掲載値はスナップショット時点」の注記、Discord 参加ボタン |
| 空状態 | `CHANNELS` が空のときは空状態段落 (`チャネル情報はまだ登録されていません。`) を表示 |
| リンク | Discord 招待 URL、サイト内ナビゲーション |

### 2.5 `/projects` — プロジェクト一覧

| 項目 | 内容 |
| --- | --- |
| 目的 | いど端の成果物・運営ツールの一覧 (#103 の主柱の一つ) |
| 対象読者 | 成果物に興味を持った訪問者・メンバー |
| 主要コンテンツ | `PROJECTS` (現行 2 件: LayerNote、ido-bata-server-bot) のカード一覧 |
| 空状態 | 専用の空状態段落は未実装。`PROJECTS` は静的データ (2 件) |
| リンク | `/projects/{slug}` (各カード)、パンくず |

### 2.6 `/projects/[slug]` — プロジェクト詳細

| 項目 | 内容 |
| --- | --- |
| 目的 | プロジェクトごとの概要・機能・状態・リンク集 |
| 対象読者 | プロジェクトの導入・利用を検討する人 |
| 主要コンテンツ | 概要 (`summary`)、機能 (`features`)、状態 (`status`)、リンク (`links`: repository / releases / guide)、内部相互リンク (`relatedLinks`、常に outline ボタン) |
| 空状態 | 未知の slug は `notFound()` → 404 |
| リンク | GitHub リポジトリ / Releases / 使い方ガイド (外部)、`relatedLinks` (サイト内、例: server-bot → `/activities/idobata-time`) |

### 2.7 `/about` — About

| 項目 | 内容 |
| --- | --- |
| 目的 | サーバーの運営スタンスと管理者の参照点 (#103 で純化済み) |
| 対象読者 | コミュニティの信頼性を確認したい訪問者 |
| 主要コンテンツ | サーバー紹介、管理者プロフィール (`ADMINISTRATOR`: 名前、役割、X ハンドル、アイコン)、貢献方法 (`CONTRIBUTION_LINKS`: リポジトリ / Issues / コントリビューションガイド) |
| 空状態 | 専用の空状態はなし。静的な紹介ページ |
| リンク | 管理者の X (Twitter)、`ido-bata/ido-bata.github.io` のリポジトリ / Issues / CONTRIBUTING.md (外部) |

### 2.8 `/news` — お知らせ

| 項目 | 内容 |
| --- | --- |
| 目的 | サイト更新やリリースの告知一覧。新しい順 (`getNewsSortedByDateDesc()`) |
| 対象読者 | サイトとサーバーの変化を追いたい人 |
| 主要コンテンツ | `newsItems` (軽量 Markdown subset: 段落 / 箇条書き / インラインリンク、`src/app/news/markdown.tsx` が描画)。現行 1 件 (2026-09-16) |
| 空状態 | 0 件のときは `まだお知らせはありません。` を表示 |
| リンク | 本文内のインラインリンク |

### 2.9 `/faq` — FAQ

| 項目 | 内容 |
| --- | --- |
| 目的 | 参加前のよくある疑問への回答。アコーディオン (Ark UI) で一問一答を示す |
| 対象読者 | 参加を迷っている訪問者 |
| 主要コンテンツ | `FAQ_ITEMS` (id / question / answer)。活動名と時間は `activities.ts` の `IDOBATA_TIME` を参照するため名称変更が自動追従する。回答末に Discord 参加ボタン |
| 空状態 | `FAQ_ITEMS` が空のときは空アコーディオンではなく空状態段落を表示 |
| リンク | Discord 招待 URL、`/faq#<id>` アンカー |

### 2.10 `/community/rules` — サーバールール

| 項目 | 内容 |
| --- | --- |
| 目的 | サーバー内の振る舞い方針と、チャネルごとの運用ルールの参照点 |
| 対象読者 | 既存メンバーと、参加前にルールを確認する訪問者 |
| 主要コンテンツ | 方針節 (`RuleSection`) とチャネルごとのルール (`ChannelRule`: 用途 + 短い箇条書き)。コピーは `docs/code-of-conduct.md` / `docs/privacy.md` と整合を保つ |
| 空状態 | 専用の空状態はなし。静的な参照ページ |
| リンク | `RuleLink` で定義したサイト内・外部リンク |

### 2.11 ルート以外の App Router 生成物

| 生成物 | 内容 |
| --- | --- |
| `layout.tsx` | 全ルート共通の HTML シェル。メタデータ (title: `ido-bata`、description: 公式ポータル)、ヘッダー (`PRIMARY_NAV_LINKS` + Discord CTA)、フッター (`SITE_LINKS`) |
| `manifest.ts` | PWA manifest |
| アイコン (`favicon.ico` / `icon.png` / `apple-icon.png`) | ブラウザ・OS 向けアイコン |

### 2.12 `not-found` — 404

| 項目 | 内容 |
| --- | --- |
| 目的 | 存在しない URL への応答。静的書き出しでは単一の 404 ページとして機能する |
| 対象読者 | 誤ったリンクを踏んだ訪問者 |
| 主要コンテンツ | 到達不能の旨と、主要ルートへの戻り導線 (フッターの `SITE_LINKS`) |
| 空状態 | — |

## 3. コンテンツ出典台帳

公開してよい情報と、まだ検証できていない情報を分離する。本書が解決する ticket (#130) の要求どおり、各列は「掲載情報 / 出典 / 取得日 / 公開可否 / 更新責務 / 状態」で構成する。

| 掲載情報 | 出典 | 取得日 | 公開可否 | 更新責務 | 状態 |
| --- | --- | --- | --- | --- | --- |
| Discord 招待 URL (`https://discord.gg/qmCGSBmc28`) | Discord 招待リンクの実測。サイトでは `NEXT_PUBLIC_DISCORD_INVITE` → `src/lib/env.ts` 経由で露出 | 2026-12-12 | 公開可。無期限・失効なしを確認済み | 管理者 (手動)。変更時は `.env*` を更新して再ビルド・再デプロイ | 確認済 |
| サーバー名「いど端」 | Discord 公開 API (認証不要の範囲) | 2026-12-12 | 公開可 | 管理者 (手動)。改名はブランド表記に波及するため Issue 経由 | 確認済 |
| メンバー数 81 / オンライン 28 | Discord 公開 API | 2026-12-12 | 公開可。常時変動するため掲載する場合は取得日を必ず併記 | 手動再取得、または公開 API 参照の安全な自動化 (§6) | 確認済 (2026-12-12)。サイトへの掲載要否は #128 で判断 |
| チャネル一覧 (12 カテゴリ・チャネル名・topic) | Discord ギルドスナップショット (ido-bata-server-bot 経由、#101) → `src/content/channels.ts` に手動正規化して格納 | 2026-09-13 | 公開可。staff 専用 `#moderator-only` は掲載から除外済み | 管理者 (手動)。bot token を使った再取得スクリプトはビルド時に実行しない (§6) | **未確認 / 再取得要**。2026-12-12 時点で bot token が取得できず、スナップショットから 3 か月経過のため現状との突合なし |
| 底力タイムの時間割 (21:00–22:40、作業 15 分 ×3 + 休憩 5 分 ×2) | サーバーの日次運用 (bot が進行) → `src/content/activities.ts` に手動記載 | 公開時 (2026-09-16) を最後に再突合なし | 公開可 | 管理者 (手動)。FAQ は `IDOBATA_TIME` を参照するため自動追従 | 未再確認。v0.5.0 での運用との突合は #128 配下で要確認 |
| プロジェクト情報: LayerNote (概要・機能・状態・リンク) | `src/content/projects.ts` + GitHub リポジトリ `ido-bata/Ae_LayerNote` | 2026-12-12 (gh api 突合) | 公開可 | 各リポジトリの release 時に管理者が手動更新 | 確認済。Ae_LayerNote はリリース未作成のため Releases リンクは「確認する」形で維持 |
| プロジェクト情報: ido-bata-server-bot | `src/content/projects.ts` + GitHub リポジトリ `ido-bata/ido-bata-server-bot` | 2026-12-12 (gh api 突合) | 公開可 | 同上 | 確認済。リポジトリのタグは v0.2.0 のみ (リリース運用は未整備) |
| org プロダクト全体の一覧 | GitHub API (`gh api`) — ido-bata org の全リポジトリ | 2026-12-12 | 公開可: public リポジトリのみ。`ae-farm` (private) と `ae-test` は掲載対象外 | 管理者 (手動)。掲載要否はプロジェクト単位で #128 が判断 | 確認済 (2026-12-12)。ty-plus v0.13.1 (public、homepage `https://ty-plus-web.rebuild-up-up.workers.dev/`)、Ae_LayerNote (リリースなし)、ae-a8n v0.7.0、aepic (Rust 製 AEGP フレームワーク、リリースなし)、ae-devtools v0.8.0、ido-bata-server-bot (tag v0.2.0 のみ)。現行の `/projects` は LayerNote と server-bot の 2 件のみ掲載 |
| 管理者プロフィール (samuido、`@361do_sleep`、アイコン URL) | `src/content/community.ts`。アイコンは `pbs.twimg.com` から直接読み込み | 公開済 | 公開可 | 管理者本人 (手動) | 確認済 (掲載継続) |
| サーバールール・コミュニティ方針 | `src/content/rules.ts`、`docs/code-of-conduct.md`、`docs/privacy.md` | 公開済 | 公開可 | 管理者 (Issue 経由で変更) | 確認済 |
| FAQ | `src/content/faq.ts` | 公開済 | 公開可 | 管理者 (手動) | 確認済 |
| お知らせ | `src/content/news.ts` | 公開済 (最新 1 件: 2026-09-16) | 公開可 | 管理者 (手動追記) | 確認済 |
| 運営スタンス・貢献リンク | `src/app/about/page.tsx`、`src/content/community.ts` (`CONTRIBUTION_LINKS`) | 公開済 | 公開可 | 管理者 (手動) | 確認済 |
| チャネル表示名・説明の言い換え | 生成しない。`channels.ts` はサーバー上の文字列をそのまま使う (#101 の運用方針) | — | — | — | 運用方針として確定済 (#101) |

## 4. 対象外・未確定事項

v0.5.0 の実装中に勝手に埋めない。必要になった時点で #128 で判断する。

- **チャネル一覧の再取得** — スナップショットが 2026-09-13 のまま。bot token が使えない限り突合できない。再取得できるまでは、既存の掲載値と `CHANNEL_SNAPSHOT_DATE` を変更しない。
- **メンバー数 / オンライン数の掲載要否と更新方法** — 2026-12-12 の実測値は確認済みだが、掲載するか、掲載するなら手動か安全な自動化かは未決。
- **org プロダクトの掲載範囲** — ty-plus / ae-a8n / aepic / ae-devtools を `/projects` に加えるかどうか。加える場合は掲載文言の一次ソース (各リポジトリの README 等) からの確認が前提。
- **idobata-server-bot のリリース運用** — タグは v0.2.0 のみ。プロジェクト詳細ページに Releases リンクを出すかどうかはリリース運用の整備と合わせて判断する。
- **E2E テスト** — v0.5.0 のリリース候補フリーズ時に実施する。本 ticket の scope 外。

## 5. 意思決定記録: member-utility-first 配置の維持

**決定** — 全面更新 (#128) でも、#103 で確定した member-utility-first の配置を変更しない。

**理由** — サイトの第一の読者は、活動 (底力タイム) と成果物 (プロジェクト) を日常的に使うメンバーであり、#103 の時点で `/` をその読者の utility に振り向け、未参加者向けの案内は `/welcome` に、信頼性の参照は `/about` に分離済みである。#101 の実情報正規化と #128 の全面更新は、この配置を前提とした情報の鮮度・整合の改善である。

**実装への含意** — v0.5.0 で新たに情報を載せる場合も、既存の utility-first 構造に組み込む。トップページの役割を「紹介」へ戻す方向の提案は、本更新の scope 外として扱う。

## 6. 更新責務ポリシー

### 6.1 手動更新を基本とする

全コンテンツの更新責務は管理者にある。手動更新の単位は Issue (運営方針に関わるもの) または直接の編集 (文言・日付の修正)。チャネル一覧のように外部の一次ソースを写すデータは、人間が読んで正規化した静的ファイル (`src/content/*`) だけを公開側の状態とする。

### 6.2 安全な自動化の境界

自動化してよいのは次をすべて満たす場合のみ。

1. 認証不要の公開データ (例: Discord の公開 API で取得できる招待・メンバー数) だけを扱う。
2. 取得結果をそのまま公開せず、**日付を記録する**。表示側は必ず取得日を併記できる。
3. 取得プロセスが失敗した場合、サイトのビルドが壊れず、古い値も黙って上書きしない。
4. 生成物はレビュー可能な形 (PR の diff) でリポジトリに入る。

この境界を満たさないもの (bot token 必須のチャネル一覧の再取得など) は手動更新のままにする。

### 6.3 ビルド時の生 token 禁止

ビルドプロセスはいかなる Discord bot token も参照しない。`NEXT_PUBLIC_*` 環境変数は公開 URL (招待リンク) だけを扱い、`.env.example` に値の例を維持する。静的書き出しの特性上、`NEXT_PUBLIC_*` はビルド時にバンドルへインラインされるため、これを秘密情報として扱ってはならない。
