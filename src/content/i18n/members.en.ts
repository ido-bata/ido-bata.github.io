/**
 * English translations for the /members page (Issue #23).
 *
 * Mirrors the page copy and `MEMBER_OPT_IN_GUIDE` in
 * `src/content/members.ts`. The opt-in policy is translated as-is:
 * `MEMBERS` ships empty and stays empty until a person explicitly
 * consents — no member is ever invented for either locale.
 */

import { MEMBER_OPT_IN_GUIDE, MEMBERS } from "../members";

/** Page copy for the en twin of /members. */
export const MEMBERS_PAGE_EN = {
  title: "Members",
  description:
    "Introducing the members of the ido-bata community. Profiles are published only for people who have opted in with their consent.",
  breadcrumb: "Members",
  lede: "Introducing the members of the community. A profile is published only when the person themselves has agreed to it.",
  pageInfo: {
    heading: "Page information",
    listedCount: "Listed members",
    policy: "Publishing policy",
    policyValue: "opt-in (with the member's consent)",
  },
  emptyStateAriaLabel: "About the member directory",
  cta: "Requests to be listed, and contact with members, happen on the Discord server.",
} as const;

/** English translation of `MEMBER_OPT_IN_GUIDE` (same shape, same meaning). */
export const MEMBER_OPT_IN_GUIDE_EN = {
  emptyStateLead:
    "No members have consented to be listed yet. The member directory is opt-in: a profile appears only with that person's consent.",
  emptyStateBody: [
    "For details about active members, talk to them directly on the Discord server, or check each project's GitHub repository.",
    'If you would like your own profile listed, apply through the "Member listing request" Issue form on GitHub, or let the administrators know on Discord. The listing (name, role, self-introduction, links) is added after confirming the details with you.',
  ],
  steps: [
    "Join the Discord server",
    "Tell the administrators that you want to be listed, and what should be listed",
    "The administrators review the details and add them to this page",
  ],
  altReceptionNote:
    'If you are not on the Discord server, you can also apply through the "Member listing request" Issue form on the GitHub repository.',
} as const;

/** Completeness check: the guide mirror must match the ja shape. */
export function assertMemberTranslationsComplete(): void {
  if (MEMBER_OPT_IN_GUIDE_EN.emptyStateBody.length !== MEMBER_OPT_IN_GUIDE.emptyStateBody.length) {
    throw new Error("MEMBER_OPT_IN_GUIDE_EN.emptyStateBody does not mirror the ja paragraphs.");
  }
  if (MEMBER_OPT_IN_GUIDE_EN.steps.length !== MEMBER_OPT_IN_GUIDE.steps.length) {
    throw new Error("MEMBER_OPT_IN_GUIDE_EN.steps does not mirror the ja steps.");
  }
  // The directory is opt-in and currently empty in both locales — this
  // fails if someone seeds a fabricated member without consent.
  if (MEMBERS.length !== 0) {
    throw new Error("MEMBERS is opt-in data; appending an entry requires the member's consent.");
  }
}
