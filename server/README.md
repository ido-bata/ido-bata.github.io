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
      ports.ts               OAuthProvider / MemberSessionStore / OAuthStateStore port
      app.ts                 createMemberApp: Hono アプリ本体 (endpoint 契約)
      session-store.ts       in-memory session store / OAuth state store / 短期 token・login code
      discord-provider.ts    実 provider (Discord OAuth2 / guilds.members.read)
      fake-provider.ts       FAKE provider (dev / テスト専用・非公開)
      env.ts                 env 契約パース + createMemberAppFromEnv
      dev.ts                 bun run dev:member エントリ (localhost:8787)
    qa/         #57 Q&A endpoint (retrieval / LLM provider adapter は注入可能)
      provider.ts             provider interface (QaGenerationProvider)
      extractive-provider.ts  既定: LLM 不使用の抽出型 provider
      anthropic-provider.ts   Anthropic Messages API 対応 (鍵設定時のみ構築)
      citations.ts            citation 検証 (インデックス URL 集合と照合)
      rate-limit.ts           per-client sliding window (site 側実装を再利用)
      app.ts                  createQaApp: Hono アプリ本体
      runtime.ts              env からの組み立て (provider 選択)
      config.ts               上限値 / origin 許可リストのパース
      dev.ts                  bun run dev:qa エントリ (localhost:8788)
  fixtures/     qa-index.json — dev / テスト用の小規模 fixture インデックス
  test/         統合テスト (app.request() で実行。外部通信なし)
  wrangler.jsonc  本番 deploy 用の設定 (実行は未承認。このリポジトリでは検証しない)
```

## メンバー認証 BFF (issue #33 / ADR-0004)

endpoint 契約はサイト側 `src/lib/member-auth/` が期待するものと 1:1:

```
GET  /api/auth/login            302 → provider authorize URL (state は BFF 生成・single-use)
GET  /api/auth/callback/discord state 検証 → code 交換 → guild member/ロール照合
                                → セッション発行 (HttpOnly cookie + 1回限り login_code を
                                  return_to に付与してサイトへ 302)
POST /api/auth/logout           サーバ側セッション失効 + cookie クリア (Origin 検査あり)
GET  /api/auth/session          200 { session: MemberSessionView, token } | 401
GET  /api/members/content      200 (fixture コンテンツ・明示マーク付き) | 401
```

transport 決定 (ADR-0004 Amendment): サイト origin と BFF origin は本番で
クロスサイトのため、サードパーティ cookie を前提にしない。session endpoint
が返す短期 opaque API token (`mapi_…`) をサイト側が `Authorization: Bearer`
で使う。cookie (`HttpOnly; Secure; SameSite=Lax`) は BFF first-party の
遷移とベストエフォートのフォールバック用。

### サーバー側 env 契約 (member)

| 変数                                                                                                                               | 必須                                                                    | 意味                                                                                        |
| ---------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `MEMBER_SITE_ORIGIN`                                                                                                               | 本番では必須 (未設定なら起動しない)                                     | サイト origin (CORS/CSRF allowlist・callback リダイレクト先)。https のみ (loopback http 可) |
| `DISCORD_CLIENT_ID` / `DISCORD_CLIENT_SECRET` / `DISCORD_GUILD_ID`                                                                 | 3 つ揃った時のみ OAuth 有効 (未設定なら該当 endpoint は 503 で安全無効) | Discord OAuth app。secret は Workers secrets のみ                                           |
| `MEMBER_REQUIRED_ROLE_ID`                                                                                                          | 任意                                                                    | 未設定ならギルド所属のみで可                                                                |
| `MEMBER_REDIRECT_URI` / `MEMBER_BFF_ORIGIN`                                                                                        | 任意                                                                    | 登録済み redirect URI (明示 or BFF origin から `/api/auth/callback/discord` を導出)         |
| `MEMBER_SESSION_TTL_SECONDS` / `MEMBER_API_TOKEN_TTL_SECONDS` / `MEMBER_LOGIN_CODE_TTL_SECONDS` / `MEMBER_OAUTH_STATE_TTL_SECONDS` | 任意                                                                    | TTL。既定 86400 / 600 / 60 / 600                                                            |
| `MEMBER_COOKIE_SECURE`                                                                                                             | 任意 (loopback 開発のみ false)                                          | `Secure` 属性。既定 true                                                                    |

`bun run dev:member` は FAKE provider (非公開・fixture、Discord 通信なし) +
in-memory store で動く。`DISCORD_CLIENT_ID` が設定されていても dev では
FAKE provider を使う (実 provider は `createMemberAppFromEnv` でのみ構築)。

## Q&A endpoint (issue #57 / ADR-0005)

サイトの `src/lib/qa/remote-llm-adapter.ts` が期待する契約を提供する:

```
POST /qa { "query": string }
  -> 200 { status, summary, sources: [{ url, title, snippet, heading? }] }
```

- retrieval / tokenize / snippet / index 検証は `src/lib/qa/` の
  pure TS モジュールを import して再利用する (二重実装しない)
- citation 検証: provider が挙げた URL のうち、公開インデックスに存在する
  site-internal path のみを出典とする。title / snippet は必ずインデックス
  側から再構築する (LLM の出力をそのまま信じない)
- rate limit: 10 req / 10 min / client。in-memory (Workers の per-isolate
  メモリ) のためベストエフォート。durable な limiter (Durable Objects /
  KV) の採用は operator decision (ADR-0005 参照)
- リクエスト / レスポンスは一切ログに書かない (クエリテキストも含む)

### サーバー側 env 契約

| 変数                 | 必須             | 意味                                                                       |
| -------------------- | ---------------- | -------------------------------------------------------------------------- |
| `QA_ALLOWED_ORIGINS` | 本番では必須     | CORS 許可 origin (カンマ区切り)。未設定なら cross-origin は全部 403        |
| `ANTHROPIC_API_KEY`  | LLM 有効化時のみ | Workers secret。未設定なら extractive provider で動作 (LLM コードパスなし) |
| `QA_LLM_MODEL`       | 任意             | 既定 `claude-sonnet-4-5` の上書き                                          |
| `QA_PORT`            | 任意 (dev のみ)  | dev サーバーのポート (既定 8788)                                           |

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
