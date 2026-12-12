export type ProjectLinkKind = "repository" | "releases" | "guide";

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

export type Project = {
  slug: string;
  name: string;
  eyebrow: string;
  summary: string;
  features: readonly string[];
  status: string;
  featured?: boolean;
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

export const PROJECTS: readonly Project[] = [
  {
    slug: "layer-note",
    name: "LayerNote",
    eyebrow: "After Effects extension",
    featured: true,
    summary: "After Effectsのレイヤーにメモを残し、プロジェクトの中で管理できる拡張機能です。",
    features: [
      "レイヤーごとのメモをプロジェクト内に保存し、あとから編集できる",
      "プロパティやエクスプレッションを一覧で確認・編集できる",
      "検索、整形、検証をひとつのパネルから行える",
    ],
    /**
     * Distribution status (verified via GitHub API, 2026-12-12):
     * the repository is public and the source is available, but it has
     * no releases and no tags, so signed ZXP distribution through
     * GitHub Releases does not exist. The text on the page states only
     * that verified fact; how end users are expected to install the
     * extension is unverified and intentionally left out of the copy.
     */
    status:
      "ソースコードをGitHubで公開しています。現時点ではGitHub Releasesでの配布は行っていません。導入手順はリポジトリのドキュメントを確認してください。",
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
    featured: true,
    summary:
      "いど端のDiscord運営を支えるBotです。現在は「いど端 底力 タイム」の進行を担っています。",
    features: [
      "作業と休憩の開始を音声とテキストで知らせる",
      "ボイスチャンネルとステージチャンネルのどちらでも進行できる",
      "リアクションロールなど、サーバー運営機能の基盤を備える",
    ],
    status:
      "底力タイムのタイムキーパーを毎日運用しています。リアクションロールはサーバー設定に応じて使う機能です。",
    links: [
      {
        label: "GitHubでソースを見る",
        href: "https://github.com/ido-bata/ido-bata-server-bot",
        kind: "repository",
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
    /**
     * Facts sourced from the ty-plus repository README
     * (gh api repos/ido-bata/ty-plus/readme) and the GitHub API
     * (latest release v0.13.1, published 2026-11-26; homepage
     * https://ty-plus-web.rebuild-up-up.workers.dev/; description
     * "After Effects extension"), fetched 2026-12-12.
     *
     * Not `featured`: the home page featured row is capped at
     * `HOMEPAGE_FEATURED_PROJECTS_LIMIT` (2) by layout constraints.
     */
    slug: "ty-plus",
    name: "ty-plus",
    eyebrow: "After Effects extension",
    summary:
      "After Effectsのワークスペースの中にプリセットやツールの居場所をつくる、無料・オープンソース・ローカルファーストのCEP拡張機能です。",
    features: [
      "プリセットやスクリプトをワークスペースから整理して呼び出せる",
      "タイル、ウィジェット、パネルレイアウト、外観をカスタマイズできる",
      "主要機能はオフラインで動作し、サインインやサブスクリプションは不要",
      "Stable / Beta / Insiderのリリースチャネルを選べる（更新の確認のみで、自動インストールは行わない）",
    ],
    status:
      "最新Stable版はv0.13.1です。GitHub ReleasesからZXPをダウンロードし、手動でインストールします。",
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
      },
      {
        label: "使い方を読む",
        href: "https://github.com/ido-bata/ty-plus/blob/main/docs/user-guide/installation/index.md",
        kind: "guide",
      },
    ],
  },
];

/**
 * Maximum number of projects shown on the home page's "featured" row.
 *
 * `src/app/page.tsx` renders `FEATURED_PROJECTS` next to `IDOBATA_TIME`
 * inside a 3-column grid (1 IDOBATA_TIME + N projects). Increasing
 * this value will break that row's layout, so any addition of a third
 * featured project must be paired with a layout change here.
 */
export const HOMEPAGE_FEATURED_PROJECTS_LIMIT = 2;

export const FEATURED_PROJECTS: readonly Project[] = PROJECTS.filter(
  (project) => project.featured,
).slice(0, HOMEPAGE_FEATURED_PROJECTS_LIMIT);

/**
 * Slug → project lookup. Only `getProject` reads from it (called
 * from `generateMetadata` and the page component);
 * `generateStaticParams` maps over `PROJECTS` directly.
 */
const PROJECT_BY_SLUG: ReadonlyMap<string, Project> = new Map(
  PROJECTS.map((project) => [project.slug, project] as const),
);

export function getProjectPath(project: Pick<Project, "slug">): string {
  return `/projects/${project.slug}`;
}

export function getProject(slug: string): Project | undefined {
  return PROJECT_BY_SLUG.get(slug);
}
