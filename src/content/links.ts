/**
 * External platform links data (single source of truth).
 *
 * The `/links` page only imports from this file.
 *
 * VERIFIED ACCOUNTS ONLY (spec `docs/spec/site-expansion-0-6-0.md`
 * §B2, issue #48): a link is listed here only when its existence is
 * confirmed from the site itself or the GitHub org. As of 2026-12-13
 * the verified set is:
 *
 *   - GitHub org `ido-bata` — `gh api orgs/ido-bata` (fetched
 *     2026-12-13): "いど端サーバー — samuidoの運営する実利Discord
 *     サーバー", 8 public repositories.
 *   - X account `@361do_sleep` — already published on this site as the
 *     administrator's account (`src/content/community.ts`,
 *     `ADMINISTRATOR.xUrl`).
 *   - ty-plus official site — already published on this site as the
 *     project's 公式サイト (`src/content/projects.ts`), confirmed via
 *     the repository's GitHub API `homepage` field.
 *
 * Deliberately NOT listed (not verifiable as of 2026-12-13): Bluesky
 * (no account found anywhere in the org or site), a community X
 * account (only the administrator's personal account exists), and any
 * Discord invite built by hand (the invite URL is injected at build
 * time via `NEXT_PUBLIC_DISCORD_INVITE` and shown on the other pages).
 *
 * Icons use the project-wide `MaterialIcon` ligature approach — see
 * `src/components/ui/MaterialIcon.tsx`. Brand glyphs (GitHub, X) do
 * not exist in the filled Material Icons face, so generic glyphs are
 * used; the link text always carries the platform name.
 */

export type ExternalLinkIcon =
  /** code → GitHub / repositories. */
  | "code"
  /** alternate_email → X (Twitter-style) accounts. */
  | "alternate_email"
  /** language → websites. */
  | "language";

export type ExternalLink = {
  /** Platform / account name shown as the link text. */
  name: string;
  /** Absolute https URL. */
  url: string;
  /** What the account/site is used for (Japanese). */
  description: string;
  /** Material Icons ligature name (see `ExternalLinkIcon`). */
  icon: ExternalLinkIcon;
};

export const EXTERNAL_LINKS: readonly ExternalLink[] = [
  {
    name: "GitHub（いど端サーバー）",
    url: "https://github.com/ido-bata",
    description: "コミュニティのプロジェクトのソースコードとドキュメントを公開しています。",
    icon: "code",
  },
  {
    name: "X（@361do_sleep）",
    url: "https://x.com/361do_sleep",
    description: "運営者 さむいど（samuido）の発信アカウント。運営に関わるお知らせもこちらから。",
    icon: "alternate_email",
  },
  {
    name: "ty-plus 公式サイト",
    url: "https://ty-plus-web.rebuild-up-up.workers.dev/",
    description:
      "After Effects 拡張機能 ty-plus の紹介サイト。使い方やリリース情報を確認できます。",
    icon: "language",
  },
];
