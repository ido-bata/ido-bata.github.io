/**
 * Contact page data (single source of truth).
 *
 * The `/contact` pages (Japanese and English) only import from this
 * file and `src/content/i18n/contact.en.ts`.
 *
 * STATIC-SAFE BOUNDARY (spec `docs/spec/site-expansion-0-6-0.md` §B2,
 * issue #43): the site is a fully static export (`output: "export"`),
 * so no form submission can be handled by the site itself. Submissions
 * go to an external form service, configured at build time via
 * `NEXT_PUBLIC_CONTACT_FORM_ENDPOINT` (see `src/lib/env.ts` and
 * `docs/contact-form.md`).
 *
 * INERT BY DEFAULT: when the endpoint env var is not configured, the
 * pages render the fallback copy (`ContactFormCopy.fallback`) with the
 * Discord / GitHub Issues links instead of the form, and no third-party
 * call is ever made. Activating the form is a build-env change, not a
 * code change.
 *
 * Spam resistance (client-side only, no backend): a honeypot field and
 * a minimum time-on-page check drop obvious bots before any request.
 * See `src/app/(site)/contact/ContactForm.tsx`.
 *
 * Privacy: the pages link to `docs/privacy.md` (published copy on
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
 * One form field definition. Labels are language-dependent and live in
 * `ContactFormCopy.fieldLabels`; everything here is canonical across
 * languages (the English page must send identical field names).
 */
export type ContactFormField = {
  /** DOM id (label htmlFor / aria-describedby anchor). */
  id: string;
  /** Field name sent to the form service. */
  name: "name" | "email" | "message";
  type: "text" | "email" | "textarea";
  required: boolean;
  /** Hard character limit, enforced as maxLength + JS validation. */
  maxLength: number;
};

/**
 * Form fields, in render order. Shared by both languages — the form
 * service receives the same field names from /contact and /en/contact.
 */
export const CONTACT_FORM_FIELDS: readonly ContactFormField[] = [
  { id: "contact-name", name: "name", type: "text", required: true, maxLength: 100 },
  { id: "contact-email", name: "email", type: "email", required: true, maxLength: 254 },
  {
    id: "contact-message",
    name: "message",
    type: "textarea",
    required: true,
    maxLength: 5000,
  },
];

/**
 * Honeypot field name. The label is per-language (`honeypotLabel` in
 * `ContactFormCopy`); the name is canonical so form services can
 * filter on it server-side. Bots that fill it are dropped client-side.
 */
export const CONTACT_FORM_HONEYPOT_NAME = "website";

/**
 * Minimum seconds between form mount and submit for the submission to
 * be trusted. Submissions faster than this are treated as bots and
 * silently dropped (no request is sent).
 */
export const CONTACT_FORM_MIN_SECONDS_BEFORE_SUBMIT = 3;

/** Published privacy policy (copy of docs/privacy.md). */
export const CONTACT_FORM_PRIVACY_HREF =
  "https://github.com/ido-bata/ido-bata.github.io/blob/main/docs/privacy.md";

/** User-facing form messages (per language). */
export type ContactFormMessages = {
  /** Shown before any submit attempt. */
  idle: string;
  /** After a successful POST (2xx). */
  success: string;
  /** After a network error or a non-2xx response. */
  error: string;
  /** Announced when validation errors are present. */
  invalid: string;
  nameRequired: string;
  nameTooLong: string;
  emailRequired: string;
  emailInvalid: string;
  emailTooLong: string;
  messageRequired: string;
  messageTooLong: string;
};

/** Copy for the no-endpoint fallback section (per language). */
export type ContactFormFallbackCopy = {
  /** Explanation shown instead of the form. Honest by design. */
  note: string;
  discordTitle: string;
  discordDescription: string;
  discordCta: string;
  /** Shown when NEXT_PUBLIC_DISCORD_INVITE is also unset. */
  discordPending: string;
  issuesTitle: string;
  issuesDescription: string;
  issuesCta: string;
};

/**
 * All visitor-facing contact-form copy for one language. The Japanese
 * instance is `CONTACT_FORM`; the English mirror is `CONTACT_FORM_EN`
 * in `src/content/i18n/contact.en.ts`.
 */
export type ContactFormCopy = {
  /** Form legend. */
  title: string;
  /** Submit button label, idle and in-flight. */
  submitLabel: string;
  submittingLabel: string;
  /** Visible labels keyed by the canonical field name. */
  fieldLabels: Record<ContactFormField["name"], string>;
  /** Honeypot label (visually hidden). */
  honeypotLabel: string;
  messages: ContactFormMessages;
  privacyLabel: string;
  fallback: ContactFormFallbackCopy;
};

/** Japanese copy (source of truth for the /contact page). */
export const CONTACT_FORM: ContactFormCopy = {
  title: "お問い合わせフォーム",
  submitLabel: "送信",
  submittingLabel: "送信中…",
  fieldLabels: {
    name: "お名前",
    email: "メールアドレス",
    message: "お問い合わせ内容",
  },
  honeypotLabel: "入力しないでください",
  messages: {
    idle: "フォームからも送信できますが、確実なのは上記の Discord サーバと GitHub Issues です。",
    success: "送信を受け付けました。返信をお待ちください。",
    error:
      "送信に失敗しました。時間をおいて再度お試しください。緊急の場合は Discord サーバをご利用ください。",
    invalid: "入力内容を確認してください。",
    nameRequired: "お名前を入力してください。",
    nameTooLong: "お名前は100文字以内で入力してください。",
    emailRequired: "メールアドレスを入力してください。",
    emailInvalid: "メールアドレスの形式が正しくありません。",
    emailTooLong: "メールアドレスは254文字以内で入力してください。",
    messageRequired: "お問い合わせ内容を入力してください。",
    messageTooLong: "お問い合わせ内容は5000文字以内で入力してください。",
  },
  privacyLabel: "プライバシーポリシー",
  fallback: {
    note: "フォームからの送信は現在のデプロイでは設定されていません。お手数ですが、下記の窓口をご利用ください。",
    discordTitle: "Discord サーバ",
    discordDescription: "質問・相談は Discord が最も確実です。",
    discordCta: "Discord サーバに参加",
    discordPending: "招待リンクは準備中です。",
    issuesTitle: "GitHub Issues",
    issuesDescription:
      "サイトやプロジェクトの不具合・改善提案は、公開の場で Issue として共有できます。",
    issuesCta: "Issues を開く",
  },
};
