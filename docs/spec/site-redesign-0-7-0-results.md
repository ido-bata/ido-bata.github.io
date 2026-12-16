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
| /activities/idobata-time |          1,579 |           964 |        2,711* |        1,395 |
| /blog                    |          1,731 |           961 |        2,298* |          976 |
| /news                    |          1,849 |           900 |        2,920* |          823 |
| /events                  |          1,442 |           900 |        2,061* |          823 |
| /members                 |          1,985 |           900 |        2,867* |          823 |
| /showcase                |          1,891 |           900 |        2,855* |          823 |
| /bot                     |          1,784 |         1,021 |        2,769* |        1,198 |
| /community/rules         |          2,889 |         2,210 |        4,229* |        2,799 |
| /faq                     |          1,997 |         1,327 |        2,858* |        1,402 |
| /links                   |          1,632 |           930 |        2,419* |          937 |
| /about                   |          2,408 |         1,582 |        3,071* |        1,896 |
| /contact                 |          2,203 |           900 |        2,853* |          823 |
| /search                  |          1,342 |           900 |        2,139* |          823 |

\* モバイルの before 値は、正本のビルドから再生成したメトリクス
(`.screenshots-full/before/metrics.json`) より取得。コミットされた before
セットは、前回のセッションのワークフローでキュレーションされた
初回ビューポート画像 (80ファイル) でした。正本ビルドにおけるメトリクスは、
ヘッダーの Discord CTA と一致していました。

「after」列は第4パス候補の計測値 (`after/metrics.json` の light 値、
desktop 1440×900 / mobile 412×823) で、第二パス受入監査で指摘された
古い計測値 (第一パスの 2,600 / 2,974、2,100 / 2,494 など) を置き換えたもの。

ページ高さは診断値で、長いこと自体は削る理由にならない。3,000px を超える
route と理由 (第4パス計測):

| Route               | desktop | mobile | 理由                                                          |
| ------------------- | ------: | -----: | ------------------------------------------------------------- |
| /channels           |   4,383 |  5,715 | チャネル一覧というデータそのもの。説明文ではなくテーブル (§3) |
| /en/channels        |   4,496 |  5,890 | 同上 (英語版)                                                 |
| /en/community/rules |   2,343 |  3,141 | 長文ルール。削るべき内容は無い (§3)                           |
| /en/projects/aepic  |   2,378 |  3,098 | aepic の機能一覧を載せた詳細ページ (§6.2)                     |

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

| タスク                   | 入口                                                                                                              | 状態       |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------- | ---------- |
| T1 Discord に参加        | 全ページのヘッダー CTA (desktop) / モバイルメニュー (mobile)                                                      | 1 クリック |
| T2 参加手順・ルール      | ヘッダーメニュー → /welcome                                                                                       | 2 クリック |
| T3 AE ツールを探して導入 | Home の「制作ツール」→ 詳細ページ                                                                                 | 2 クリック |
| T4 活動 / チャネル確認   | Home の「今のサーバー」活動行 → /activities/idobata-time (日程)。チャネル一覧はヘッダー「チャネル」→ /channels    | 1 クリック |
| T5 更新情報を追う        | Home の「最近の更新」→ /news, /blog                                                                               | 1 クリック |
| T6 連絡する              | /contact (フッター 1 行 + ヘッダーメニュー)                                                                       | 1 クリック |
| T7 作品・メンバーを見る  | ヘッダー「もっと見る」(mobile はメニュー) → /showcase・/members。一覧は空データ時、申請導線を 1 単位で提示 (§6.3) | 2 クリック |

## 証跡の所在

- before 初回ビューポート画像 (全 route、light): `screenshots/redesign-0-7-0/before/`
- after 初回ビューポート画像 + 主要テンプレートの full-page 画像:
  `screenshots/redesign-0-7-0/after/` (light。dark は主要 route の first、
  全 route の完全セットはローカル成果物: `.screenshots-full/`)
- 数値: `before/metrics.json` / `after/metrics.json` (route × viewport × theme ごと)
- **画像 ↔ build の対応: `after/evidence-manifest.json`** — 全 after 画像を
  provenance ごとに記録する。(1) 第4パス候補 build (第3パス監査の finding 1・4
  修正 + stale blob 89 枚の再取得。撮影器は HTTP status / main / footer の
  成立を検証)、(2) 第3パス build (第4パスで差分のない route のみ再利用)、
  (3) 第4パスでソース差分があるが描画がバイト一致する画像 (Home DOM 順序変更、
  Contact 未使用 import 削除 — cmp / src diff で根拠を記録)、
  (4) 第二パス build `063ee510` (同様に不変確認済み。「最新候補の撮影」とは
  表示しない)。除外: 英語ブログ個別記事 (`/en/blog/<slug>`) は存在しない
  route のため、404 キャプチャ (画像 2 枚 + metrics 4 計測) を証跡から削除し、
  manifest の excluded と一致させた。
  第二パス監査で指摘された 5 枚の stale blob と、第3パス監査で指摘された
  `en-blog` first (`bf5df582` blob `d645b6fa`) は全て置き換え済み
  (working tree の blob 比較で 0 件を確認)。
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

