import type { Metadata } from "next";
import Link from "next/link";
import { css, cx } from "@/styled-system/css";
import { cluster, container, grid, section, stack } from "@/styles/recipes";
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
 * English twin of the Japanese `/welcome` page (Issue #23).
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
        <div className={cx(grid({ cols: 12, gap: 6 }))}>
          <div className={cx(stack({ gap: 5 }), css({ gridColumn: { base: "1", md: "span 7" } }))}>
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
            <div className={cx(stack({ gap: 4 }), css({ maxW: "52ch" }))}>
              <p className={ledeParagraph}>
                ido-bata is a Discord server where creators and engineers move their making and
                development forward. It is used for speciality discussions, sharing works in
                progress, and keeping a record of ongoing work.
              </p>
              <p className={ledeParagraph}>
                After joining, pick the roles for your interests and tools, and start from the
                channels you need.
              </p>
            </div>
            {DISCORD_INVITE ? (
              <div className={cx(cluster({ gap: 3 }))}>
                <DiscordJoinButton href={DISCORD_INVITE} size="lg" />
              </div>
            ) : null}
          </div>

          <aside
            aria-labelledby="getting-started-heading"
            className={cx(
              stack({ gap: 4 }),
              css({
                gridColumn: { base: "1", md: "span 5" },
                bg: "bg.subtle",
                borderRadius: "lg",
                padding: { base: "5", md: "6" },
                border: "1px solid",
                borderColor: "border.subtle",
                alignSelf: "stretch",
              }),
            )}
          >
            <h2
              id="getting-started-heading"
              className={css({
                fontSize: "lg",
                fontWeight: "semibold",
                color: "fg.DEFAULT",
              })}
            >
              Once you have joined
            </h2>
            <ul
              className={cx(stack({ gap: 3 }), css({ listStyle: "none", margin: 0, padding: 0 }))}
            >
              {START_GUIDE.map((item) => (
                <li
                  key={item.category}
                  className={css({
                    fontSize: "sm",
                    lineHeight: "relaxed",
                    color: "fg.muted",
                  })}
                >
                  <span
                    className={css({
                      fontWeight: "semibold",
                      color: "fg.DEFAULT",
                      display: "block",
                      mb: "1",
                    })}
                  >
                    {CHANNEL_CATEGORY_LABELS_EN[item.category]}
                  </span>
                  {START_GUIDE_BODIES_EN[item.category]}
                </li>
              ))}
            </ul>
          </aside>
        </div>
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
            grid({ cols: 2, gap: 4 }),
            css({ listStyle: "none", margin: 0, padding: 0 }),
          )}
        >
          {RELATED_LINKS.map((related) => {
            const link = RELATED_LINKS_EN[related.href]!;
            return (
              <li key={related.href}>
                <Link
                  href={toEnHref(related.href)}
                  className={cx(
                    stack({ gap: 2 }),
                    css({
                      p: "5",
                      borderRadius: "lg",
                      border: "1px solid",
                      borderColor: "border",
                      bg: "bg.canvas",
                      color: "fg.DEFAULT",
                      height: "100%",
                      textDecoration: "none",
                      _hover: { bg: "bg.subtle", borderColor: "border.strong" },
                      _focusVisible: {
                        outlineWidth: "2px",
                        outlineStyle: "solid",
                        outlineColor: "accent",
                        outlineOffset: "2px",
                      },
                    }),
                  )}
                >
                  <span className={css({ fontSize: "md", fontWeight: "semibold" })}>
                    {link.label}
                  </span>
                  <span
                    className={css({
                      fontSize: "sm",
                      fontWeight: "normal",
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
