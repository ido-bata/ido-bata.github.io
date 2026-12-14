import type { Metadata } from "next";
import { css, cx } from "@/styled-system/css";
import { cluster, container, section, stack } from "@/styles/recipes";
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

const actionRow = css({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  columnGap: "4",
  rowGap: "1",
});

const actionNote = css({
  fontSize: "sm",
  color: "fg.muted",
});

/**
 * /contact — contact channels (redesign spec §6.4, issue #173).
 *
 * Each channel is one row: the action (natural width, not a stretched
 * pill) plus a short supplement that says what the channel is for —
 * the actions carry the labels, no paragraph repeats them.
 *
 * The form renders only when `NEXT_PUBLIC_CONTACT_FORM_ENDPOINT` is
 * configured at build time; when it is unset the page shows the
 * channel rows only. No third-party call is ever made in the unset
 * mode.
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

        <div className={cx(stack({ gap: 3 }), css({ width: "100%" }))}>
          <div className={actionRow}>
            <a
              href={DISCORD_INVITE}
              className={css({
                display: "inline-flex",
                alignItems: "center",
                gap: "3",
                height: "12",
                paddingX: "5",
                borderRadius: "full",
                bg: "accent",
                color: "accent.fg",
                fontWeight: "medium",
                textDecoration: "none",
                whiteSpace: "nowrap",
                _hover: { bg: "accent.700" },
              })}
            >
              <DiscordIcon size={20} />
              {CONTACT_FORM.channelCta.discord}
            </a>
            <p className={actionNote}>ご質問・ご相談・参加のご挨拶</p>
          </div>

          <div className={actionRow}>
            <a
              href="https://github.com/ido-bata/ido-bata.github.io/issues"
              className={css({
                display: "inline-flex",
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
                whiteSpace: "nowrap",
                _hover: { bg: "bg.subtle" },
              })}
            >
              {CONTACT_FORM.channelCta.issues}
            </a>
            <p className={actionNote}>サイト・プロジェクトの不具合報告</p>
          </div>
        </div>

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
