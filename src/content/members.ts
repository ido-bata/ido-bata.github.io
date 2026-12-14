/**
 * Member directory data (single source of truth).
 *
 * The `/members` page only imports from this file.
 *
 * OPT-IN POLICY (spec `docs/spec/site-expansion-0-6-0.md` §B2, issue #30):
 * members are listed ONLY when the person themselves has explicitly
 * agreed to be published on the site. Profiles are never inferred from
 * Discord activity, GitHub commits, or any other public trace — a
 * missing entry always means "not (yet) opted in", never "not a
 * member". As of 2026-12-13 no member profile has been collected, so
 * `MEMBERS` ships empty and the page renders an explicit empty state
 * with the opt-in path (Discord).
 *
 * To add a member: collect the person's consent in Discord, then append
 * a `MemberProfile` here. `links` may stay empty. Never guess values —
 * every field must come from the member themselves.
 */

export type MemberLink = {
  /** Visible label (Japanese). */
  label: string;
  /** Absolute https URL or site-relative path. */
  href: string;
};

export type MemberProfile = {
  /** Display name exactly as the member wants it published. */
  name: string;
  /** Role / activity within the community (Japanese). */
  role: string;
  /** Short self-description (Japanese, 1–2 sentences). */
  bio: string;
  /** Optional personal links the member opted into publishing. */
  links: readonly MemberLink[];
};

export const MEMBERS: readonly MemberProfile[] = [];

/**
 * Copy for the /members empty state and opt-in guide. Kept here so the
 * opt-in flow is reviewable data, not buried in JSX.
 */
export const MEMBER_OPT_IN_GUIDE = {
  /** Lead paragraph of the empty state. */
  emptyStateLead:
    "現在、掲載に同意されたメンバーはまだいません。メンバー紹介は、本人の同意がある場合だけ掲載する opt-in 制です。",
  /** Follow-up paragraphs of the empty state. */
  emptyStateBody: [
    "活動しているメンバーの詳細は、Discord サーバで直接やり取りするか、各プロジェクトの GitHub リポジトリをご確認ください。",
    "自分の紹介を掲載したい場合は、GitHub の「メンバー掲載の申請」Issue フォームから申請するか、Discord で運営までお知らせください。掲載内容（お名前・役割・自己紹介・リンク）はご本人に確認した上で追加します。",
  ],
  /** Steps shown as the opt-in path. */
  steps: [
    "Discord サーバに参加する",
    "運営宛に掲載を希望する旨と掲載内容を伝える",
    "運営が内容を確認してこのページに追加する",
  ],
  /** Alternative reception route for people outside the Discord server. */
  altReceptionNote:
    "Discord に参加していない場合は、GitHub リポジトリの「メンバー掲載の申請」Issue フォームからも申請できます。",
} as const;
