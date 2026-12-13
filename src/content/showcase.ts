/**
 * Community showcase data (single source of truth).
 *
 * The `/showcase` page only imports from this file.
 *
 * SUBMISSION CONTRACT (spec `docs/spec/site-expansion-0-6-0.md` §B2,
 * issue #31): entries are published ONLY when the author has permitted
 * the listing on the community site (許諾済み投稿だけ実掲載). Works are
 * never scraped from Discord / GitHub activity to fill the page. As of
 * 2026-12-13 no permitted submission has been collected, so
 * `SHOWCASE_ENTRIES` ships empty and the page renders an explicit
 * empty state plus the submission path (Discord 受付導線).
 *
 * To add an entry: collect the author's permission in Discord, verify
 * each field below against what the author submitted (URL reachable,
 * tech stack as the author states it), then append a `ShowcaseEntry`.
 */

export type ShowcaseEntry = {
  /** Stable slug. Reserved for a future detail route; unique. */
  slug: string;
  /** Work title (Japanese or as titled by the author). */
  title: string;
  /** Author display name (as the author wants it published). */
  author: string;
  /** Public URL of the work (absolute https). Omit for non-public works. */
  url?: string;
  /** Tech stack as stated by the author (e.g. "After Effects", "Rust"). */
  techStack: readonly string[];
  /** Short description (Japanese, 1–3 sentences). */
  description: string;
  /** Optional free-form tags (Japanese). */
  tags: readonly string[];
};

export const SHOWCASE_ENTRIES: readonly ShowcaseEntry[] = [];

/**
 * Copy for the /showcase empty state and submission guide.
 */
export const SHOWCASE_SUBMISSION_GUIDE = {
  /** Lead paragraph of the empty state. */
  emptyStateLead:
    "現在、掲載許諾の取れた作品はまだありません。コミュニティの制作物を、作者の許諾があるものだけを順次掲載していきます。",
  /** Follow-up paragraphs of the empty state. */
  emptyStateBody: [
    "制作したもの（After Effects の拡張機能、スクリプト、映像作品、Web サービスなど）を共有したい場合は、GitHub の「作品掲載の申請」Issue フォームから申請するか、Discord で運営までお知らせください。",
    "掲載にあたっては、作者ご本人の許諾が必要です。未許諾の作品や、第三者の作品を無断で紹介することはありません。",
  ],
  /** Fields a submission must provide (shown as the data contract). */
  submissionFields: [
    "作品名",
    "作者名",
    "作品の URL（非公開の場合は省略可）",
    "技術スタック",
    "概要",
    "タグ（任意）",
  ],
} as const;
