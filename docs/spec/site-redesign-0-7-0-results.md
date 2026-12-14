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
| /                        |          2,973 |         1,336 |        5,034* |        1,555 |
| /welcome                 |          1,870 |         1,697 |        3,053* |        1,682 |
| /projects                |          3,505 |         1,041 |        5,967* |        1,199 |
| /projects/layer-note     |          2,553 |         1,705 |        3,612* |        1,785 |
| /channels                |          6,012 |         4,383 |        9,507* |        5,715 |
| /activities/idobata-time |          1,579 |         1,092 |        2,711* |        1,459 |
| /blog                    |          1,731 |         1,153 |        2,298* |        1,072 |
| /news                    |          1,849 |           900 |        2,920* |          823 |
| /events                  |          1,442 |           900 |        2,061* |          823 |
| /members                 |          1,985 |           900 |        2,867* |          823 |
| /showcase                |          1,891 |           900 |        2,855* |          823 |
| /bot                     |          1,784 |         1,149 |        2,769* |        1,262 |
| /community/rules         |          2,889 |         2,338 |        4,229* |        2,863 |
| /faq                     |          1,997 |         1,391 |        2,858* |        1,434 |
| /links                   |          1,632 |         1,058 |        2,419* |        1,001 |
| /about                   |          2,408 |         1,582 |        3,071* |        1,896 |
| /contact                 |          2,203 |           900 |        2,853* |          823 |
| /search                  |          1,342 |           900 |        2,139* |          823 |

\* モバイルの before 値は、正本のビルドから再生成したメトリクス
(`.screenshots-full/before/metrics.json`) より取得。コミットされた before
セットは、前回のセッションのワークフローでキュレーションされた
初回ビューポート画像 (80ファイル) でした。正本ビルドにおけるメトリクスは、
ヘッダーの Discord CTA と一致していました。

「after」列は第3パス候補の計測値 (`after/metrics.json` の light 値、
desktop 1440×900 / mobile 412×823) で、第二パス受入監査で指摘された
古い計測値 (第一パスの 2,600 / 2,974、2,100 / 2,494 など) を置き換えたもの。
3,000px 超の項目は存在しない。

- **モバイル Home: 5,034px → 1,555px (−69%)。最大の間延びページが解消。**
- **一覧ページのモバイル: /projects 5,967px → 1,199px (−80%)、/news 2,920px → 823px (−72%)。**
- **/about は第二パスで重複を解消し、理念・運営・サイト情報の 3 バンドに圧縮
  (2,408px → 1,582px)。第二パス時点の「意図的に増加 (3,272px)」の記述は撤回。**
- **/contact・/members は 1 画面 (900px / 823px) に収まる: Contact は 2
  リンク+短い補足の自然幅行、Members は h1+現状文+受信カードの 1 単位。**
- **/channels は依然として長い (4,383px): チャンネル一覧というデータそのもの。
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
| T4 活動 / チャネル確認   | Home の「今のサーバー」活動行 → /channels                    | 1 クリック |
| T5 更新情報を追う        | Home の「最近の更新」→ /news, /blog                          | 1 クリック |
| T6 連絡する              | /contact (フッター 1 行 + ヘッダーメニュー)                  | 1 クリック |
| T7 作品・メンバーを見る  | 一覧ページ (空データ時は申請導線を提示)                      | 1 クリック |

## 証跡の所在

- before 初回ビューポート画像 (全 route、light): `screenshots/redesign-0-7-0/before/`
- after 初回ビューポート画像 + 主要テンプレートの full-page 画像:
  `screenshots/redesign-0-7-0/after/` (light。dark は主要 route の first、
  全 route の完全セットはローカル成果物: `.screenshots-full/`)
- 数値: `before/metrics.json` / `after/metrics.json` (route × viewport × theme ごと)
- **画像 ↔ build の対応: `after/evidence-manifest.json`** — 対象画像ごとの
  git blob SHA と撮影元 build を記録する。第二パス受入監査で、5 枚の after
  画像が第一パス (`bf5df582`) と同一 blob のまま残っている不整合を指摘され、
  第3パス候補の単一 build から代表テンプレート分を同一 env で再取得した
  (Home / Projects / 代表詳細 ty-plus・ae-a8n / Contact / Members / about・channels
  の full、および en ミラー)。未再取得の route (ページコード不変) は第二パス
  build (`063ee510`) の画像のまま manifest に区別して記録する。第3パス
  build の SHA: `3f5fa603b1aa4d78107a1d21a31a1702b7e0a937`。
- 完全セットの再生成: `bunx playwright test tests/e2e/screenshots.spec.ts`
  (`SCREENSHOT_DIR` + `SCREENSHOT_ROUTES` env)。before は v0.6.0 正本の
  worktree からビルド (`git worktree add` `4e1110b`)。
- キャプチャ条件: 本番同等の env (`.env.example` の Discord 招待 URL を設定)。
  `NEXT_PUBLIC_DISCORD_INVITE` が未設定のビルドでは CTA が表示されないため、
  証跡は本番の条件と一致させること。

## 第三パス (第二パス受入監査への対応)

第二パス受入監査
([issue #173 コメント](https://github.com/ido-bata/ido-bata.github.io/issues/173#issuecomment-7695926367))
で指摘された設計問題への対応:

- **Home**: news と blog を別々の役割で並べる代わりに、統合した時系列
  (最新 3 件) にした。活動 (いど端 底力 タイム) をパネルの先頭行に置き、
  下部に活動の重複行はない。mobile は情報優先順位を別に設計し、
  identity → 制作ツール → 参加 → 今のサーバー の順にした
  (更新告知が主要導線を押し出さない)。
- **Projects**: ページ直下の自己説明とカテゴリ説明を削除し、h1 + カテゴリ
  見出し + 行の 1 つの面にした。行契約 (名前 → 配布状態 → 一行ラベル、
  折り返しはラベル側だけが受ける) を全行で統一し、「配布あり」badge を
  右端ではなく名前の隣に置いた。desktop は 8 件すべてが初回ビューに収まる。
  en 版 `/en/projects` も同一構成に更新 (旧カードグリッドのままだった)。
- **Contact**: 1088px を 2 分割する横長ボタンをやめ、自然幅の行動 +
  短い補足の 2 行に集約。2 リンクの説明と重複する paragraph は削除。
- **Members**: h1 直下の空状態と受信カードを別 section の巨大余白で分ける
  代わりに、1 つの section の 1 単位にした。空状態 (0 件) のまま
  受信導線 (Discord / Issue フォーム) を同じまとまりで提示する。
  監査の「Showcase も同様の判断」に従い、/showcase (ja/en) も同一構成にした
  (900px / 823px、1 画面に収まる)。
- **About / Channels**: ページコードは変更せず、古かった full 画像と
  metrics を第3パス build から再取得して重複解消を実画像で確認した。
  /showcase も同様に受入監査へ対応 (別コミット、下記)。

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
