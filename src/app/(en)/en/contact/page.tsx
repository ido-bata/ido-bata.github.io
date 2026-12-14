import type { Metadata } from "next";
import { css, cx } from "@/styled-system/css";
import { container, section, stack } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { DiscordIcon } from "@/components/ui/DiscordIcon";
import { DISCORD_INVITE, CONTACT_FORM_ENDPOINT } from "@/lib/env";
import { CONTACT_FORM_EN } from "@/content/i18n/contact.en";
import { ContactForm } from "@/app/(site)/contact/ContactForm";
import { englishPageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "How to reach the ido-bata community. The Discord server is the primary channel; site and project issues are also accepted on GitHub Issues.",
  alternates: englishPageAlternates("/contact"),
};

/**
 * /en/contact — mirrors the Japanese /contact (single source: Discord
 * primary → GitHub Issues → form). The form renders only when
 * `NEXT_PUBLIC_CONTACT_FORM_ENDPOINT` is configured at build time.
 */
export default function ContactPageEn() {
  const endpoint = CONTACT_FORM_ENDPOINT;

  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb items={[{ href: "/en/", label: "Home" }, { label: "Contact" }]} />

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
          Contact
        </h1>
        <p
          className={css({
            fontSize: "md",
            color: "fg.muted",
            lineHeight: "relaxed",
            maxW: "48ch",
          })}
        >
          The Discord server is the primary channel for questions, consultation and introductions.
          Site and project issues are also accepted on GitHub Issues.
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
              {CONTACT_FORM_EN.channelCta.discord}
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
              {CONTACT_FORM_EN.channelCta.issues}
            </a>
          </li>
        </ul>

        {endpoint ? (
          <div className={cx(stack({ gap: 4 }), css({ maxW: "640px" }))}>
            <h2 className={css({ fontSize: "lg", fontWeight: "bold", color: "fg" })}>
              {CONTACT_FORM_EN.title}
            </h2>
            <ContactForm endpoint={endpoint} copy={CONTACT_FORM_EN} />
          </div>
        ) : null}
      </section>
    </main>
  );
}
