# CI workflow ガイド

`.github/workflows/` 配下の workflow のうち、測定・通知・運用系の
振る舞いとその運用手順をまとめる (issues #29 / #52 / #54 / #157)。

品質ゲート本体 (`quality` / `e2e` job) の仕様は
[`docs/development.md`](./development.md) の「CI 連携」を参照。

## 測定系 job (#52 / #29)

### Bundle analysis (#52)

- workflow: `ci.yml` の `bundle-analysis` job
- 実行内容: `bun run analyze` (`ANALYZE=true next build --webpack`) を
  実行し、`@next/bundle-analyzer` が出力するレポート
  (`.next/analyze/*.html`) を artifact 名 `bundle-analysis-report`
  として upload する。artifact 保持期間はデフォルト (90 日)。
- job は 1 つのみで、サイズ / score の閾値判定は行わない
  (閾値の根拠がないため。判定を入れる場合は根拠となる数値を
  測定結果から積んだ上で別 issue で行う)。
- 確認手順: Actions の当該 run → Artifacts → `bundle-analysis-report`
  を download し、`client.html` を browser で開く。

### Lighthouse 計測 (#29)

- workflow: `ci.yml` の `lighthouse` job
- 実行内容:

  1. `bun run build` で静的書き出しを作る (`out/`。postbuild の
     ensure-404 / pagefind index 生成込み。ここでは gate ではなく
     計測対象の生成が目的)。
  2. `python3 -m http.server 4173 --directory out` で localhost に serve。
  3. `npx lighthouse@12` で `http://localhost:4173/` を 1 回計測し、
     HTML / JSON レポートを artifact `lighthouse-results` に保存する。

- 選定理由:

  - 当初は `treosh/lighthouse-ci-action@v13` を使ったが、内部の
    chrome-launcher に sandbox 無効化フラグを渡せず、GitHub-hosted
    runner (unprivileged user namespace 無効) で Chrome が起動しない
    ため、lighthouse CLI の直接実行に置き換えた
    (実行 run 49101070971 / 49101546584 で確認)。
  - `browser-actions/setup-chrome@v2` で Chrome stable を明示導入し、
    `CHROME_PATH` 経由で chrome-launcher に渡す。runner の
    preinstalled Chrome に依存しない。
  - Lighthouse の version は workflow 内で `lighthouse@12` と pin し、
    計測の再現性を保つ。

- score 閾値 / pass-fail 判定は設けない (`assertion` 設定なし)。
  計測と証跡 (HTML / JSON レポート artifact) のみが目的。
- 計測対象 URL を増やす場合は `lighthouse` job の `urls` に
  localhost URL を追記する (対象 URL が増えるほど job 時間が伸びる)。
- 確認手順: Actions の当該 run → Artifacts → `lighthouse-results`
  を download し、レポート HTML を browser で開く。

## Release 通知系 (#54)

### 通知経路の全体像

| 経路                                             | workflow                                      |
| ------------------------------------------------ | --------------------------------------------- |
| release PR merge 後の自動 publish (GITHUB_TOKEN) | `publish-release.yml` 内の通知 step           |
| 人手で GitHub Release を作成した場合             | `discord-announce.yml` (`release: published`) |
| 過去 Release の再告知                            | `discord-announce.yml` (`workflow_dispatch`)  |

- 背景: built-in `GITHUB_TOKEN` で作成した GitHub Release は、GitHub が
  recursive workflow trigger としてブロックするため
  `on: release: published` の workflow は起動しない。
  このため `publish-release.yml` が Release 作成の直後に
  Discord Webhook への通知を自前で行う
  (step: `Announce release to Discord`)。
- Webhook 送信 logic は `scripts/notify-discord-release.ts` に集約され、
  両 workflow から共通利用される。
- secret 契約 (両 workflow 共通):
  - Webhook URL は `secrets.DISCORD_WEBHOOK_URL` のみから読む
  - 未設定の場合は workflow を失敗させず notice を出して skip する
  - 実 URL はリポジトリのどこにも commit しない
- `publish-release.yml` は Release が既に存在する場合は publish を
  skip し (`published=false`)、再通知も行わない。

## Discord 統計の運用 (#157)

- workflow: `discord-stats-pr.yml` (`workflow_dispatch` のみ)。
  active な `release-*` train を解決し、公開 invite API から統計を取得、
  変更があれば `stats-refresh-*` branch → train への PR を作成する。
- 安全性 (spec §6.2 automation boundary):
  - active train なし / freeze 中 (`release-freeze` label 付き release PR
    あり) / 値不変 / fetch 失敗 のいずれでも no-op で終了する
  - secret は使わない (`secrets.STATS_BOT_TOKEN` があれば PR 作成にのみ利用)
  - `GITHUB_TOKEN` で作った PR では CI が自動起動しないため、
    required checks は手動実行が必要 (PR 上で workflow_dispatch または
    empty commit)

### dry-run の実行手順

外部書き込みなしで end-to-end の可動性を確認できる
no-op-safe な dry-run が用意されている。

1. GitHub → Actions → `discord-stats-pr` → Run workflow
2. `dry_run` にチェックを入れて実行
   (`gh` の場合: `gh workflow run discord-stats-pr.yml -f dry_run=true`)
3. 実行ログで以下を確認する:
   - active train の解決結果 (`Resolve active train and freeze state`)
   - 統計取得の結果 (`Fetch public invite counts`)
   - `Report dry-run result` step の notice
     (値が変わっていれば「本来的に作られるはずの PR」の宛先 train と
     取得値が表示される。変わっていなければその旨が表示される)
4. dry-run では commit / push / PR 作成は一切行われない
   (外部システムへの書き込みゼロ。GitHub への読み取りと
   公開 invite API への取得リクエストのみ)。

dry-run で問題がないことを確認した後、実際の更新は `dry_run` チェックなし
(デフォルト false) で実行し、作成された PR を review する。

## 関連ドキュメント

- [`docs/release.md`](./release.md) — release 運用 / freeze
- [`docs/security.md`](./security.md) — secret の扱い
