# server/ — BFF / API backends (Issues #33, #57)

サイト (`ido-bata.github.io`、静的書き出し) が利用するバックエンド本体。
ADR-0004 (メンバー認証 BFF) / ADR-0005 (サイト内 Q&A endpoint) の実装。

## Runtime の決定

**Hono** (TypeScript フレームワーク) を採用する。

- Cloudflare Workers で動作する (ADR-0004/0005 が定める本番 runtime と同一)
- Web 標準 API のみに依存するため、ローカル検証は Bun で直接実行できる
  (実サービス登録・deploy・課金は不要)
- アプリは `fetch` ハンドラとして構成するため、HTTP サーバを起動しなくても
  `app.request()` で統合テストができる (外部通信ゼロ)

## 構成

```
server/
  src/
    lib/        共通 (env 解析、cookie、CORS など)
    member/     #33 メンバー認証 BFF (Discord OAuth provider と session store は注入可能)
    qa/         #57 Q&A endpoint (retrieval / LLM provider adapter は注入可能)
  test/         統合テスト (app.request() で実行。外部通信なし)
  wrangler.jsonc  本番 deploy 用の設定 (実行は未承認。このリポジトリでは検証しない)
```

## ローカル実行

```bash
bun run dev:member   # メンバー BFF を localhost:8787 で起動
bun run dev:qa       # Q&A endpoint を localhost:8788 で起動
```

OAuth provider・LLM provider・session store は注入可能 (interface) で、
実サービスの認証情報がなくてもダミー実装で login → callback → session →
認可 → logout の一連の動作をローカルで検証できる。

## 外部サービス設定との分離

- 実サービス (Discord OAuth app、LLM provider) の登録・課金・secret 設定は
  承認事項であり、このリポジトリでは行わない
- secret は Workers の secrets として本番環境でのみ設定する
  (コード・設定ファイル・ログに含めない)
- 注入する adapter が未設定の場合、対応する endpoint は安全に無効化される
  (サイト側と同じ「未設定時は完全無効」契約)
