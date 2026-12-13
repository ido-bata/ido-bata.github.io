/**
 * English translations for the /contact page (Issue #23).
 *
 * Mirrors `src/content/contact.ts`:
 *   - `CONTACT_CHANNELS_EN` — visitor-facing copy of the channel cards,
 *     keyed by `ContactChannel.id`.
 *   - `CONTACT_FORM_EN` — the `ContactFormCopy` instance consumed by
 *     `ContactForm` / `ContactFormFallback` via their `copy` prop.
 *
 * Field names, ids, the honeypot name and the privacy URL stay in the
 * canonical data file — the form service receives identical field names
 * from /contact and /en/contact. Only visitor-facing prose lives here.
 * The completeness test (`translations.test.ts`) fails if the lists
 * drift apart.
 */

import { CONTACT_CHANNELS, CONTACT_FORM_FIELDS, type ContactFormCopy } from "../contact";

export const CONTACT_CHANNELS_EN: Readonly<Record<string, { title: string; description: string }>> =
  {
    discord: {
      title: "Discord server",
      description:
        "Discord is the primary channel for questions, consultation and joining. The operator and members answer directly.",
    },
    "github-issues": {
      title: "GitHub Issues",
      description:
        "Bugs and improvement proposals for the site or the projects can be shared publicly as Issues.",
    },
  };

/** English mirror of `CONTACT_FORM` (same shape, English copy). */
export const CONTACT_FORM_EN: ContactFormCopy = {
  title: "Contact form",
  submitLabel: "Send",
  submittingLabel: "Sending…",
  fieldLabels: {
    name: "Name",
    email: "Email address",
    message: "Message",
  },
  honeypotLabel: "Do not fill in",
  messages: {
    idle: "You can also send this form, but the Discord server and GitHub Issues above are the more reliable routes.",
    success: "Your message was sent. Please wait for a reply.",
    error: "Sending failed. Please try again later; if it is urgent, use the Discord server.",
    invalid: "Please check the entered fields.",
    nameRequired: "Please enter your name.",
    nameTooLong: "Please keep your name within 100 characters.",
    emailRequired: "Please enter your email address.",
    emailInvalid: "The email address format is not valid.",
    emailTooLong: "Please keep the email address within 254 characters.",
    messageRequired: "Please enter your message.",
    messageTooLong: "Please keep your message within 5000 characters.",
  },
  privacyLabel: "Privacy policy",
  fallback: {
    note: "Form submissions are not configured in the current deployment. Please use the channels below instead.",
    discordTitle: "Discord server",
    discordDescription: "Discord is the most reliable place for questions and consultation.",
    discordCta: "Join the Discord server",
    discordPending: "The invite link is not ready yet.",
    issuesTitle: "GitHub Issues",
    issuesDescription:
      "Bugs and improvement proposals for the site or the projects can be shared publicly as Issues.",
    issuesCta: "Open Issues",
  },
};

/** Sanity check used by the unit tests (throws on any drift). */
export function assertContactTranslationsComplete(): void {
  for (const channel of CONTACT_CHANNELS) {
    if (!CONTACT_CHANNELS_EN[channel.id]) {
      throw new Error(`Missing English copy for contact channel: ${channel.id}`);
    }
  }
  for (const field of CONTACT_FORM_FIELDS) {
    if (!CONTACT_FORM_EN.fieldLabels[field.name]) {
      throw new Error(`Missing English label for contact form field: ${field.name}`);
    }
  }
}
