---
title: "Discord OAuth メンバー限定機能の外部サービス境界 (Cloudflare Workers BFF)"
adr_id: "0004"
status: "Proposed"
date: "2026-12-13"
deciders: ["samuido"]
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
