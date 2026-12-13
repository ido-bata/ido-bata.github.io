# コンポーネントカタログ (Issue #41)

サイトのコア presentational コンポーネントをサーバーサイドで静的 HTML に
レンダリングする最小構成のカタログです。Storybook / Histoire のような
コンポーネントブラウザツールチェーンは導入していません。

## 使い方

```bash
bun run catalog
```

`.catalog-out/`（gitignore 済み）に `index.html` と各コンポーネントの
エントリページを出力します。ブラウザで開いて確認してください。

## 構成

| ファイル                       | 役割                                                                                  |
| ------------------------------ | ------------------------------------------------------------------------------------- |
| `src/catalog/catalog.tsx`      | 純粋モジュール: カタログ定義 (`CATALOG_ENTRIES`) と `react-dom/server` による描画関数 |
| `scripts/catalog.ts`           | CLI ラッパー: `.catalog-out/` へのファイル書き出しのみ                                |
| `src/catalog/catalog.test.tsx` | Vitest unit test: 描画ロジックを in-process で検証                                    |

## カバー範囲

- `Breadcrumb` — `src/content/nav.ts` の実データからサンプル構築
- `EventCard` — `tests/fixtures/events.ts` の fixture（実イベントは 0 件のため、fixture であることを明示して使用）
- `DiscordJoinButton` — `NEXT_PUBLIC_DISCORD_INVITE` 未設定時は placeholder href を明示
- `ThemeToggle`
- `BlogPager`
- `NotFoundContent`
- `Analytics` — analytics-inert check: 未設定では何もレンダリングしないこと (ADR-0006)。CLI もこの不変条件を検証して失敗します

注意: PandaCSS のスタイルは PostCSS で別途ビルドされるため、このカタログは
マークアップ構造の確認用です。配色・余白を含む見た目の確認は `bun run dev` で
行ってください。

## Storybook / Histoire を採用しない判断

`docs/spec/backlog-ledger-0-6-0.md` の 2026-12-13 監査で Issue #41
（コンポーネントカタログ (Storybook / Histoire)）は v0.6.0 scope 外として
未着手の記録が残っている。この静的エクスポートサイト (`output: "export"`) に
対して、Storybook / Histoire はビルドランタイム・依存ツリー・メンテナンス
コストが過大であると判断し、代わりに `react-dom/server` + Vitest の既存
セットアップだけで動く上記の最小カタログを実装した。コンポーネントの動作
保証は既存の unit / e2e テストが担い続け、カタログは開発時の参照用に留める。
Storybook 相当のインタラクティブな検証が必要になった時点で、あらためて
ticket として依存導入の判断を行うこと。
