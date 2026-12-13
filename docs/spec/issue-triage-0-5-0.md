# Issue / PR triage — v0.5.0 全面更新 (基準 main @ 865d8c8)

- Status: 確定 (2026-12-13)
- 親 Issue: [#128](https://github.com/ido-bata/ido-bata.github.io/issues/128)
- 本書の役割: #128 scope 7 (既存 open Issue / PR の current source と merge history への照合) と #63 (一括クローズ / ラベル整理) の**判断の正本**。GitHub 上の close コメントに加え、証跡をリポジトリ内で回収可能にする。

## 1. 判断の方法

各 Issue を「main @ 865d8c8 の実ソース + merge history」と照合し、次のいずれかに分類する。全件実装は目的としない (#128 scope 7)。

- **implemented** — 受入条件が現行ソースで満たされている (証跡つきで close)
- **stale/duplicate** — 前提が陳腐化、または実現済み (close)
- **this-cycle** — v0.5.0 train で実施 (実装後に close)
- **later / backlog** — wishlist として open 維持 (実装義務なし)

## 2. implemented → close (証跡)

| 番号 | タイトル (短縮)                                  | 証跡 (候補時点のソース)                                                                                                           |
| ---- | ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| #101 | Discord 実情報で channels/rules 正規化           | `src/content/channels.ts` に #101 由来スナップショット表記、`.env.example` に実招待 URL。2026-12-13 に widget 実測で再検証 (#144) |
| #103 | utility-first Home + /welcome 新設 + /about 純化 | `src/app/welcome/page.tsx`、`src/content/nav.ts`。CHANGELOG [0.4.0] 記録済み                                                      |
| #106 | v0.4.0 前 ocr review 41 件                       | CHANGELOG [0.4.0] に全 cluster 記録、v0.4.0 リリース済み                                                                          |
| #114 | policy-evaluation regex false positive 修正      | `evals/policy-evaluation/grade.sh` の修正後 regex + fixtures が main 到達済み (#98 系 3bb13ab)                                    |
| #117 | v0.4.0 GitHub Release / tag 公開                 | tag v0.4.0 = b6c5add、GitHub Release 2026-09-18 公開済み (Latest) — 状態確認のみで新規 publish なし                               |
| #92  | Identity + 説明文正本化                          | `public/ido-bata-icon.jpg` を Header 表示、`.env.example` に実招待 URL、community.ts 反映済み                                     |
| #84  | rules↔channels データ整合性                      | rules.ts のチャネル名が channels.ts と一致 (#101 正規化)                                                                          |
| #87  | CTA コピー/視覚仕様統一                          | `src/components/DiscordJoinButton.tsx` 統一 primitive + `nav.ts` 集約                                                             |
| #90  | Ark UI 導入                                      | `@ark-ui/react` + `src/components/ui/` + ADR-0002 採用済み                                                                        |
| #99  | agent 環境 init 再整備                           | AGENTS.md / ADR-0003 / PR テンプレ / CODEOWNERS / release-source-check / ci.yml 実装済み                                          |
| #64  | Discord 招待 URL ローテーション対応              | `src/lib/env.ts` 環境変数化 + 出典台帳に運用手順記録 (2026-12-13 close)                                                           |
| #59  | 404 ページ自動生成                               | `scripts/ensure-404.ts` (#127 で改名) + postbuild                                                                                 |
| #45  | pre-commit/lefthook                              | guard hook 導入済み (#126 本文が言及)                                                                                             |
| #49  | ADR-0002 デザインシステム選定                    | `docs/adr/0002-headless-ui-ark.md` 存在                                                                                           |
| #32  | イベント・勉強会ログ                             | `src/app/activities/` + `src/content/activities.ts`                                                                               |
| #12  | Projects ショーケース                            | `src/app/projects/` + `src/content/projects.ts`                                                                                   |
| #11  | About ページ追加                                 | `src/app/about/page.tsx` (#103 で純化済み)                                                                                        |
| #10  | Agent Skills 評価導入                            | `skills-lock.json` + `.agents/skills/` 存在                                                                                       |
| #89  | layout-system を project-level 導入              | `.agents/skills/layout-system/` + skills-lock (aude-skills v0.17.1) — 2026-12-13 close                                            |
| #82  | v0.3.0 前 polish (critical)                      | `lang="ja"` / about 自己リンク・タイポ解消 / not-found hover 修正を現行ソースで確認 (2026-12-13 close)                            |

## 3. stale/duplicate → close

| 番号    | 判断根拠                                                                                                       |
| ------- | -------------------------------------------------------------------------------------------------------------- |
| #123    | #128 scope 6 が baseline を aude-skills + 現行 guard に更新済み。旧 project-init 0.3.0 移行は陳腐化            |
| PR #124 | 同上 (#123 と一起息)。aude-skills v0.17.1 適用 (PR #137) と guard 整合 (PR #127) で代替済み — 2026-12-13 close |
| #31     | /projects (#12) で実現済み                                                                                     |
| #46     | 独自 release-driven 運用 (ADR-0003, publish-release.yml) 採用済みのため不要                                    |
| #63     | 本 triage の実行本体。実施完了 (2026-12-13 close)                                                              |

## 4. this-cycle → 実装して close

| 番号 | 実装                                               | PR                                                    |
| ---- | -------------------------------------------------- | ----------------------------------------------------- |
| #130 | route inventory + 出典台帳 spec                    | #136                                                  |
| #131 | ty-plus 掲載 / LayerNote status 実態化 / news 更新 | #135                                                  |
| #132 | eval harness POSIX awk fix                         | #134                                                  |
| #133 | aude-skills v0.17.1 + README 実態修正              | #137                                                  |
| #126 | guard 全規約適合 (CHANGELOG→docs/ 等)              | #127 (release-0-5-0 へ retarget・reconcile 済み)      |
| #88  | dev-tools bump (PR #122) による lint 破壊の復帰    | #138                                                  |
| #86  | ThemeToggle ラベル日本語化                         | #140                                                  |
| #85  | PWA 192/512px icon + icons:generate                | #141                                                  |
| #105 | CommunityVisual responsive + animation             | #142                                                  |
| #143 | spec 最終化 (基準/候補分離・誤記修正)              | #143 branch                                           |
| #144 | チャネル名の widget 実測 verbatim 修正             | #151                                                  |
| #145 | サーバー統計の安全な自動取得と掲載                 | #152                                                  |
| #146 | vitest 環境差 (localStorage) の解消                | #150                                                  |
| #147 | CODEOWNERS の無効な @samuido 修正                  | #149                                                  |
| #107 | ocr review LOW 53 件の現候補再実測                 | #153 (有効 cluster のみ修正、解消済み/維持判断を記録) |

## 5. 旧要件と現行実装の対照 (監査 2026-12-13 指摘分)

| 旧要件                         | 現行の実装 / 処置                                                                                                      |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| #106 (v0.4.0 前 review 41 件)  | 修正は CHANGELOG [0.4.0] に記録済み。v0.4.0 はリリース済み。追加作業なし                                               |
| #114 (policy-evaluation regex) | 修正内容は main 到達済み (3bb13ab 経由)。commit 286106c 自体は release-0-4-1 のみだが内容重複のため carry-forward 不要 |
| #101 (Discord 実情報正規化)    | 実装済み + 2026-12-13 に公開 API で部分再検証 (#144)。全チャネル再取得は #148 へ引き継ぎ                               |
| #103 (member utility first)    | 実装済み。配置維持を spec §5 で決定記録済み                                                                            |

## 6. later / backlog → open 維持 (実装義務なし)

#13, #23, #24, #25, #26, #27, #29, #30, #33, #34, #35, #36, #37, #39, #41, #42 (集計値部分は #145 で実装), #43, #44, #47, #48, #50, #51, #52, #53, #54, #55, #56, #57, #58, #60, #61, #62 (needs-decision — IA 設計内での意義再定義まで保留), #125 (正式公開後の再撮影), #148 (bot 環境 handoff)
