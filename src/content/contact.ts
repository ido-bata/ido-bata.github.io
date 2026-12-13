/**
 * Contact page data (single source of truth).
 *
 * The `/contact` page only imports from this file.
 *
 * STATIC-SAFE BOUNDARY (spec `docs/spec/site-expansion-0-6-0.md` §B2,
 * issue #43): the site is a fully static export (`output: "export"`),
 * so no form submission can be handled by the site itself. The safe
 * channels are therefore ones that work without any server we control:
 * the Discord server (primary) and public GitHub Issues.
 *
 * RESIDUAL DEPENDENCY — external form service: a first-party form
 * (honeypot spam protection + privacy notice) is wired up in the page
 * as a non-submitting stub (`CONTACT_FORM_STUB`). It becomes active
 * only after the operation side completes an external form service
 * account / registration approval (e.g. formspree, Google Forms), an
 * external contract that cannot be executed by an agent without
 * approval. Until then the stub stays disabled and the Discord
 * channel is the default path shown to visitors. When the service is
 * approved: point the form `action` at the service endpoint, wire the
 * honeypot field, and replace `formStatusNote`.
 *
 * Privacy: the page links to `docs/privacy.md` (published copy on
 * GitHub) — there is no /privacy route on the site yet.
 */

export type ContactChannel = {
  /** Stable id. */
  id: string;
  /** Channel name (Japanese). */
  title: string;
  /** What to use the channel for (Japanese). */
  description: string;
  /** Absolute https URL, or omitted when resolved at render time. */
  href?: string;
  /** Rendered as the primary card. */
  primary?: boolean;
};

export const CONTACT_CHANNELS: readonly ContactChannel[] = [
  {
    id: "discord",
    title: "Discord サーバ",
    description:
      "質問・相談・参加のやり取りは Discord が基本の窓口です。運営とメンバーが直接応答します。",
    // href is resolved at render time from NEXT_PUBLIC_DISCORD_INVITE
    // (see src/lib/env.ts). When the env var is missing the page hides
    // the CTA instead of rendering a dead link.
    primary: true,
  },
  {
    id: "github-issues",
    title: "GitHub Issues",
    description: "サイトやプロジェクトの不具合・改善提案は、公開の場で Issue として共有できます。",
    href: "https://github.com/ido-bata/ido-bata.github.io/issues",
  },
];

/**
 * Non-submitting form stub. The markup (fields + honeypot) ships with
 * the page so activating the external form service is a data change,
 * not a redesign.
 */
export const CONTACT_FORM_STUB = {
  /** Form legend (Japanese). */
  title: "お問い合わせフォーム",
  /** Explanation shown instead of a working submit flow. */
  statusNote:
    "フォームの送信機能は準備中です。お問い合わせは上記の Discord サーバまたは GitHub Issues をご利用ください。",
  /** Submit button label (disabled). */
  submitLabel: "送信（準備中）",
  /** Field definitions for the stub markup. */
  fields: [
    { id: "contact-name", name: "name", label: "お名前", type: "text" as const, required: true },
    {
      id: "contact-email",
      name: "email",
      label: "メールアドレス",
      type: "email" as const,
      required: true,
    },
    {
      id: "contact-message",
      name: "message",
      label: "お問い合わせ内容",
      type: "textarea" as const,
      required: true,
    },
  ],
  /**
   * Honeypot input: visually hidden, not focusable, ignored by screen
   * readers. Bots that fill it will be dropped by the form service.
   */
  honeypot: { name: "website", label: "入力しないでください" },
  /** Privacy policy (published copy of docs/privacy.md). */
  privacy: {
    label: "プライバシーポリシー",
    href: "https://github.com/ido-bata/ido-bata.github.io/blob/main/docs/privacy.md",
  },
} as const;
