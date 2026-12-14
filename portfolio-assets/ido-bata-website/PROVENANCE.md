# ido-bata-website ポートフォリオ代表画像

## ファイル

- `ido-bata-website-main.png` — 主画像（メイン）

## 出典・再現手順

- 撮影対象: 公開サイト https://ido-bata.github.io/ （GitHub Pages、`main` ブランチからの静的エクスポート）
- 撮影対象版: **v0.5.0 正式公開版** — Release PR #129 マージコミット `main` @ `702ae46f2e19a9b7e31283f7b4ea442f50888d26`（tag [v0.5.0](https://github.com/ido-bata/ido-bata.github.io/releases/tag/v0.5.0)、2026-12-13 公開。Pages deploy run 49055387804 success）
- 撮影方法: Playwright (Chromium) で viewport 1600x900・deviceScaleFactor 2・colorScheme light・locale ja-JP、`networkidle` + 1.5 秒待機後に PNG スクリーンショット
- 再現コマンド例:

  ```bash
  bun add playwright
  # 下記スクリプト相当: chromium.launch() → newPage({viewport:{width:1600,height:900},deviceScaleFactor:2,colorScheme:"light",locale:"ja-JP"})
  # → page.goto("https://ido-bata.github.io/", {waitUntil:"networkidle"}) → waitForTimeout(1500) → screenshot(png)
  ```

- 撮影日: 2026-12-13

## 仕様

- 寸法: 3200 x 1800 px（16:9、PNG）
- 内容: トップページのヒーローセクション。「いど端」タイトル、Discord 風の活動プレビューカード、v0.5.0 更新済みの統計表示（「メンバー 81人・オンライン29人 (2026-12-13 時点)」）、「使えるもの」セクションまで 1 画面に収まる構図
- ブラウザ UI・OS UI なし（ページコンテンツのみ）

## alt / caption 案

- alt: `ido-bata 公式サイトのトップページ。ヘッダーと「いど端」のヒーローセクション、Discord 風の活動プレビュー、「使えるもの」セクションが表示されている`
- caption: `ido-bata 公式サイト（https://ido-bata.github.io/）のトップページ`

## 権利・公開境界

- 公開サイトの表示内容をそのまま撮影したもので、非公開情報・個人情報・機密は含まない
- ページ内の Discord アバター画像は公開サイト上で既に公開されている第三者素材の表示であり、原本の権利は各権利者に帰属する。本画像はサイト全体の紹介用スクリーンショットとしての利用を想定
- ポートフォリオ CMS への掲載可否の最終判断は監督側で行う

## 改版履歴

- 2026-11-25: 初版（pre-v0.5.0 公開ビルド `main` @ `865d8c8` から撮影）
- 2026-12-13: v0.5.0 正式公開版 (`main` @ `702ae46`) に撮影対象を更新。全面更新後のデザイン・統計表示を反映
