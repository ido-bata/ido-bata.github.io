import type { Metadata } from "next";
import { css, cx } from "@/styled-system/css";
import { container, section, stack } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { DiscordIcon } from "@/components/ui/DiscordIcon";
import { DISCORD_INVITE, CONTACT_FORM_ENDPOINT } from "@/lib/env";
import { CONTACT_FORM } from "@/content/contact";
import { ContactForm } from "./ContactForm";
import { japanesePageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  alternates: japanesePageAlternates("/contact"),
  title: "お問い合わせ",
  description:
    "ido-bata コミュニティへのお問い合わせ。Discord サーバが基本の窓口です。サイトやプロジェクトに関する不具合は GitHub Issues でも受け付けています。",
};

/**
 * /contact — contact channels (redesign spec §6.4, issue #173).
 *
 * The body is the single source: Discord (primary) → GitHub Issues →
 * form. The form renders only when `NEXT_PUBLIC_CONTACT_FORM_ENDPOINT`
 * is configured at build time; when it is unset the page shows the
 * channel rows only — the former fallback card list (which repeated
 * the same links a second time) was removed. No third-party call is
 * ever made in the unset mode.
 *
 * Static-safe boundary (spec `docs/spec/site-expansion-0-6-0.md` §B2,
 * issue #43): activating the form is purely a deployment-env change,
 * never a code change.
 */
export default function ContactPage() {
  const endpoint = CONTACT_FORM_ENDPOINT;

  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb items={[{ href: "/", label: "ホーム" }, { label: "お問い合わせ" }]} />

      <section aria-labelledby="contact-heading" className={cx(section({ variant: "flow" }))}>
        <h1
          id="contact-heading"
          className={css({
            fontSize: { base: "3xl", md: "4xl" },
            fontWeight: "bold",
            lineHeight: "tight",
            letterSpacing: "-0.02em",
            color: "fg",
          })}
        >
          お問い合わせ
        </h1>
        <p
          className={css({
            fontSize: "md",
            color: "fg.muted",
            lineHeight: "relaxed",
            maxW: "48ch",
          })}
        >
          ご質問・ご相談・参加のご挨拶は、Discord
          サーバが基本の窓口です。サイトやプロジェクトに関する不具合は GitHub Issues
          でも受け付けています。
        </p>

        <ul
          className={cx(
            css({
              display: "grid",
              gap: "4",
              gridTemplateColumns: { base: "1fr", md: "repeat(2, 1fr)" },
              listStyle: "none",
              margin: 0,
              padding: 0,
              width: "100%",
            }),
          )}
        >
          <li>
            <a
              href={DISCORD_INVITE}
              className={css({
                display: "flex",
                alignItems: "center",
                gap: "3",
                height: "12",
                paddingX: "5",
                borderRadius: "full",
                bg: "accent",
                color: "accent.fg",
                fontWeight: "medium",
                textDecoration: "none",
                _hover: { bg: "accent.700" },
              })}
            >
              <DiscordIcon size={20} />
              {CONTACT_FORM.channelCta.discord}
            </a>
          </li>
          <li>
            <a
              href="https://github.com/ido-bata/ido-bata.github.io/issues"
              className={css({
                display: "flex",
                alignItems: "center",
                height: "12",
                paddingX: "5",
                borderRadius: "full",
                bg: "bg.canvas",
                color: "fg",
                border: "1px solid",
                borderColor: "border",
                fontWeight: "medium",
                textDecoration: "none",
                _hover: { bg: "bg.subtle" },
              })}
            >
              {CONTACT_FORM.channelCta.issues}
            </a>
          </li>
        </ul>

        {endpoint ? (
          <div className={cx(stack({ gap: 4 }), css({ maxW: "640px" }))}>
            <h2 className={css({ fontSize: "lg", fontWeight: "bold", color: "fg" })}>
              {CONTACT_FORM.title}
            </h2>
            <ContactForm endpoint={endpoint} />
          </div>
        ) : null}
      </section>
    </main>
  );
}