## 第四パス (第3パス受入監査への対応)

第3パス受入監査
([issue #173 コメント](https://github.com/ido-bata/ido-bata.github.io/issues/173#issuecomment-7718574554))
の 4 finding への対応:

1. **英語 Home の宛先解決** (機能回帰): blog 記事は日本語のみのため、
   en Home の更新行は日本語記事 `/blog/<slug>` へリンクし、行内に
   Issue #23 契約の「Japanese only」chip を添える。存在しない
   `/en/blog/<slug>` への deep link は生成しない。活動行は既存の
   `/en/activities/idobata-time` へ。検証は URL 文字列の再生成ではなく、
   候補成果物上の実リンク列挙 + 全遷移先の HTTP status 検証とクリック到達
   (`tests/e2e/home.spec.ts`)。
2. **証跡の判定**: 第一パス (`bf5df582`) と同一 blob だった 89 枚
   (共有 Header/CSS 変更を含む second pass より前の blob) を候補 build から
   再取得し、working tree blob 比較で 0 件を確認。撮影器
   (`tests/e2e/screenshots.spec.ts`) は HTTP status < 400 と main/footer の
   成立を検証し、404 を route 証跡に分類しない。存在しない en ブログ個別記事の
   404 キャプチャ (2 枚) は証跡から除外。manifest は 第4パス候補 / 第3パス /
   第二パス再利用の 3 provenance + 除外を記録し、本文の「単一 build」記述と
   矛盾しない。
3. **数値・仕様の正本**: 「3,000px 超の項目は存在しない」を撤回し、
   例外 (/channels, /en/channels, /en/community/rules, /en/projects/aepic)
   と理由を表で記録。第三パス以降の確定判断は仕様
   (`site-redesign-0-7-0.md` §3/§5/§6.1/§6.3/§6.4/§6.5) に追記・上書きした
   (results のみを実装仕様にしない)。
4. **モバイル順序の操作契約**: Home (ja/en) は CSS `order` を廃止し、
   DOM 順 = mobile の視覚順・Tab 順・読み上げ順 (hero → 制作ツール →
   参加 → 今のサーバー) に統一。desktop は panel を明示 grid 行で
   hero の隣に配置する (placement のみ、DOM 順不変)。mobile での
   キーボード順を実 Tab 遷移で検証 (`tests/e2e/home.spec.ts`)。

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

## 第4パス受入対応 (公開 readiness)

第4パス受入再判定
([issue #173 コメント](https://github.com/ido-bata/ido-bata.github.io/issues/173#issuecomment-7758710937))
で保留されていた公開ゲートへの対応:

- **CI E2E の canonical 失敗を解消**: CI の `gate:e2e` は
  `NEXT_PUBLIC_DISCORD_INVITE` 未設定で build するため HomeHero CTA が
  描画されず、旧 keyboard-order テストは「main の最初の a をフォーカスして
  から Tab」する書き方で最初のツール行を取りこぼしていた。テストを
  ページ先頭からの実 Tab 遷移に改め、CTA 有無によらず (a) main 内の最初の
  フォーカスが CTA または最初のツール行であること、(b) 主要導線 6 リンクが
  全て Tab で到達し相対順が正しいことを検証する。 ja/en 両方で実施。
  ローカルで CI と同一条件 (`NEXT_PUBLIC_DISCORD_INVITE` 未設定の build +
  e2e) を再現して green を確認済み。
- **実クリック到達**: en Home の記事行は HTTP fetch ではなく実クリックで
  遷移し、URL が `/blog/<slug>/` で記事 h1 が表示されることを e2e で確認。
  リンク全件の HTTP 検証は維持。
- **記録の整合**: `after/metrics.json` から存在しない /en/blog/<slug> の
  main/footer=0 の 4 計測を削除 (manifest excluded と一致)。manifest の
  第3パス再利用から、第4パスにソース差分のある Home/Contact の画像を
  「fourthPassRenderIdentical」(バイト一致 + src diff の根拠付き) へ分離。
  T4 の入口を実リンク (活動行 → /activities/idobata-time、チャネルは
  ヘッダー) に訂正。PR 本文のテスト数を最新結果に更新。
