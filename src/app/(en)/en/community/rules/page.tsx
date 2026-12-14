import type { Metadata } from "next";
import { css, cx } from "@/styled-system/css";
import { container, grid, section, stack } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ChannelRuleCard, RuleSectionView } from "@/components/rules/RulesViews";
import { RULES_EN } from "@/content/i18n/rules.en";
import { englishPageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Server rules / guidelines",
  description:
    "Server rules and guidelines for the ido-bata community. (English version of /community/rules)",
  alternates: englishPageAlternates("/community/rules"),
};

/**
 * English twin of the Japanese `/community/rules` page (Issue #23).
 *
 * The section / channel-card renderers are shared with the Japanese
 * page via `src/components/rules/RulesViews.tsx`; the copy comes from
 * `RULES_EN` (a translation of `rules` in `src/content/rules.ts`).
 * Channel names stay verbatim — they are on-server Discord strings.
 */
export default function CommunityRulesPageEn() {
  const rules = RULES_EN;

  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb items={[{ href: "/en/", label: "Home" }, { label: "Server rules" }]} />

      <header className={cx(section({ variant: "flow" }))}>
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
              Community
            </p>
            <h1
              className={css({
                fontSize: { base: "3xl", md: "4xl" },
                fontWeight: "bold",
                lineHeight: "tight",
                letterSpacing: "-0.02em",
                color: "fg.DEFAULT",
              })}
            >
              Server rules / guidelines
            </h1>
            <p
              className={css({
                fontSize: "md",
                color: "fg.muted",
                lineHeight: "relaxed",
                maxW: "48ch",
              })}
            >
              The basic conduct and operations that keep this server useful for making and
              development over time.
            </p>
          </div>

          <aside
            aria-label="Page information"
            className={cx(
              stack({ gap: 3 }),
              css({
                gridColumn: { base: "1", md: "span 5" },
                bg: "bg.subtle",
                padding: { base: "5", md: "6" },
                borderRadius: "lg",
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
              <dt className={css({ color: "fg.muted" })}>Last updated</dt>
              <dd className={css({ color: "fg.DEFAULT", fontFamily: "mono", margin: 0 })}>
                {rules.lastUpdated}
              </dd>
              <dt className={css({ color: "fg.muted" })}>Related</dt>
              <dd className={css({ color: "fg.DEFAULT", margin: 0 })}>Code of conduct / privacy</dd>
            </dl>
          </aside>
        </div>
      </header>

      <section className={cx(section({ variant: "flow" }))}>
        <div className={cx(grid({ cols: 12, gap: 8 }))}>
          <div
            className={cx(
              stack({ gap: 12 }),
              css({ gridColumn: { base: "1", md: "3 / span 10" } }),
            )}
          >
            <RuleSectionView section={rules.philosophy} />
            <RuleSectionView section={rules.recommended} />
            <RuleSectionView section={rules.prohibited} />

            {rules.channels.items.length > 0 ? (
              <section id="channels" className={cx(stack({ gap: 4 }))}>
                <h2
                  className={css({
                    fontSize: { base: "xl", md: "2xl" },
                    fontWeight: "semibold",
                    color: "fg.DEFAULT",
                    lineHeight: "tight",
                    letterSpacing: "-0.01em",
                  })}
                >
                  Channel-specific rules
                </h2>
                <p
                  className={css({
                    fontSize: "md",
                    color: "fg.muted",
                    lineHeight: "relaxed",
                  })}
                >
                  {rules.channels.intro}
                </p>
                <ul
                  className={cx(
                    grid({ cols: 2, gap: 4 }),
                    css({ listStyle: "none", padding: 0, margin: 0, width: "100%" }),
                  )}
                >
                  {rules.channels.items.map((channel) => (
                    <li key={channel.name}>
                      <ChannelRuleCard channel={channel} rulesHeading="Rules" />
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            <RuleSectionView section={rules.enforcement} />
            <RuleSectionView section={rules.meta} />
          </div>
        </div>
      </section>
    </main>
  );
}
