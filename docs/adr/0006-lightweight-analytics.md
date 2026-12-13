---
title: "軽量アナリティクスの契約 (cookieless, 導入は privacy 更新後)"
adr_id: "0006"
status: "Proposed"
date: "2026-12-13"
deciders: ["samuido"]
---

# Context

Issue #55 は GA を使わないプライバシー重視の PV 計測 (Plausible / Umami) を
要求する。`docs/privacy.md` §5 は「アクセス解析を追加する前に privacy
ポリシーを更新し、取得データ・目的・第三者提供を事前に明示する。事前告知
なく後付けで有効化しない」と定めており、script tag 追加はこの契約の
下でしか行えない。

# Decision

cookieless の軽量アナリティクスを採用候補とし、**今回のリリースでは script
tag を一切追加しない**。代わりに `.env.example` の設定契約と有効化手順
(privacy 更新 → 承認 → script 追加) を ADR として確定する。

## SaaS 比較 (要約)

| 観点              | Plausible                   | Umami                                   |
| ----------------- | --------------------------- | --------------------------------------- |
| 形態              | SaaS (有料, self-host も可) | OSS (cloud 有料 / self-host 可)         |
| cookie            | 不使用 (cookieless)         | 不使用 (cookieless)                     |
| script            | 1 script tag (data-domain)  | 1 script tag (data-website-id)          |
| 運営負担          | 最小 (SaaS 任せ)            | self-host 時は運用あり                  |
| コスト目安        | 有料 subscription           | cloud 有料 / self-host はサーバーコスト |
| GitHub Pages 適合 | 良 (script 1 本)            | 良 (script 1 本)                        |

Plausible (SaaS) を第一候補とする: 運営負担が最小で、cookieless / GDPR 対応を
SaaS 側が担う。self-host Umami はサーバー運用 (更新・監視) が残るため、
運営リソースが限られる現状では第二候補。最終選定は有効化時の承認 boundary
で行う (比較はこの ADR に記録済み)。

## 設定契約 (`.env.example`)

有効化時に使用する環境変数を `.env.example` に契約として追記済み:

- `NEXT_PUBLIC_ANALYTICS_DOMAIN`: 計測対象ドメイン (例: `ido-bata.github.io`)
- `NEXT_PUBLIC_ANALYTICS_SCRIPT_URL`: script 配信 URL (Plausible: `https://plausible.io/js/script.js`、Umami: cloud / self-host URL)

未設定の場合は script を一切読み込まない (build が落ちない、空の script tag を
出さない)。

### Update (2026-12-13): 契約の精緻化と inert 実装 (issue #55)

script tag を追加しないまま「この契約を満たす実装」を先行実装した。
**未設定時に一切何も出力しない (inert) ため、privacy.md §5 の承認 boundary
(事前掲載 → 承認 → 有効化) は実装によっては変化せず、有効化操作のみに
留まる**。

契約を次のように精緻化した (旧 2 変数は実装に到達しないまま廃止):

- `NEXT_PUBLIC_ANALYTICS_ENDPOINT`: Events API エンドポイントの完全 URL
  (Plausible Cloud: `https://plausible.io/api/event` / self-host Plausible CE:
  `https://<host>/api/event`)
- `NEXT_PUBLIC_ANALYTICS_SITE_ID`: 解析サービス側に登録したサイト識別子
  (例: `ido-bata.github.io`)

実装は `src/components/analytics/Analytics.tsx` (client component)。両変数が
build 時に設定された場合のみ、Plausible 互換の **Events API**
(`POST /api/event`, body: `{name, domain, url, referrer, screen_width}`) を
`fetch` で直接呼び、ルート遷移ごとに pageview を送信する。

script tag ではなく Events API 直接呼び出しにした理由:

1. **第三者 JS を訪問者ブラウザで実行させない**。通信は pageview POST のみで、
   由来の storage 書き込み・fingerprinting 表面が原理的に
   存在しない (privacy.md の方針と整合)
2. 挙動が完全に自前で unit test 可能 (`Analytics.test.tsx` が「未設定時は
   何も送らない」「設定時はルート遷移ごとに payload を送る」を保証)
3. Plausible Cloud と self-host Plausible CE の双方に同一 payload で対応
   でき、ADR-0006 が Umami self-host に求めていた「endpoint 変更のみで
   self-host 移行」を実現する

保証される性質 (unit test で pin 済み):

- 未設定 / 不正な URL → render も request も script tag も何もなし
- `next dev` では常に送信しない (production bundle のみ追跡コードが残る)
- cookie / Web Storage / 個人データ不使用。payload は page URL, site id,
  referrer (セッション内の直前 page URL, メモリ上のみ), 画面幅のみ
- 送信失敗は握りつぶし (analytics がページを壊さない)
- 同一 pathname の再 render では重複送信しない

## 有効化手順 (承認 boundary)

1. privacy.md の更新 (取得データ・目的・第三者提供・発効日を事前掲載)
2. SaaS 選定・アカウント作成・ドメイン登録の承認 (samuido)
3. 上記 2 変数 (ENDPOINT / SITE_ID) を build 環境に設定して build。
   **承認前に実行しない** (実装済みの inert component が変数設定時にのみ
   有効化される)
4. e2e: `Analytics.test.tsx` が「変数設定時のみ」送信することを保証
   (unit)。本番 build での送信確認は有効化後に dashboard 側で行う

## 明示的にやらないこと

- Google Analytics (cookie / 広告連携を伴うため不採用)
- ベンダー script tag の読み込み (Events API 直接呼び出しで不要。privacy
  事前掲載と承認が先、という制約自体は不変)

# Alternatives Considered

## Umami self-host

コストを最小化できるが、サーバー運用 (更新・バックアップ・監視) が
運営負担として残る。self-host 環境が既にある場合のみ再評価する。

## Google Analytics 4

privacy.md の方針 (プライバシー重視・cookie なし運用) と矛盾。不採用。

## 自作 analytics (server log 集計)

GitHub Pages では log にアクセスできず、外部 runtime が必要。要件の
「軽量」に対して過剰。不採用。

# Consequences

Positive:

- privacy 事前掲載契約と整合し、有効化までの進め方が明確になった
- `.env.example` に契約が残るため、承認後の実装が局所的に済む
- (2026-12-13) inert 実装により、未設定ビルドではコード上も原理的に
  何も送信されないことが unit test で保証された

Negative:

- 承認前に環境変数を設定しない限り PV は計測されない (承認 boundary
  として意図的)

# Follow-ups

- privacy.md の analytics 記載 (2026-12-13 追記済み) の samuido 承認
- 承認後: ENDPOINT / SITE_ID を本番 build 環境に設定し、dashboard 側で
  pageview 到着を確認する
