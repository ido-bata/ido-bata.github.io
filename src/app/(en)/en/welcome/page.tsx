import type { Metadata } from "next";
import Link from "next/link";
import { css, cx } from "@/styled-system/css";
import { container, section, stack } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { DiscordJoinButton } from "@/components/DiscordJoinButton";
import { DISCORD_INVITE } from "@/lib/env";
import { englishPageAlternates } from "@/lib/i18n";
import { START_GUIDE, RELATED_LINKS } from "@/content/welcome";
import { CHANNEL_CATEGORY_LABELS_EN } from "@/content/i18n/channels.en";
import { RELATED_LINKS_EN, START_GUIDE_BODIES_EN } from "@/content/i18n/welcome.en";

export const metadata: Metadata = {
  title: "Getting started",
  description: "How to join the ido-bata Discord server. (English version of /welcome)",
  alternates: englishPageAlternates("/welcome"),
};

const ledeParagraph = css({
  fontSize: { base: "md", md: "lg" },
  color: "fg.muted",
  lineHeight: "relaxed",
});

/** Ja path → en twin (the RELATED_LINKS hrefs stay canonical in welcome.ts). */
function toEnHref(jaHref: string): string {
  return `/en${jaHref}`;
}

/**
 * English twin of the Japanese `/welcome` page (Issue #23, redesign spec
 * §3 / issue #173).
 *
 * Layout mirrors `src/app/(site)/welcome/page.tsx`; the copy comes from
 * the `welcome.en.ts` translations of the canonical content in
 * `src/content/welcome.ts` — nothing invented. Category names use the
 * same English labels as the /en/channels page; link targets point at
 * the en twins of the referenced pages.
 */
export default function WelcomePageEn() {
  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb items={[{ href: "/en/", label: "Home" }, { label: "Getting started" }]} />

      <section aria-labelledby="welcome-heading" className={cx(section({ variant: "flow" }))}>
        <p
          className={css({
            fontSize: "xs",
            fontWeight: "medium",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "fg.muted",
          })}
        >
          Welcome
        </p>
        <h1
          id="welcome-heading"
          className={css({
            fontSize: { base: "3xl", md: "4xl" },
            fontWeight: "bold",
            lineHeight: "tight",
            letterSpacing: "-0.02em",
            color: "fg.DEFAULT",
          })}
        >
          Joining ido-bata
        </h1>
        <p className={cx(ledeParagraph, css({ maxW: "52ch" }))}>
          ido-bata is a Discord server where creators and engineers move their making and
          development forward.
        </p>
        {DISCORD_INVITE ? (
          <div className={css({ display: "flex", gap: "3", flexWrap: "wrap" })}>
            <DiscordJoinButton href={DISCORD_INVITE} size="lg" />
          </div>
        ) : null}
      </section>

      <section aria-labelledby="welcome-steps-heading" className={cx(section({ variant: "flow" }))}>
        <h2
          id="welcome-steps-heading"
          className={css({
            fontSize: { base: "xl", md: "2xl" },
            fontWeight: "semibold",
            color: "fg.DEFAULT",
            letterSpacing: "-0.01em",
          })}
        >
          How to join
        </h2>
        <p
          className={css({
            fontSize: "md",
            color: "fg.muted",
            lineHeight: "relaxed",
            maxW: "52ch",
          })}
        >
          After joining, pick the roles for your interests and tools, and start from the channels
          you need.
        </p>
        <ol
          className={cx(
            stack({ gap: 3 }),
            css({ listStyle: "none", margin: 0, padding: 0, maxW: "64ch" }),
          )}
        >
          {START_GUIDE.map((item, index) => (
            <li
              key={item.category}
              className={css({
                display: "flex",
                gap: "3",
                alignItems: "baseline",
                borderTop: "1px solid",
                borderColor: "border.hairline",
                paddingTop: "3",
              })}
            >
              <span
                aria-hidden="true"
                className={css({ fontSize: "sm", fontFamily: "mono", color: "fg.subtle" })}
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className={css({ fontSize: "md", lineHeight: "relaxed", color: "fg.DEFAULT" })}>
                <span
                  className={css({
                    fontWeight: "semibold",
                    display: "block",
                    mb: "1",
                  })}
                >
                  {CHANNEL_CATEGORY_LABELS_EN[item.category]}
                </span>
                <span className={css({ fontSize: "sm", color: "fg.muted" })}>
                  {START_GUIDE_BODIES_EN[item.category]}
                </span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section
        aria-labelledby="welcome-related-heading"
        className={cx(section({ variant: "flow" }))}
      >
        <h2
          id="welcome-related-heading"
          className={css({
            fontSize: { base: "xl", md: "2xl" },
            fontWeight: "semibold",
            color: "fg.DEFAULT",
            letterSpacing: "-0.01em",
          })}
        >
          Related pages
        </h2>
        <ul
          className={cx(
            stack({ gap: 1 }),
            css({ listStyle: "none", margin: 0, padding: 0, maxW: "64ch" }),
          )}
        >
          {RELATED_LINKS.map((related) => {
            const link = RELATED_LINKS_EN[related.href]!;
            return (
              <li key={related.href}>
                <Link
                  href={toEnHref(related.href)}
                  className={css({
                    display: "flex",
                    flexDirection: { base: "column", md: "row" },
                    gap: { base: "1", md: "4" },
                    alignItems: { md: "baseline" },
                    paddingY: "2.5",
                    color: "fg.DEFAULT",
                    textDecoration: "none",
                    _hover: { color: "accent.DEFAULT" },
                    _focusVisible: {
                      outlineWidth: "2px",
                      outlineStyle: "solid",
                      outlineColor: "accent",
                      outlineOffset: "2px",
                    },
                  })}
                >
                  <span className={css({ fontSize: "md", fontWeight: "semibold" })}>
                    {link.label}
                  </span>
                  <span
                    className={css({
                      fontSize: "sm",
                      color: "fg.muted",
                      lineHeight: "relaxed",
                    })}
                  >
                    {link.hint}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </main>
  );
}
