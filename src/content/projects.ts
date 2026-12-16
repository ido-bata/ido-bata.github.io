/**
 * Project catalog for the ido-bata organization website.
 *
 * Primary sources: each repository's README, GitHub Releases, and the
 * npm registry. Every entry carries a comment recording what was
 * fetched and when (via `gh api` / registry lookup at implementation
 * time). Facts that could not be verified are left out of the copy —
 * shipped features are never described as more than they are.
 *
 * Last full data sweep: 2026-12-13 (gh api orgs/ido-bata/repos — 8
 * public repositories; `ae-farm` is private and intentionally absent).
 * Second sweep pass, same day: re-fetched every README / release via
 * `gh api`, re-verified all external links with curl (HTTP 200) and
 * the npm registry. Resulting changes: aepic published v0.1.0
 * (2026-12-13) — entry rewritten from pre-release to shipped PoC; the
 * aepic design doc moved (`docs/design/…` → `docs/…`) and its link was
 * fixed; server-bot's timekeeper copy now quotes its README config;
 * ty-plus gained the only reusable real screenshot found in any org
 * repo (MIT, copied into `public/projects/ty-plus/`). Repos without a
 * reusable product screenshot (LayerNote, ae-a8n, ae-test, ae-devtools,
 * aepic, server-bot, website) carry no image — see the ledger report
 * for pending-external screenshot items.
 */

/**
 * Primary grouping shown on /projects. The labels are the three
 * categories mandated by spec §A (docs/spec/site-expansion-0-6-0.md).
 */
export const PROJECT_CATEGORIES = ["tool", "dev-platform", "community"] as const;

export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];

export const PROJECT_CATEGORY_LABELS: Readonly<Record<ProjectCategory, string>> = {
  tool: "制作ツール",
  "dev-platform": "AE開発・自動化・テスト基盤",
  community: "コミュニティ運営",
};

export const PROJECT_CATEGORY_DESCRIPTIONS: Readonly<Record<ProjectCategory, string>> = {
  tool: "After Effectsでの制作を直接支える拡張機能です。",
  "dev-platform":
    "After Effectsをコードから操作・テストするための基盤群です。npmパッケージとして公開しています。",
  community: "いど端の運営と、このサイト自身の開発です。",
};

/**
 * Compact distribution state used as a badge on list cards and as the
 * header of the detail page's status panel. Kept separate from
 * `Project.status` (the long-form prose) so the two can evolve
 * independently.
 */
export const PROJECT_STATUS_TAGS = ["distribution", "source", "pre-release"] as const;

export type ProjectStatusTag = (typeof PROJECT_STATUS_TAGS)[number];

export const PROJECT_STATUS_TAG_LABELS: Readonly<Record<ProjectStatusTag, string>> = {
  distribution: "配布あり",
  source: "ソース公開",
  "pre-release": "プレリリース",
};

export type ProjectLinkKind = "repository" | "releases" | "guide" | "package" | "site";

export type ProjectLink = {
  label: string;
  href: string;
  /**
   * Optional link kind. When present, the project detail page renders
   * the link with a primary "solid" button for `repository` and an
   * outline button otherwise. Internal cross-references
   * (`relatedLinks`) intentionally omit `kind` and always render as
   * outline buttons, so a single `ProjectLink` shape covers both.
   */
  kind?: ProjectLinkKind;
};

/**
 * A screenshot / diagram shown on the project detail page. The field
 * is optional and may stay absent forever — an entry only ever gets
 * one when the project's own repository contains a real screenshot or
 * diagram under a license that permits reuse (MIT / Apache-2.0). No
 * screenshot may be drawn, mocked up, or borrowed from a third party.
 *
 * `src` points at a binary copied into `public/projects/<slug>/` so
 * the static export stays self-contained (no raw.githubusercontent
 * hotlinking); `sourceUrl` records the in-repo origin of the file and
 * `license` records the license it was reused under. The captured
 * state can lag the latest release — the `caption` names the version
 * actually shown, never the latest one.
 */
export type ProjectImage = {
  src: string;
  alt: string;
  caption: string;
  /** The screenshot's origin file inside the project's own repository. */
  sourceUrl: string;
  license: string;
};

