import type { Metadata } from "next";
import { css, cx } from "@/styled-system/css";
import { container, section, stack } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { BOTS } from "@/content/bots";
import { BOT_COPY_EN, BOT_PAGE_EN } from "@/content/i18n/bot.en";
import { englishPageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: BOT_PAGE_EN.title,
  description: BOT_PAGE_EN.description,
  alternates: englishPageAlternates("/bot"),
};

/**
 * English twin of the Japanese `/bot` page (Issue #23).
 *
 * One viewport (spec §6.1): each bot is name + what it does + feature
 * list + repository link. The former page-information rail and the
 * recommended-use section are removed.
 */
export default function BotPageEn() {
  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb items={[{ href: "/en/", label: "Home" }, { label: BOT_PAGE_EN.breadcrumb }]} />

      <section aria-labelledby="bot-heading" className={cx(section({ variant: "flow" }))}>
        <div className={cx(stack({ gap: 4 }))}>
          <p
            className={css({
              fontSize: "xs",
              fontWeight: "medium",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "fg.muted",
            })}
          >
            Bots
          </p>
          <h1
            id="bot-heading"
            className={css({
              fontSize: { base: "3xl", md: "4xl" },
              fontWeight: "bold",
              lineHeight: "tight",
              letterSpacing: "-0.02em",
              color: "fg.DEFAULT",
            })}
          >
            {BOT_PAGE_EN.title}
          </h1>
          <p
            className={css({
              fontSize: "md",
              color: "fg.muted",
              lineHeight: "relaxed",
              maxW: "48ch",
            })}
          >
            {BOT_PAGE_EN.lede}
          </p>
        </div>
      </section>

      <section aria-label={BOT_PAGE_EN.listAriaLabel} className={cx(section({ variant: "flow" }))}>
        <ul
          className={cx(
            css({
              display: "flex",
              flexDirection: "column",
              gap: "6",
              listStyle: "none",
              padding: 0,
              margin: 0,
            }),
          )}
        >
          {BOTS.map((bot) => {
            const copy = BOT_COPY_EN[bot.name];
            return (
              <li
                key={bot.name}
                className={cx(
                  stack({ gap: 3 }),
                  css({
                    bg: "bg.subtle",
                    borderRadius: "lg",
                    padding: { base: "4", md: "5" },
                  }),
                )}
              >
                <h2 className={css({ fontSize: "lg", fontWeight: "bold", color: "fg.DEFAULT" })}>
                  {bot.name}
                </h2>
                <p
                  className={css({
                    fontSize: "md",
                    color: "fg.muted",
                    lineHeight: "relaxed",
                    margin: 0,
                  })}
                >
                  {copy.description}
                </p>

                <h3
                  className={css({
                    fontSize: "sm",
                    fontWeight: "medium",
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    color: "fg.subtle",
                  })}
                >
                  {BOT_PAGE_EN.featuresHeading}
                </h3>
                <ul
                  className={css({
                    display: "flex",
                    flexDirection: "column",
                    gap: "2",
                    margin: 0,
                    paddingLeft: "5",
                    fontSize: "md",
                    color: "fg.muted",
                    lineHeight: "relaxed",
                  })}
                >
                  {copy.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>

                <div
                  className={cx(
                    css({ display: "flex", flexWrap: "wrap", gap: "3", marginTop: "2" }),
                  )}
                >
                  <a
                    href={bot.repositoryUrl}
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
                      _hover: { bg: "bg.subtle" },
                    })}
                  >
                    <MaterialIcon name="code" size={16} />
                    {BOT_PAGE_EN.repositoryLink}
                  </a>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </main>
  );
}
