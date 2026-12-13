import type { Metadata } from "next";
import { css, cx } from "@/styled-system/css";
import { container, grid, section, stack } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { DiscordJoinButton } from "@/components/DiscordJoinButton";
import { QaBot } from "@/components/qa";
import { DISCORD_INVITE } from "@/lib/env";
import { FAQ_ITEMS_EN } from "@/content/i18n/faq.en";
import { englishPageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Frequently asked questions about the ido-bata community. (English version of /faq)",
  alternates: englishPageAlternates("/faq"),
};

/**
 * English twin of the Japanese `/faq` page (Issue #23).
 *
 * Layout mirrors the Japanese page; the Q&A comes from `FAQ_ITEMS_EN`
 * (a translation of `FAQ_ITEMS`). Answer paragraphs that reference
 * Japanese-only pages (Idobata Time) keep their facts but do not link
 * into a Japanese page from the English tree.
 */
export default function FaqPageEn() {
  const invite = DISCORD_INVITE;

  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb items={[{ href: "/en/", label: "Home" }, { label: "FAQ" }]} />

      <section aria-labelledby="faq-heading" className={cx(section({ variant: "flow" }))}>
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
              FAQ
            </p>
            <h1
              id="faq-heading"
              className={css({
                fontSize: { base: "3xl", md: "4xl" },
                fontWeight: "bold",
                lineHeight: "tight",
                letterSpacing: "-0.02em",
                color: "fg.DEFAULT",
              })}
            >
              Frequently asked questions
            </h1>
            <p
              className={css({
                fontSize: "md",
                color: "fg.muted",
                lineHeight: "relaxed",
                maxW: "48ch",
              })}
            >
              Questions and answers that come up often, from the operations side and from members
              alike — how the community is run, the server rules, how to join, and more. New Q&amp;A
              entries are added once they have been settled in the day-to-day running of the server.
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
                border: "1px solid",
                borderColor: "border.subtle",
                alignSelf: "stretch",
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
              Page information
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
              <dt className={css({ color: "fg.muted" })}>Entries</dt>
              <dd className={css({ color: "fg.DEFAULT", margin: 0 })}>{FAQ_ITEMS_EN.length}</dd>
              <dt className={css({ color: "fg.muted" })}>Order</dt>
              <dd className={css({ color: "fg.DEFAULT", margin: 0 })}>
                Questions before joining first
              </dd>
            </dl>
          </aside>
        </div>
      </section>

      {/* Site Q&A (Issue #57 / ADR-0005 interim contract). The default
          build answers from the local in-browser index only — nothing is
          transmitted anywhere. */}
      <QaBot />

      {FAQ_ITEMS_EN.length === 0 ? (
        <section className={cx(section({ variant: "tight" }))}>
          <p
            className={css({
              fontSize: "md",
              color: "fg.muted",
              lineHeight: "relaxed",
            })}
          >
            No questions have been added yet.
          </p>
        </section>
      ) : (
        <section className={cx(section({ variant: "tight" }))}>
          <Accordion
            multiple
            collapsible
            defaultValue={[FAQ_ITEMS_EN[0]?.id].filter(Boolean) as string[]}
            className={cx(css({ width: "100%" }))}
          >
            {FAQ_ITEMS_EN.map((faq) => (
              <AccordionItem key={faq.id} id={faq.id} question={faq.question}>
                {faq.answer.map((paragraph) => (
                  <p key={paragraph} className={css({ fontSize: "md", lineHeight: "relaxed" })}>
                    {paragraph}
                  </p>
                ))}
              </AccordionItem>
            ))}
          </Accordion>
        </section>
      )}

      {invite ? (
        <section className={cx(section({ variant: "prose" }))}>
          <div className={cx(stack({ gap: 4 }))}>
            <p
              className={css({
                fontSize: "md",
                color: "fg.muted",
                lineHeight: "relaxed",
              })}
            >
              The community runs on Discord.
            </p>
            <div>
              <DiscordJoinButton href={invite} size="lg" />
            </div>
          </div>
        </section>
      ) : null}
    </main>
  );
}
