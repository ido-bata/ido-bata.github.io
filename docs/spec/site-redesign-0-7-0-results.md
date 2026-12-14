# サイト再設計 結果 (v0.7.0 / issue #173)

> Status: 実装済み (`release-0-7-0` train)。仕様は
> [`site-redesign-0-7-0.md`](./site-redesign-0-7-0.md)、before 証跡は
> [`screenshots/redesign-0-7-0/before/`](./screenshots/redesign-0-7-0/before/)、
> after 証跡は [`screenshots/redesign-0-7-0/after/`](./screenshots/redesign-0-7-0/after/)。

このドキュメントは再設計の結果を記録する。判断の根拠 (route ごとの存在理由) は
仕様 §2–§7 にある。ここでは実測値と、観察で裏付けを取った結果を示す。

## 比較指標 (v0.6.0 公開版 → 再設計後)

ページ高さ (full-page px、light テーマ、`metrics.json` より):

| Route                    | desktop before | desktop after | mobile before | mobile after |
| ------------------------ | -------------: | ------------: | ------------: | -----------: |
| /                        |          2,973 |         2,600 |        5,034* |        2,974 |
| /welcome                 |          1,870 |         1,889 |        3,053* |        1,778 |
| /projects                |          3,505 |         2,100 |        5,967* |        2,494 |
| /projects/layer-note     |          2,553 |         1,761 |        3,612* |        1,841 |
| /channels                |          6,012 |         4,609 |        9,507* |        5,788 |
| /activities/idobata-time |          1,579 |         1,092 |        2,711* |        1,459 |
| /blog                    |          1,731 |         1,153 |        2,298* |        1,072 |
| /news                    |          1,849 |           993 |        2,920* |          882 |
| /events                  |          1,442 |           900 |        2,061* |          823 |
| /members                 |          1,985 |         1,112 |        2,867* |        1,124 |
| /showcase                |          1,891 |         1,140 |        2,855* |        1,127 |
| /bot                     |          1,784 |         1,149 |        2,769* |        1,262 |
| /community/rules         |          2,889 |         2,338 |        4,229* |        2,863 |
| /faq                     |          1,997 |         1,391 |        2,858* |        1,434 |
| /links                   |          1,632 |         1,058 |        2,419* |        1,001 |
| /about                   |          2,408 |         3,272 |        3,071* |        3,222 |
| /contact                 |          2,203 |         1,249 |        2,853* |        1,143 |
| /search                  |          1,342 |           900 |        2,139* |          823 |

\* モバイルの before 値は、正本のビルドから再生成したメトリクス
(`.screenshots-full/before/metrics.json`) より取得。コミットされた before
セットは、前回のセッションのワークフローでキュレーションされた
初回ビューポート画像 (80ファイル) でした。正本ビルドにおけるメトリクスは、
ヘッダーの Discord CTA と一致していました。

- **モバイル Home: 5,034px → 2,974px (−41%)。最大の間延びページが解消。**
- **一覧ページのモバイル: /projects 5,967px → 2,494px (−58%)、/news 2,920px → 882px (−70%)。**
- **/about は意図的に増加 (2,408px → 3,272px): フッターの理念 3 項目、運営、
  サイト/GitHub 情報の受け皿 (仕様 §3)。**
- **/channels は依然として長い (4,609px): チャンネル一覧というデータそのもの。
  説明文ではなくテーブルなので、閲覧時の情報密度は高い (仕様 §3)。**

## フッター

- 全ページで 20 リンク → 7 リンク。フッターは全ビューポートで 1 行の
  コンパクトなブロック (146px desktop / 183px mobile)。

## タスク別クリック数 (T1–T7)

| タスク                   | 入口                                                         | 状態       |
| ------------------------ | ------------------------------------------------------------ | ---------- |
| T1 Discord に参加        | 全ページのヘッダー CTA (desktop) / モバイルメニュー (mobile) | 1 クリック |
| T2 参加手順・ルール      | ヘッダーメニュー → /welcome                                  | 2 クリック |
| T3 AE ツールを探して導入 | Home の「制作ツール」→ 詳細ページ                            | 2 クリック |
| T4 活動 / チャネル確認   | Home の「最新情報」+「活動」→ /channels                      | 1 クリック |
| T5 更新情報を追う        | Home の「最新情報」→ /news, /blog                            | 1 クリック |
| T6 連絡する              | /contact (フッター 1 行 + ヘッダーメニュー)                  | 1 クリック |
| T7 作品・メンバーを見る  | 一覧ページ (空データ時は申請導線を提示)                      | 1 クリック |

## 証跡の所在

- before 初回ビューポート画像 (全 route、light): `screenshots/redesign-0-7-0/before/`
- after 初回ビューポート画像 + 主要テンプレートの full-page 画像:
  `screenshots/redesign-0-7-0/after/` (light。dark と全 route の完全セットは
  ローカル成果物: `.screenshots-full/`)
- 数値: `before/metrics.json` / `after/metrics.json` (route × viewport × theme ごと)
- 完全セットの再生成: `bunx playwright test tests/e2e/screenshots.spec.ts`
  (`SCREENSHOT_DIR` + `SCREENSHOT_ROUTES` env)。before は v0.6.0 正本の
  worktree からビルド (`git worktree add` `4e1110b`)。
- キャプチャ条件: 本番同等の env (`.env.example` の Discord 招待 URL を設定)。
  `NEXT_PUBLIC_DISCORD_INVITE` が未設定のビルドでは CTA が表示されないため、
  証跡は本番の条件と一致させること。

## 仕様からの逸脱と判断 (受入監査後に修正)

受入監査
([issue #173 コメント](https://github.com/ido-bata/ido-bata.github.io/issues/173#issuecomment-7690590573))
で、このドキュメントの初版に書いた「逸脱なし」「重複なし」は誤りだったことが判明した。
撤回して訂正する:

- Home は全8プロジェクトの summary を /projects と二重掲載していた
- 活動欄の12個の chip がすべて同じ遷移先 (/channels) だった
- /about は 03/04/05 の section 間で Issues・外部リンクを重複掲載していた
- 詳細ページの meta 行が本文 (対象者・状態) と重複していた
- 「基本」badge と Discord CTA が light で白地に白になる Panda token
  パスの bug (`fg.DEFAULT` / `accent.DEFAULT` が無効な CSS 値として出力される)
  を抱えていた — 第二パスで全置換して修正

これらの修正は [`site-redesign-0-7-1.md`](./site-redesign-0-7-1.md) (第二パス) に記録する。
