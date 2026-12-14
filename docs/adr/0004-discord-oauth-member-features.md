---
title: "Discord OAuth メンバー限定機能の外部サービス境界 (Cloudflare Workers BFF)"
adr_id: "0004"
status: "Deferred (v0.6.0 は静的サイト scope — issue #172)"
date: "2026-12-13"
deciders: ["samuido"]
---

> **Scope decision (issue #172, 2026-12-13)**: v0.6.0 は GitHub Pages 単体の
> 静的サイトとして完成させる。本 ADR の OAuth / Workers BFF は外部ランタイムを
> 公開条件にしないため、v0.6.0 の scope 外 (Deferred) とする。
> 実装 (Hono BFF・site-side client・テスト一式) は Git 履歴
> (commit `5d470b9`, branch `release-0-6-0`) から取得可能。
> 静的サイトの完成条件には含まれない。

---

# Context

Issue #33 は Discord OAuth でサインインしたメンバー限定の情報・ダウンロード導線を
要求する。本サイトは `output: "export"` の静的サイト (GitHub Pages) であり、
認証・セッション処理を Pages 側で実行できない。

Discord OAuth 2.0 フローには次の要素が含まれ、それぞれ秘密情報・個人データを扱う:

- Client ID / Client Secret (OAuth app 登録が前提 — 組織オーナーの承認事項)
- access token / refresh token (個人の Discord アカウントに紐づく秘密情報)
- guild member 情報 (ロール・所属。個人が紐づくデータであり、公開範囲の承認が必要)

# Decision

メンバー限定機能は「静的サイト + 最小の外部サービス境界 (BFF)」で実現する。
境界は ADR として確定し、実装は承認後に限る。

## 境界 (target architecture)

```text
browser (静的 export)
  └─ fetch /api/* → Cloudflare Workers (BFF, 本サイト以外のオリジン)
       ├─ OAuth 2.0 authorization code flow (Discord)
       │   redirect_uri = https://<BFF origin>/api/auth/callback/discord
       ├─ session: HttpOnly + Secure + SameSite=Lax cookie (短期 access token
       │   は Workers KV に保持し、cookie には opaque session ID のみ)
       └─ 判定: セッションユーザーの guild member ロールを
          GET /users/@me/guilds/{guild_id}/member で検査 (bot token 使用,
          members スコープ保有 bot に限る)
```

- Client Secret / bot token は BFF (Workers) の secrets にのみ置く。リポジトリ、
  `NEXT_PUBLIC_*`、静的 export 成果物のいずれにも含めない
- 静的 export 側は認証状態を一切保持しない。メンバー限定ページは
  「BFF が session 検査に成功した場合のみ HTML/JSON を返す」形で、
  静的 export には限定情報を焼き込まない
- 限定ダウンロードリンクも静的ファイル直リンクではなく、BFF 経由の
  認可付きリダイレクト (期限付き署名付き URL) とする

## 承認が必要な操作 (無断実行しない)

| 操作                                                        | 承認者  |
| ----------------------------------------------------------- | ------- |
| Discord OAuth app の登録 (Client ID / Secret 発行)          | samuido |
| guild member ロール照合用 bot token の発行・保管            | samuido |
| Cloudflare Workers アカウント / KV / カスタムドメインの利用 | samuido |
| 個人データ (Discord アカウント紐づけ) の処理・保持方針      | samuido |

## 実装可能範囲 (承認後)

1. Workers プロジェクトの新設 (OAuth callback + session 発行 + role check)
2. 静的サイト側は BFF origin を `.env` 契約 (`NEXT_PUBLIC_MEMBER_API_BASE`) で
   受け取り、未設定時はメンバー導線を表示しない (今回実装済みの方針と同一)
3. ローカル検証は Discord の開発用 OAuth app + `http://localhost:3000` で行う

# Alternatives Considered

## Next.js Server Actions / Route Handlers で認証を持たせる

静的 export (`output: "export"`) と矛盾する。runtime サーバーを別途運用する
なら BFF と同コストであり、Pages 配信の単純さを損なうため不採用。

## GitHub Pages のみで完結させる (client-side 判定)

secret をフロントに置けないため、ロール判定を偽装可能にする。限定情報の
「限定」が成立しないので不採用。

## Supabase / Auth0 等の認証 SaaS

境界は増えるが解決する課題は OAuth 1 つ。現時点の要件 (guild ロール照合)
では Discord API 直参照の BFF が最小構成。メンバー数が増え session 管理が
複雑化した時点で再評価する。

# Consequences

Positive:

- 静的 export の配信形態を維持したままメンバー限定機能が可能
- 秘密情報がリポジトリ・静的成果物に漏れない

Negative:

- Cloudflare Workers (または同等の edge runtime) の運用が新たに必要
- OAuth app 登録・secret 保管は組織オーナーの実作業が前提で、エージェントは
  実行できない (ADR 確定後も承認 boundary は残る)

# Follow-ups

- samuido による OAuth app 登録・Workers 利用の承認
- 承認後: Workers 実装、`NEXT_PUBLIC_MEMBER_API_BASE` 契約の `.env.example` 追加、
  e2e (認証導線の表示/非表示) の追加

---

# Amendment (2026-12-13): transport 決定と実装 (issue #33)

OAuth flow / session / 認可境界の本体実装が完了した
(`server/src/member/`、統合テスト `server/test/member-*.test.ts`、
ローカル dev server `bun run dev:member`)。静的サイト側の契約コード
(`src/lib/member-auth/`)・`MemberArea` (`src/components/member/`) もこの
transport 決定に合わせて更新し、ユニットテストを維持・拡張した。
ローカルでの全フロー (login → callback → session → content → logout) を
FAKE provider で検証済み。以下は当初記述からの決定・変更を記録する。

## Cookie / transport 決定: 「BFF cookie + 短期トークン」(CHIPS 不採用)

本番ではサイト origin (`ido-bata.github.io`) と BFF origin は **クロスサイト**
になる。当初 ADR 記載の「HttpOnly + Secure + SameSite=Lax cookie」だけでは、
静的サイトからの API 呼び出し (`fetch credentials: include`) がサード
パーティ cookie 送信に依存してしまう。ブラウザ制約:

- **Safari (ITP)**: サードパーティ cookie は原則ブロック。
  `Partitioned` (CHIPS) 属性は**未実装**であり、CHIPS では解決できない。
- **Chrome**: 3PCD (サードパーティ cookie 段階廃止) が進行中。CHIPS は
  利用可能だが、Safari をまともに動かせない以上、cookie を
  load-bearing にはできない。

そこで **(a) を採用**:

1. BFF は引き続き自 origin に `HttpOnly; Secure; SameSite=Lax; Path=/`
   (host-only, `Domain` 属性なし) の opaque session ID cookie を持つ。
   これは **BFF first-party の遷移** (login → provider → callback →
   return_to リダイレクト) と、当面サードパーティ cookie を送れる
   ブラウザでの best-effort フォールバック用であり、静的サイトは
   これに**依存しない**。
2. `GET /api/auth/session` の 200 レスポンスは
   `{ session: MemberSessionView, token }` を返す。`token` は
   **短期 (既定 10 分)・不透明・サーバ側で失効可能**な API token
   (`mapi_<hex>`) で、サーバ側セッションに紐づく。静的サイトは以降の
   API 呼び出しを `Authorization: Bearer …` で行う
   (`src/lib/member-auth/api-token.ts` / `api-client.ts`)。token は
   sessionStorage の専用キーに置かれ、セッション view
   (`MemberSessionView`) には**絶対に混入しない** (型とテストで強制)。
3. 初回ハンドオフは OAuth callback の成功リダイレクトに 1 回限りの
   login code (`mboot_<hex>`、既定 60 秒・single-use) を
   `?login_code=` として付与し、ページが session endpoint で token に
   交換する。サードパーティ cookie が使えるか否かに関係なく
   ログインが成立する。

**否決した代替**:

- **(b) CHIPS (`Partitioned`)**: Safari 非対応・Firefox は ETP 設定依存で、
  「静的サイトが BFF セッションに到達できる」保証を cookie に置けない。
  また静的 export 側を `credentials: include` の挙動差に振り回さない
  という境界設計 (同一コードで全ブラウザ動作) にも合わない。
- **cookie のみ維持**: Safari でログイン後の session 確認が壊れる。

安全属性の変化: JS 参照可能な credential がページに存在するようになるが、
それは短期・不透明・セッション失効で連動無効化される API token に限られ、
Discord access/refresh token や生 member payload は依然として
BFF の外に出ない (本 ADR 元の boundary は維持)。

## CSRF / CORS / リダイレクト (実装契約)

- **CSRF**: OAuth state は BFF が生成・保存し single-use + TTL (既定 10 分)。
  `POST /api/auth/logout` は `Origin` ヘッダをサイト origin
  (`MEMBER_SITE_ORIGIN`) と BFF 自身 origin の allowlist で検査し、
  不一致は 403。Origin なしのリクエストは bearer token でのみ許可。
- **CORS**: サイト origin (+ BFF 自身 origin) の厳密 allowlist。
  `Access-Control-Allow-Origin` は常に一致した origin を echo し、
  `*` とは組み合わせない。非 allowlist origin には CORS ヘッダを
  一切付けない。preflight は `Authorization, Content-Type` のみ許可。
- **リダイレクト**: `return_to` はサイト側 (`sanitizeReturnTo`) と
  BFF 側の両方で site-relative のみに正味化 (同一ロジックを共有)。
- **キャッシュ**: `/api/*` は全レスポンスに `Cache-Control: no-store`。

## 環境変数契約 (BFF runtime; secret は Workers secrets のみ)

| 変数                             | 意味                                                                   | 既定                                               |
| -------------------------------- | ---------------------------------------------------------------------- | -------------------------------------------------- |
| `MEMBER_SITE_ORIGIN`             | サイト origin (CORS/CSRF allowlist, callback リダイレクト先)。**必須** | なし (未設定なら BFF は起動しない)                 |
| `DISCORD_CLIENT_ID`              | OAuth app client id                                                    | なし (未設定なら OAuth endpoint は 503 で安全無効) |
| `DISCORD_CLIENT_SECRET`          | OAuth app client secret (**secret**)                                   | なし                                               |
| `DISCORD_GUILD_ID`               | メンバー判定対象ギルド                                                 | なし                                               |
| `MEMBER_REQUIRED_ROLE_ID`        | 必須ロール (未設定ならギルド所属のみで可)                              | なし                                               |
| `MEMBER_REDIRECT_URI`            | 登録済み redirect URI (省略時は `MEMBER_BFF_ORIGIN` から導出)          | なし                                               |
| `MEMBER_BFF_ORIGIN`              | BFF 自身 origin (redirect URI 導出・自origin CSRF 許可)                | なし                                               |
| `MEMBER_SESSION_TTL_SECONDS`     | サーバセッション TTL                                                   | 86400                                              |
| `MEMBER_API_TOKEN_TTL_SECONDS`   | API token TTL                                                          | 600                                                |
| `MEMBER_LOGIN_CODE_TTL_SECONDS`  | login code TTL                                                         | 60                                                 |
| `MEMBER_OAUTH_STATE_TTL_SECONDS` | OAuth state TTL                                                        | 600                                                |
| `MEMBER_COOKIE_SECURE`           | `Secure` 属性 (loopback 開発以外は必ず true)                           | true                                               |
| `MEMBER_COOKIE_NAME`             | session cookie 名                                                      | `ido-bata.member-session`                          |

サイト側は従来どおり `NEXT_PUBLIC_MEMBER_API_BASE` のみ (`.env.example` 参照)。
secret をコード・設定ファイル・ログ・静的成果物に置くことはない。

## 実装上の決定: ギルド member/ロール照合

当初記載の「bot token による `GET /guilds/.../members/...`」の代わりに、
**ユーザー access token + `guilds.members.read` スコープ**で
`GET /users/@me/guilds/{guild_id}/member` を呼ぶ方式を採用
(`server/src/member/discord-provider.ts`)。bot の登録・招待が不要になり、
secret が 1 つ減る。404 は「非メンバー」として確定的に拒否する。

## 残っている operator 作業 (承認 boundary)

| 手順                                          | 内容                                                                                                                                                                                                                                     |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Discord OAuth app 登録 (samuido 承認)      | redirect URI: `https://<BFF origin>/api/auth/callback/discord`、scopes: `identify guilds.members.read`                                                                                                                                   |
| 2. Cloudflare Workers / KV 利用承認 (samuido) | BFF origin 確定。**本番永続化には KV 実装が残存**: 現行の `MemberSessionStore` / `OAuthStateStore` / token registry は in-memory (テスト・ローカル検証用)。Workers KV に 同一 port の実装を差し替える必要がある (issue #33 の follow-up) |
| 3. secrets 設定                               | `wrangler secret put DISCORD_CLIENT_SECRET` (runtime env のみ。リポジトリに置かない)                                                                                                                                                     |
| 4. env 設定 + deploy                          | 上記 env 契約を Workers に設定し deploy                                                                                                                                                                                                  |
| 5. サイト側有効化                             | `NEXT_PUBLIC_MEMBER_API_BASE=https://<BFF origin>` を設定して**再ビルド/再デプロイ** (未設定時は member 導線は完全に inert)                                                                                                              |
| 6. e2e 追加                                   | 認証導線の表示/非表示の Playwright ケースは未実装 (follow-up)                                                                                                                                                                            |
