# お問い合わせフォーム 送信契約

`/contact` ページのフォーム送信機能（issue #43）のデプロイ契約。静的書き出し（`output: "export"`）のためサイト側にサーバ実行環境はなく、送信はビルド時に設定された外部フォームサービスへの POST で実現する。

## 動作モード

ページはビルド時に 2 つのモードのどちらかになる。コード変更は不要で、モードの切替は環境変数だけである。

| モード        | 条件                                                       | 表示                                              | ネットワーク送信 |
| ------------- | ---------------------------------------------------------- | ------------------------------------------------- | ---------------- |
| ENDPOINT 有効 | `NEXT_PUBLIC_CONTACT_FORM_ENDPOINT` に有効な URL が設定済み | フォーム（`ContactForm`）                         | あり（設定先のみ） |
| 未設定（既定） | 環境変数なし、または無効な値                                | Discord / GitHub Issues への案内（`ContactFormFallback`） | なし             |

既定は未設定モードであり、フォームは一切の外部通信を行わない。第三者サービスのアカウント登録・契約が承認されるまで、本番環境ではこの状態を維持すること。

## 環境変数

| 変数名                              | 設定先     | 値                                                                 |
| ----------------------------------- | ---------- | ------------------------------------------------------------------ |
| `NEXT_PUBLIC_CONTACT_FORM_ENDPOINT` | ビルド環境 | フォーム送信先の完全 URL。**`https://` のみ本番利用可**              |

- `NEXT_PUBLIC_*` はビルド時に JS バンドルへインラインされる。値を変えたら再デプロイが必要（`NEXT_PUBLIC_DISCORD_INVITE` と同じ契約）。
- `http://` は `localhost` / `127.0.0.1` のみ許容される（ローカル検証用）。それ以外の plain HTTP は未設定として扱われる。
- URL はブラウザから直接 POST されるため、機密情報（シークレットキー等）を含めてはいけない。

## 有効化手順（運営側）

1. Formspree 等のフォームサービスのアカウントを取得し、フォームエンドポイント URL（`https://...`）を発行する。サービス選定は `docs/privacy.md` の方針（外部送信の明示）と矛盾しないこと。
2. ビルド環境（GitHub Actions の Secrets / 環境変数、またはローカルの `.env`）に `NEXT_PUBLIC_CONTACT_FORM_ENDPOINT` を設定する。`.env` はコミットしない。
3. `bun run build` で再ビルドし、`out/contact/index.html` にフォームが生成されていること、送信が実際にサービス側へ届くことを確認する。
4. フォームサービス側で `name` / `email` / `message`（+ honeypot の `website`）の各フィールド名を受け付けるように設定する。

### ローカル検証

```bash
# .env に次を追加（コミットしないこと）
# NEXT_PUBLIC_CONTACT_FORM_ENDPOINT="http://localhost:8787/submit"

# 任意のスタブサーバで受信確認する例
bun -e 'Bun.serve({ port: 8787, fetch: (req) => { console.log(new URL(req.url), await req.formData()); return new Response("{\"ok\":true}", { headers: { "content-type": "application/json" } }); } })'
bun run dev
```

## スパム対策（クライアントサイド、バックエンドなし）

- **ハニーポット**: 非表示・フォーカス不可・スクリーンリーダー無視の `website` フィールド。入力されていたら送信せず、画面上は成功として振る舞う（bot に拒否を学習させない）。
  ハニーポットはフォームサービスへも転送するため、Formspree 互換サービス側でもフィルタ可能。
- **最低滞在時間チェック**: フォーム表示から `CONTACT_FORM.minSecondsBeforeSubmit`（既定 3 秒）未満で送信された場合も同様に破棄する。
- クライアントサイドの対策は完全ではない。サービス側のスパムフィルタ・レート制限も有効化すること。

## 入力の扱い

- 入力値は `src/app/(site)/contact/validate.ts` で検証される（必須・メール形式・文字数上限: お名前 100 / メール 254 / 本文 5000）。
- 入力値は React のテキストノードとしてのみ描画され、HTML として解釈される箇所はない。
- 送信内容・入力値は成功 / 失敗のアナウンス（`aria-live`）に含めない。

## 関連

- 実装: `src/app/(site)/contact/ContactForm.tsx` / `ContactFormFallback.tsx` / `validate.ts`
- 設定値（文言・上限・ハニーポット名）: `src/content/contact.ts`
- 環境変数パース: `src/lib/env.ts`（`parseContactFormEndpoint`）
- プライバシー方針: `docs/privacy.md`