export type Project = {
  slug: string;
  name: string;
  eyebrow: string;
  category: ProjectCategory;
  statusTag: ProjectStatusTag;
  summary: string;
  /** 一覧・ホームで使う短い機能ラベル (summary の再掲ではない)。 */
  listLabel: string;
  /** 対象者 — who the project is for, as stated or implied by its README. */
  audience: readonly string[];
  /** 機能 — what the project does today (not what is planned). */
  features: readonly string[];
  /** 利用例 — concrete usage situations derived from the README. */
  useCases?: readonly string[];
  /** 対応環境 — verified platform / runtime support. */
  environment?: readonly string[];
  /** 導入・配布 — how a user actually gets it today. */
  distribution?: string;
  /** 現行状態 — current state prose, shown on the detail page. */
  status: string;
  /**
   * Real screenshot / diagram from the project's own repository (see
   * `ProjectImage` for the sourcing contract). Absent for every
   * project that has no reusable one.
   */
  image?: ProjectImage;
  links: readonly ProjectLink[];
  /**
   * Internal cross-references. Typed without `kind` so the
   * "always render as outline" contract in `ProjectLink.kind`
   * JSDoc is enforced at the type level — if a future content
   * entry tries to set `kind` here, the build breaks instead of
   * silently ignoring it.
   */
  relatedLinks?: readonly Omit<ProjectLink, "kind">[];
};

/**
 * How the AE development-platform projects relate to each other, as
 * described by their primary sources (project READMEs, fetched
 * 2026-12-13):
 *
 * - `ae-devtools` provides the development surface (CLI + JSX
 *   toolchain + capability catalog); its `real session` lane talks to
 *   After Effects through `ae-a8n`'s transport and pins an exact
 *   ae-a8n version (0.8.0 pins `@ido-bata/ae-a8n@0.6.0`).
 * - `ae-test` drives After Effects through `ae-a8n` (pinned exactly)
 *   and lets a test name `ae-devtools` capability IDs as conformance
 *   evidence.
 * - `aepic` is the native counterpart: an AEGP plugin foundation in
 *   Rust, separate from the ExtendScript / Node automation stack
 *   above and still pre-release.
 */
export const DEV_PLATFORM_RELATIONSHIP: readonly string[] = [
  "ae-devtoolsが開発面（CLI・JSX toolchain・capability catalog）を担い、実After Effectsとの通信はae-a8nの経路を使います。CLIは利用するae-a8nのバージョンを固定しています。",
  "ae-testはae-a8n経由でテストごとに新しいAfter Effectsセッションを用意し、テストがae-devtoolsのcapability IDを検証証跡として記録できます。",
  "aepicはExtendScript / Node経由の自動化とは別に、AEGPネイティブプラグインをRustで作るための基盤で、v0.1.0（macOS Apple Silicon PoC）を公開しています。",
];

