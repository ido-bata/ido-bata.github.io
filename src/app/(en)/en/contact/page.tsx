import type { Metadata } from "next";
import { css, cx } from "@/styled-system/css";
import { container, section, stack } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { DiscordIcon } from "@/components/ui/DiscordIcon";
import { DISCORD_INVITE, CONTACT_FORM_ENDPOINT } from "@/lib/env";
import { CONTACT_CHANNELS } from "@/content/contact";
import { CONTACT_CHANNELS_EN, CONTACT_FORM_EN } from "@/content/i18n/contact.en";
import { ContactForm } from "@/app/(site)/contact/ContactForm";
import { englishPageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "How to reach the ido-bata community. The Discord server is the primary channel; site and project issues are also accepted on GitHub Issues.",
  alternates: englishPageAlternates("/contact"),
};

/**
 * English twin of the Japanese `/contact` page (Issue #23, redesign spec
 * §6.4 / issue #173).
 *
 * The body is the single source: Discord (primary) → GitHub Issues →
 * form. The form renders only when `NEXT_PUBLIC_CONTACT_FORM_ENDPOINT`
 * is configured at build time; when it is unset the page shows the
 * channel cards only. The static-safe boundary and the form are shared
 * with the Japanese page: the same `ContactForm` component runs here,
 * fed the English `ContactFormCopy` (`CONTACT_FORM_EN`). Field names /
 * ids / the honeypot stay canonical, so the form service receives
 * identical payloads from both locales.
 */
export default function ContactPageEn() {
  const invite = DISCORD_INVITE;
  const endpoint = CONTACT_FORM_ENDPOINT;

  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb items={[{ href: "/en/", label: "Home" }, { label: "Contact" }]} />

      <section aria-labelledby="contact-heading" className={cx(section({ variant: "flow" }))}>
        <p
          className={css({
            fontSize: "xs",
            fontWeight: "medium",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "fg.muted",
          })}
        >
          Contact
        </p>
        <h1
          id="contact-heading"
          className={css({
            fontSize: { base: "3xl", md: "4xl" },
            fontWeight: "bold",
            lineHeight: "tight",
            letterSpacing: "-0.02em",
            color: "fg.DEFAULT",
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
          Bugs and improvement proposals for the site or the projects are also accepted on GitHub
          Issues.
        </p>
      </section>

      <section aria-label="Contact channels" className={cx(section({ variant: "flow" }))}>
        <ul
          className={cx(
            css({
              display: "grid",
              gap: "5",
              gridTemplateColumns: { base: "1fr", md: "repeat(2, 1fr)" },
              listStyle: "none",
              padding: 0,
              margin: 0,
            }),
          )}
        >
          {CONTACT_CHANNELS.map((channel) => {
            const copy = CONTACT_CHANNELS_EN[channel.id];
            const href = channel.id === "discord" ? invite : channel.href;
            return (
              <li
                key={channel.id}
                className={cx(
                  stack({ gap: 2 }),
                  css({
                    bg: "bg.subtle",
                    borderRadius: "lg",
                    padding: { base: "5", md: "6" },
                    gridColumn: channel.primary ? { base: "1", md: "span 2" } : undefined,
                  }),
                )}
              >
                <h2
                  className={css({
                    display: "flex",
                    alignItems: "center",
                    gap: "2",
                    fontSize: "lg",
                    fontWeight: "bold",
                    color: "fg.DEFAULT",
                  })}
                >
                  {channel.id === "discord" ? <DiscordIcon size={20} /> : null}
                  {copy?.title ?? channel.title}
                  {channel.primary ? (
                    <span
                      className={css({
                        fontSize: "xs",
                        fontWeight: "medium",
                        paddingX: "2",
                        paddingY: "0.5",
                        borderRadius: "full",
                        bg: "accent.DEFAULT",
                        color: "accent.fg",
                      })}
                    >
                      Primary
                    </span>
                  ) : null}
                </h2>
                <p
                  className={css({
                    fontSize: "md",
                    color: "fg.muted",
                    lineHeight: "relaxed",
                    margin: 0,
                  })}
                >
                  {copy?.description ?? channel.description}
                </p>
                {href ? (
                  <div className={css({ marginTop: "2" })}>
                    {channel.id === "discord" ? (
                      <a
                        href={href}
                        className={css({
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "2",
                          height: "10",
                          paddingX: "4",
                          fontSize: "sm",
                          fontWeight: "medium",
                          borderRadius: "full",
                          bg: "accent.DEFAULT",
                          color: "accent.fg",
                          textDecoration: "none",
                          _hover: { bg: "accent.700" },
                        })}
                      >
                        <DiscordIcon size={16} />
                        {CONTACT_FORM_EN.channelCta.discord}
                      </a>
                    ) : (
                      <a
                        href={href}
                        className={css({
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "2",
                          height: "10",
                          paddingX: "4",
                          fontSize: "sm",
                          fontWeight: "medium",
                          borderRadius: "full",
                          bg: "bg.canvas",
                          color: "fg.DEFAULT",
                          border: "1px solid",
                          borderColor: "border",
                          textDecoration: "none",
                          _hover: { bg: "bg.muted" },
                        })}
                      >
                        {CONTACT_FORM_EN.channelCta.issues}
                      </a>
                    )}
                  </div>
                ) : (
                  <p className={css({ fontSize: "sm", color: "fg.subtle", margin: 0 })}>
                    {CONTACT_FORM_EN.channelCta.discordPending}
                  </p>
                )}
              </li>
            );
          })}
        </ul>

        {endpoint ? (
          <div className={cx(stack({ gap: 4 }), css({ maxWidth: "640px" }))}>
            <h2 className={css({ fontSize: "lg", fontWeight: "bold", color: "fg.DEFAULT" })}>
              {CONTACT_FORM_EN.title}
            </h2>
            <ContactForm endpoint={endpoint} copy={CONTACT_FORM_EN} />
          </div>
        ) : null}
      </section>
    </main>
  );
}
