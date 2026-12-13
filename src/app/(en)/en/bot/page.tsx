import type { Metadata } from "next";
import { css, cx } from "@/styled-system/css";
import { container, grid, section, stack } from "@/styles/recipes";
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
 * Layout mirrors `src/app/(site)/bot/page.tsx`. `BOTS` lists only bots
 * whose features are verified against the bot's own repository — the en
 * page translates that verified copy (`BOT_COPY_EN`) and never invents
 * a bot, a feature or an invite URL. Bot names are proper nouns and
 * stay verbatim.
 */
export default function BotPageEn() {
  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb items={[{ href: "/en/", label: "Home" }, { label: BOT_PAGE_EN.breadcrumb }]} />

      <section aria-labelledby="bot-heading" className={cx(section({ variant: "flow" }))}>
        <div className={cx(grid({ cols: 12, gap: 6 }))}>
          <div className={cx(stack({ gap: 4 }), css({ gridColumn: { base: "1", md: "span 7" } }))}>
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

          <aside
            aria-label="Page information"
            className={cx(
              stack({ gap: 3 }),
              css({
                gridColumn: { base: "1", md: "span 5" },
                bg: "bg.subtle",
                borderRadius: "lg",
                padding: { base: "5", md: "6" },
              }),
            )}
          >
            <p
              className={css({
                fontSize: "xs",
                fontWeight: "medium",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "fg.subtle",
              })}
            >
              {BOT_PAGE_EN.pageInfo.heading}
            </p>
            <dl
              className={css({
                display: "grid",
                gridTemplateColumns: "auto 1fr",
                columnGap: "4",
                rowGap: "3",
                margin: 0,
                fontSize: "sm",
              })}
            >
              <dt className={css({ color: "fg.muted" })}>{BOT_PAGE_EN.pageInfo.listedCount}</dt>
              <dd className={css({ color: "fg.DEFAULT", margin: 0 })}>{BOTS.length}</dd>
              <dt className={css({ color: "fg.muted" })}>{BOT_PAGE_EN.pageInfo.source}</dt>
              <dd className={css({ color: "fg.DEFAULT", margin: 0 })}>
                {BOT_PAGE_EN.pageInfo.sourceValue}
              </dd>
            </dl>
          </aside>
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
                    padding: { base: "5", md: "6" },
                  }),
                )}
              >
                <div className={cx(stack({ gap: 1 }))}>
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
                </div>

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

                <h3
                  className={css({
                    fontSize: "sm",
                    fontWeight: "medium",
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    color: "fg.subtle",
                  })}
                >
                  {BOT_PAGE_EN.recommendedUseHeading}
                </h3>
                <p
                  className={css({
                    fontSize: "md",
                    color: "fg.muted",
                    lineHeight: "relaxed",
                    margin: 0,
                  })}
                >
                  {copy.recommendedUse}
                </p>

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