export const PROJECTS: readonly Project[] = [
  {
    slug: "layer-note",
    name: "LayerNote",
    eyebrow: "After Effects extension",
    category: "tool",
    statusTag: "source",
    summary: "After Effectsのレイヤーにメモを残し、プロジェクトの中で管理できる拡張機能です。",
    listLabel: "After Effectsのレイヤーにメモを残す拡張機能",
    /**
     * Facts sourced from the Ae_LayerNote repository README
     * (gh api repos/ido-bata/Ae_LayerNote/readme) and the GitHub API
     * (no releases, no tags; description "Aeのテキストエディタープラグインです"),
     * fetched 2026-12-13.
     */
    audience: [
      "After Effectsで制作する個人・チーム",
      "レイヤーの意図や進行メモをプロジェクト内で整理したい人",
    ],
    features: [
      "レイヤーごとのメモをプロジェクト内に保存し、あとから編集できる",
      "プロパティやエクスプレッションを一覧で確認・編集できる",
      "検索、整形、検証をひとつのパネルから行える",
    ],
    useCases: [
      "レイヤーに意図や修正メモを残して、後から見返せるようにする",
      "コンポ内のプロパティ・エクスプレッションを一覧で見直す",
      "メモやレイヤーを検索して素早く見つける",
    ],
    environment: [
      "After Effects CC 2024以降",
      "Windows / macOS Intel",
      "macOS Apple Silicon（セットアップ手順はリポジトリを参照）",
    ],
    /**
     * Distribution status (verified via GitHub API, 2026-12-13):
     * the repository is public and the source is available, but it has
     * no releases and no tags, so signed ZXP distribution through
     * GitHub Releases does not exist. The text on the page states only
     * that verified fact; how end users are expected to install the
     * extension is unverified and intentionally left out of the copy.
     */
    status:
      "ソースコードをGitHubで公開しています。現時点ではGitHub Releasesでの配布は行っていません。導入手順はリポジトリのドキュメントを確認してください。",
    distribution:
      "GitHub Releasesでの配布はまだありません。ソースを取得して開発環境でビルドする形になります（リポジトリのドキュメントを参照）。",
    links: [
      {
        label: "GitHubでソースを見る",
        href: "https://github.com/ido-bata/Ae_LayerNote",
        kind: "repository",
      },
      {
        label: "使い方を読む",
        href: "https://github.com/ido-bata/Ae_LayerNote/blob/main/docs/users.md",
        kind: "guide",
      },
    ],
  },
  {
    slug: "server-bot",
    name: "ido-bata-server-bot",
    eyebrow: "Discord bot",
    category: "community",
    statusTag: "source",
    summary:
      "いど端のDiscord運営を支えるBotです。現在は「いど端 底力 タイム」の進行を担っています。",
    listLabel: "底力タイムの進行を支えるDiscord Bot",
    /**
     * Facts sourced from the ido-bata-server-bot repository README and
     * the GitHub API (latest release v0.2.0, published 2026-09-21),
     * fetched 2026-12-13. The 21:00 JST start and the end-of-phase
     * audio notice quote src/features/timekeeper/config.ts behaviour
     * documented in the README's Timekeeper section.
     */
    audience: ["いど端のサーバー運営", "Discordコミュニティの運営に携わる人"],
    features: [
      "毎晩21:00（JST）にボイスチャンネルへ参加し、作業と休憩の各フェーズの開始を音声とテキストで知らせる（フェーズ終了の1分前にも音声で告知）",
      "ボイスチャンネルとステージチャンネルのどちらでも進行できる",
      "リアクションロールなど、サーバー運営機能の基盤を備える",
      "同意登録（activity / presence / profile / message history）の仕組みを持つ",
    ],
    useCases: [
      "毎晩の「いど端 底力 タイム」のタイムキーパーとして動かす",
      "リアクションロールで参加希望の受け付けを自動化する",
    ],
    environment: [
      "Node.js 22（tsxで実行、パッケージ管理はBun）",
      "Docker / Docker Compose（healthcheck用の /health を提供）",
    ],
    status:
      "底力タイムのタイムキーパーを毎日運用しています。リアクションロールはサーバー設定に応じて使う機能です。最新リリースはv0.2.0（2026-09-21）です。",
    distribution:
      "サーバー内で運用しているBotで、配布パッケージはありません。ソースをGitHubで公開しています。",
    links: [
      {
        label: "GitHubでソースを見る",
        href: "https://github.com/ido-bata/ido-bata-server-bot",
        kind: "repository",
      },
      {
        label: "Releasesを確認する",
        href: "https://github.com/ido-bata/ido-bata-server-bot/releases",
        kind: "releases",
      },
    ],
    relatedLinks: [
      {
        label: "底力タイムの時間割を見る",
        href: "/activities/idobata-time",
      },
    ],
  },
  {
    slug: "ty-plus",
    name: "ty-plus",
    eyebrow: "After Effects extension",
    category: "tool",
    statusTag: "distribution",
    summary:
      "After Effectsのワークスペースの中にプリセットやツールの居場所をつくる、無料・オープンソース・ローカルファーストのCEP拡張機能です。",
    listLabel: "ワークスペースを自分用に整える拡張機能",
    /**
     * Facts sourced from the ty-plus repository README
     * (gh api repos/ido-bata/ty-plus/readme) and the GitHub API
     * (latest release v0.13.1, published 2026-11-26; homepage
     * https://ty-plus-web.rebuild-up-up.workers.dev/; description
     * "After Effects extension"), fetched 2026-12-13.
     */
    audience: [
      "After Effectsのワークスペースを自分用に整えたい制作者",
      "プリセットやスクリプトをあとから呼び出せるようにしたい人",
    ],
    features: [
      "プリセットやスクリプトをワークスペースから整理して呼び出せる",
      "タイル、ウィジェット、パネルレイアウト、外観をカスタマイズできる",
      "主要機能はオフラインで動作し、サインインやサブスクリプションは不要",
      "Stable / Beta / Insiderのリリースチャネルを選べる（更新の確認のみで、自動インストールは行わない）",
    ],
    useCases: [
      "よく使うプリセットをワークスペースに置いてすぐ呼び出す",
      "配布スクリプトの置き場をパネル内にまとめる",
      "オフライン環境でもサインインなしでパネルを使う",
    ],
    environment: [
      "Windows x64 / macOS（CEP拡張機能）",
      "GitHub ReleasesのZXPをZXPインストーラーでインストールして利用",
    ],
    status:
      "最新Stable版はv0.13.1です。GitHub ReleasesからZXPをダウンロードし、手動でインストールします。",
    /**
     * The only real screenshot found in any org repo that is licensed
     * for reuse: ty-plus is MIT (LICENSE, Copyright (c) 2026
     * 361do_sleep) and embeds this hero capture in its own README.
     * Copied verbatim into public/projects/ty-plus/ (source verified
     * reachable and byte-identical at copy time, 2026-12-13). The
     * capture shows v0.10.1 — the version its README caption names —
     * so the caption records that version instead of the latest.
     */
    image: {
      src: "/projects/ty-plus/v0.10.1-hero.png",
      alt: "After Effects 2026（macOS）のワークスペース内で動作するty-plusのパネル",
      caption:
        "ty-plus v0.10.1（Stable）がAfter Effects 2026（macOS）内で動作している様子。画像はty-plusリポジトリ（MIT License）より。",
      sourceUrl:
        "https://github.com/ido-bata/ty-plus/blob/main/docs/user-guide/assets/screenshots/v0.10.1-hero.png",
      license: "MIT License（ty-plusリポジトリ）",
    },
    distribution:
      "GitHub ReleasesからZXPをダウンロードし、CEP対応のZXPインストーラーでインストールします（自動インストールは行いません）。公式サイトからも情報を確認できます。",
    links: [
      {
        label: "GitHubでソースを見る",
        href: "https://github.com/ido-bata/ty-plus",
        kind: "repository",
      },
      {
        label: "Releasesを確認する",
        href: "https://github.com/ido-bata/ty-plus/releases",
        kind: "releases",
      },
      {
        label: "公式サイトを見る",
        href: "https://ty-plus-web.rebuild-up-up.workers.dev/",
        kind: "site",
      },
      {
        label: "使い方を読む",
        href: "https://github.com/ido-bata/ty-plus/blob/main/docs/user-guide/installation/index.md",
        kind: "guide",
      },
    ],
  },
  {
    slug: "ae-devtools",
    name: "ae-devtools",
    eyebrow: "Development toolchain",
    category: "dev-platform",
    statusTag: "distribution",
    summary:
      "After Effectsのスクリプト・拡張開発を、VSCodeとAIコーディングエージェントから扱えるようにする開発基盤です。CLIとJSX toolchainを公開しています。",
    listLabel: "AEをコードから操作・テストする開発基盤",
    /**
     * Facts sourced from the ae-devtools repository README, the
     * packages/ae-devtools-cli/README.md, the GitHub release v0.8.0
     * (published 2026-11-23) and the npm registry
     * (@ido-bata/ae-devtools-cli latest 0.8.0), fetched 2026-12-13.
     *
     * Honesty boundary (spec §A: 未公開機能を提供済みと書かない):
     * shipped = CLI + JSX toolchain + capability catalog + conformance
     * gate (npm / GitHub release v0.8.0), a stdio MCP server with a
     * minimal inspect/execute/verify surface, and a VSCode extension
     * scaffold verified at fake level only. NOT shipped / unverified:
     * Language Server (not implemented), real-editor acceptance of the
     * VSCode extension, Windows and CEP/UXP real-host verification,
     * frame capture. The copy below states only the shipped scope and
     * marks the rest as unverified / planned.
     */
    audience: [
      "After Effects向けのスクリプト・エクステンションを開発する人",
      "VSCodeやAIコーディングエージェントでAfter Effects開発を進めたい人",
    ],
    features: [
      "TypeScriptからExtendScript ES3のJSXへbuild / check / lint / resolve（ソースマップ付き）できるjsx-toolchain",
      "ae-devtools doctor / discover / inspect / execute / verify コマンド（fakeセッションはAfter Effects不要、realセッションはae-a8n経由）",
      "capability catalogとconformance gateによる検証（fake-levelと実機検証済みを区別して記録）",
      "ae-devtools-mcp（stdio MCP）による最小限のinspect / execute / verify",
    ],
    useCases: [
      "TypeScriptで書いたスクリプトをExtendScript ES3にビルドして検査する",
      "After EffectsなしのfakeセッションでCLIの動作を確認する",
      "AIコーディングエージェントからMCP経由で最小限の検査・実行を行う",
    ],
    environment: [
      "Node.js（CLI / MCP Server）",
      "実機検証済み環境: macOS arm64 / After Effects 26.5（Windows・CEP/UXPの実機検証は未実施）",
    ],
    status:
      "@ido-bata/ae-devtools-cli 0.8.0を公開中（GitHub Release v0.8.0、2026-11-23）。VSCode Extensionはscaffoldとfake-level検証まで、実editorでの受入検証は未実施です。Language Serverは未実装です。",
    distribution:
      "npm（@ido-bata/ae-devtools-cli）とGitHub Releases（v0.8.0）から取得できます。外のプロジェクトからnpm installで利用できます。",
    links: [
      {
        label: "GitHubでソースを見る",
        href: "https://github.com/ido-bata/ae-devtools",
        kind: "repository",
      },
      {
        label: "Releasesを確認する",
        href: "https://github.com/ido-bata/ae-devtools/releases",
        kind: "releases",
      },
      {
        label: "npmで見る",
        href: "https://www.npmjs.com/package/@ido-bata/ae-devtools-cli",
        kind: "package",
      },
      {
        label: "CLIの使い方を読む",
        href: "https://github.com/ido-bata/ae-devtools/blob/main/packages/ae-devtools-cli/README.md",
        kind: "guide",
      },
    ],
    relatedLinks: [
      {
        label: "ae-a8nを見る",
        href: "/projects/ae-a8n",
      },
      {
        label: "ae-testを見る",
        href: "/projects/ae-test",
      },
      {
        label: "aepicを見る",
        href: "/projects/aepic",
      },
    ],
  },
  {
    slug: "ae-a8n",
    name: "ae-a8n",
    eyebrow: "Node.js library",
    category: "dev-platform",
    statusTag: "distribution",
    summary:
      "Node.jsから実際のAfter Effectsを操作するライブラリです。プロジェクトを開き、エフェクトを適用し、パラメータを設定し、フレームをPNGとしてレンダリングできます。",
    listLabel: "Node.jsからAfter Effectsを操作するライブラリ",
    /**
     * Facts sourced from the ae-a8n repository README, the GitHub
     * release v0.7.0 (published 2026-12-02) and the npm registry
     * (@ido-bata/ae-a8n latest 0.7.0, modified 2026-12-02), fetched
     * 2026-12-13.
     *
     * Honesty boundary (spec §A: 未公開機能を提供済みと書かない):
     * 0.x early release with a scoped guarantee — macOS arm64
     * (AE 2026/2027) has real-host evidence; the 0.7.0 candidate's
     * Windows lane is unverified (earlier releases had Windows
     * script-invocation evidence); the opt-in GUI surface is
     * experimental; `ae-a8n setup` is not implemented. The API may
     * change before 1.0.0. The copy below states only that scope.
     */
    audience: [
      "Node.jsからAfter Effectsを自動操作したい開発者",
      "ae-testやae-devtoolsの基盤としてAfter Effectsを操作したい人",
    ],
    features: [
      "プロジェクトを開き、コンポ・レイヤー・エフェクト（match name）・パラメータを操作できる",
      "指定フレームをPNGとしてレンダリングし、結果ファイルのパスと共に返す",
      "型付きエラーとトレースを返す",
      "セッション所有権の管理（自分が起動したAfter Effectsだけを終了し、未保存の作業を勝手に破棄しない）",
      "ae-a8n doctorによる読み取り専用の環境診断（未整備の項目を対処方法つきで報告）",
    ],
    useCases: [
      "決まった工程（プロジェクトを開く → エフェクト適用 → レンダリング）をスクリプトで自動化する",
      "ae-testの各テストに新しいAfter Effectsセッションを提供する",
      "利用前にdoctorで環境の不足項目を確認する",
    ],
    environment: [
      "Node.js 22以降",
      "macOS: After Effects 2026 / 2027（arm64）で実機検証済み",
      "Windows: 以前のリリースでスクリプト実行経路の実機検証あり（0.7.0では未検証）",
    ],
    status:
      "0.xの早期リリースとして、保証範囲を限定して公開しています（最新はv0.7.0、2026-12-02）。APIは1.0.0前に変わる可能性があります。GUI操作は実験的で、ae-a8n setupコマンドは未実装です。",
    distribution:
      "npm（@ido-bata/ae-a8n）からインストールできます。GitHub Releasesにもv0.7.0を公開しています。",
    links: [
      {
        label: "GitHubでソースを見る",
        href: "https://github.com/ido-bata/ae-a8n",
        kind: "repository",
      },
      {
        label: "Releasesを確認する",
        href: "https://github.com/ido-bata/ae-a8n/releases",
        kind: "releases",
      },
      {
        label: "npmで見る",
        href: "https://www.npmjs.com/package/@ido-bata/ae-a8n",
        kind: "package",
      },
      {
        label: "始め方を読む",
        href: "https://github.com/ido-bata/ae-a8n/blob/main/docs/quickstart.md",
        kind: "guide",
      },
    ],
    relatedLinks: [
      {
        label: "ae-devtoolsを見る",
        href: "/projects/ae-devtools",
      },
      {
        label: "ae-testを見る",
        href: "/projects/ae-test",
      },
    ],
  },
  {
    slug: "ae-test",
    name: "ae-test",
    eyebrow: "Testing framework",
    listLabel: "AEのプラグイン・スクリプトをテストするフレームワーク",
    category: "dev-platform",
    statusTag: "distribution",
    summary:
      "After EffectsのプラグインやスクリプトをPlaywright風にテストするフレームワークです。各テストに新しいAfter Effectsセッションを渡し、値・型付きエラー・レンダリング結果を検証し、トレースを残します。",
    /**
     * Facts sourced from the ae-test repository README and the npm
     * registry (@ido-bata/ae-test latest 1.3.0, modified 2026-12-04;
     * the repository has no GitHub releases), fetched 2026-12-13.
     *
     * Honesty boundary (spec §A: 未公開機能を提供済みと書かない):
     * fake host (in-process model, CI) is the automated lane; the real
     * host lane is a manual, macOS-only run. Windows is not supported
     * today. The copy below states exactly that split.
     */
    audience: [
      "After Effects向けプラグイン・スクリプトの開発者",
      "継続的にAfter Effectsのテストを回したい人",
    ],
    features: [
      "テストごとに新しいAfter Effectsセッションを起動し、終了後に後片付けする（ae-a8n経由）",
      "expect / expectFrameアサーション: 値、型付きエラー、PNGフレームのサイズ・スナップショット比較",
      "テストのトレースとレンダリング結果を成果物として残す",
      "テストにae-devtoolsのcapability IDを検証証跡として記録できる（conformance）",
      "After Effectsなしで動くfake hostと、実機After Effectsを使うreal hostの2つの実行モード",
    ],
    useCases: [
      "エフェクト適用前後のフレームをPNG比較してスナップショット検証する",
      "fake hostでCIを回し、実機での確認は手動で行う",
      "ae-devtoolsのcapabilityに対するテスト証跡を残す",
    ],
    environment: [
      "Node.js 22以降（TypeScriptのspecは22.18+ / 24+）",
      "fake host: After Effects不要（OS不問）",
      "real host: macOS（実機After Effects、手動実行）。Windowsには今日対応していません",
    ],
    status:
      "npmで@ido-bata/ae-test 1.3.0を公開中（2026-12-04時点のlatest）。GitHub Releasesは作っていません。実機での検証はmacOSの手動実行のみで、Windowsは未対応です。",
    distribution:
      "npm（@ido-bata/ae-test）からインストールします。依存するae-a8nはバージョンを固定して同梱されます。",
    links: [
      {
        label: "GitHubでソースを見る",
        href: "https://github.com/ido-bata/ae-test",
        kind: "repository",
      },
      {
        label: "npmで見る",
        href: "https://www.npmjs.com/package/@ido-bata/ae-test",
        kind: "package",
      },
      {
        label: "APIリファレンスを読む",
        href: "https://github.com/ido-bata/ae-test/blob/main/docs/api.md",
        kind: "guide",
      },
    ],
    relatedLinks: [
      {
        label: "ae-a8nを見る",
        href: "/projects/ae-a8n",
      },
      {
        label: "ae-devtoolsを見る",
        href: "/projects/ae-devtools",
      },
    ],
  },
  {
    slug: "aepic",
    name: "aepic",
    eyebrow: "Rust / AEGP framework",
    category: "dev-platform",
    statusTag: "distribution",
    summary:
      "After EffectsのAEGPドッキングパネルプラグインをRustで作るためのフレームワークとテンプレート基盤です。v0.1.0を公開し、macOS Apple Siliconではスキャフォールドからビルド・インストール・テストまでを一連のコマンドで行えます。",
    listLabel: "AEGPパネルプラグインをRustで作るフレームワーク",
    /**
     * Facts sourced from the aepic repository README, the GitHub
     * release v0.1.0 "macOS AEGP framework PoC" (published
     * 2026-12-13, not marked prerelease) and the GitHub API
     * (description "Rust framework and template foundation for
     * building After Effects AEGP dockable-panel plugins with
     * bolt-cep-grade DX"; dual MIT OR Apache-2.0 license), fetched
     * 2026-12-13 (second sweep — the same-day first sweep predates
     * the v0.1.0 release by hours and described the repo as
     * pre-release; this entry reflects the shipped v0.1.0).
     *
     * Honesty boundary (spec §A: 未公開機能を提供済みと書かない):
     * v0.1.0 is the macOS Apple Silicon PoC. `aepic new` /
     * `aepic build --install` / `aepic test` scaffold, build, install
     * and verify a working AE panel plugin end to end on that
     * platform (real AE 2027 E2E recorded in the release notes).
     * Windows, Universal Binary, notarization and hot reload are
     * post-PoC. The AE SDK is never bundled. The copy below keeps
     * that scope explicit.
     */
    audience: [
      "RustでAfter Effectsプラグインを作りたい開発者",
      "AI支援でのネイティブプラグイン開発を進めたいチーム",
    ],
    features: [
      "aepic CLI: new（テンプレートからスキャフォールド）/ build（--install, --release, --e2e）/ test（--unit, --e2e）/ doctor",
      "パネルランタイム: After EffectsのドックパネルにCPUIを組み込み、AEGPのメニュー・コマンドと統合する",
      "TypeScript → ExtendScript ES3のブリッジと、生成される型付きRustスタブ（CPUI状態 / 直接AEGP / 型付きExtendScriptの3経路）",
      "aepic.tomlを単一の設定源とするプロジェクトテンプレート（スモークテスト同梱、生成先のパスに依存しない依存解決）",
      "aepic doctorによるAfter Effects SDK・After Effects本体・ビルド補助ツールの診断（SDKは同梱しない）",
    ],
    useCases: [
      "aepic newでテンプレートからプラグインプロジェクトを作り、aepic build --installでAfter Effectsに組み込むまで進める",
      "aepic test --e2eで実際のAfter Effectsをバックグラウンド起動してスモークテストを回す",
      "aepic doctorで自分のマシンにSDKとビルド環境が揃っているか確認する",
    ],
    environment: [
      "v0.1.0（PoC）はmacOS Apple Siliconを先行対応（AE 2027でのE2E検証をリリースノートに記録）",
      "Rust + Bun（miseでバージョンを固定）",
      "After Effects SDKはリポジトリに同梱しない（aepic doctor / AESDK_ROOTでローカルに解決）",
      "Windows / Universal Binary / notarization / hot reloadはPoC以降の予定",
      "エフェクトプラグイン（PF / ピクセル処理）はスコープ外",
    ],
    status:
      "v0.1.0を公開しています（2026-12-13）。macOS Apple SiliconのPoCで、aepic new / build --install / testが実機AE 2027のE2E検証つきで動作します。Windows・notarization・hot reloadはPoC以降の予定です。",
    distribution:
      "cargo install --git https://github.com/ido-bata/aepic --tag v0.1.0 aepic-cli でCLIを導入できます（リポジトリのcheckoutは不要）。GitHub Releasesにもv0.1.0を公開しています。",
    links: [
      {
        label: "GitHubでソースを見る",
        href: "https://github.com/ido-bata/aepic",
        kind: "repository",
      },
      {
        label: "Releasesを確認する",
        href: "https://github.com/ido-bata/aepic/releases",
        kind: "releases",
      },
      {
        label: "設計ドキュメントを読む",
        href: "https://github.com/ido-bata/aepic/blob/main/docs/aepic-design-v0.1.md",
        kind: "guide",
      },
      {
        label: "開発ガイドを読む",
        href: "https://github.com/ido-bata/aepic/blob/main/docs/development.md",
        kind: "guide",
      },
    ],
    relatedLinks: [
      {
        label: "ae-devtoolsを見る",
        href: "/projects/ae-devtools",
      },
      {
        label: "ae-a8nを見る",
        href: "/projects/ae-a8n",
      },
    ],
  },
  {
    slug: "website",
    name: "ido-bata.github.io",
    eyebrow: "Official website",
    category: "community",
    statusTag: "source",
    summary:
      "いど端の公式ウェブサイトです。Next.jsの静的サイトとしてGitHub Pagesで公開していて、あなたが今見ているページもその一部です。",
    listLabel: "このサイト自身 (Next.js静的書き出し)",
    /**
     * Facts sourced from the ido-bata.github.io repository itself
     * (this repository) and the GitHub API (latest release v0.5.0,
     * published 2026-12-13; homepage https://ido-bata.github.io/),
     * fetched 2026-12-13.
     */
    audience: [
      "いど端のメンバーと、参加を考えている人",
      "いど端のプロジェクトや活動の動向を追いたい人",
    ],
    features: [
      "コミュニティの案内（初めての方へ / ルール / FAQ / チャネル一覧）",
      "プロジェクト・活動・お知らせの掲載",
      "サーバー統計の表示",
      "静的サイトとしてビルドし、GitHub Pagesで配信",
    ],
    useCases: [
      "参加前にルールやFAQを確認する",
      "プロジェクトの公開状況や使い方を調べる",
      "日々の活動（底力タイムなど）の時間割を確認する",
    ],
    environment: [
      "Next.js 16（App Router、静的export）+ Bun + Panda CSS",
      "GitHub Pages（https://ido-bata.github.io/）",
    ],
    status: "v0.5.0を公開中です（2026-12-13リリース）。ソースはGitHubで公開しています。",
    distribution:
      "Webサイトとして公開しています（https://ido-bata.github.io/）。ソースコードもGitHubで公開しています。",
    links: [
      {
        label: "GitHubでソースを見る",
        href: "https://github.com/ido-bata/ido-bata.github.io",
        kind: "repository",
      },
      {
        label: "サイトを見る",
        href: "https://ido-bata.github.io/",
        kind: "site",
      },
      {
        label: "Releasesを確認する",
        href: "https://github.com/ido-bata/ido-bata.github.io/releases",
        kind: "releases",
      },
    ],
    relatedLinks: [
      {
        label: "Aboutを見る",
        href: "/about",
      },
      {
        label: "初めての方へを見る",
        href: "/welcome",
      },
    ],
  },
];

/**
 * Home page "使えるもの" featured selection.
 *
 * This is an explicit, judgment-driven curation — NOT "the first N
 * projects" and NOT bounded by a layout constant. The featured row on
 * the home page renders `1 + FEATURED_PROJECTS.length` columns (see
 * `src/app/page.tsx`), so the layout adapts to however many projects
 * curation selects; the selection never has to justify itself against
 * a fixed cap.
 *
 * Current picks (one per category, both genuinely usable today):
 * - `ty-plus`: the most mature creator tool — released (v0.13.1),
 *   distributed as a ZXP, with an official site.
 * - `ae-a8n`: the entry point of the AE development platform —
 *   published on npm (0.7.0) and installable today.
 *
 * Changing this list only requires editing the slugs below; the home
 * page grid adapts automatically.
 */
export const HOMEPAGE_FEATURED_PROJECT_SLUGS: readonly string[] = ["ty-plus", "ae-a8n"];

/**
 * Slug → project lookup. Only `getProject` reads from it (called
 * from `generateMetadata` and the page component);
 * `generateStaticParams` maps over `PROJECTS` directly.
 */
const PROJECT_BY_SLUG: ReadonlyMap<string, Project> = new Map(
  PROJECTS.map((project) => [project.slug, project] as const),
);

export const FEATURED_PROJECTS: readonly Project[] = HOMEPAGE_FEATURED_PROJECT_SLUGS.map((slug) => {
  const project = PROJECT_BY_SLUG.get(slug);
  if (!project) {
    throw new Error(`HOMEPAGE_FEATURED_PROJECT_SLUGS references unknown project: ${slug}`);
  }
  return project;
});

/**
 * Projects grouped by category, in the canonical category order. The
 * /projects page renders one section per category from this.
 */
export function getProjectsByCategory(): ReadonlyArray<
  readonly [ProjectCategory, readonly Project[]]
> {
  return PROJECT_CATEGORIES.map((category) => [
    category,
    PROJECTS.filter((project) => project.category === category),
  ]);
}

export function getProjectPath(project: Pick<Project, "slug">): string {
  return `/projects/${project.slug}`;
}

export function getProject(slug: string): Project | undefined {
  return PROJECT_BY_SLUG.get(slug);
}
