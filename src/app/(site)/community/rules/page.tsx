import type { Metadata } from "next";
import { css } from "@/styled-system/css";
import { cx } from "@/styled-system/css";
import { container, grid, section, stack } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ChannelRuleCard, RuleSectionView } from "@/components/rules/RulesViews";
import { rules } from "@/content/rules";
import { japanesePageAlternates } from "@/lib/i18n";

/**
 * /community/rules - サーバルール / ガイドライン
 *
 * Composes the shared layout recipes (`container content` / `grid` /
 * `section` / `stack`) so the page-edge alignment matches the home
 * page. Page-opening band is a left-aligned 12-col split (left rail:
 * eyebrow → h1 → lede; right rail: page metadata surface) instead of
 * a centred hero. Reading rhythm stays comfortable because the inner
 * prose is capped via the `<RuleSectionView>` card width inside the
 * long-form sub-flow.
 *
 * The Section / ChannelCard renderers are shared with the English twin
 * (`src/app/(en)/en/community/rules/page.tsx`) via
 * `src/components/rules/RulesViews.tsx` so the two locales cannot drift
 * apart structurally — only the copy differs.
 *
 * Cards and the metadata surface use `bg.subtle` + padding for
 * separation instead of `borderColor` rules. The earlier
 * `border` / `border.subtle` hairlines read as prominent lines on
 * the page (especially in dark mode where `border.subtle` resolves
 * to neutral.900) and clashed with the project-wide hairline
 * rhythm; a soft background gives the same grouping without the
 * visual weight. Section rhythm between the header and the rules
 * body comes from the section / stack recipes' vertical padding,
 * not from `<Separator />` rules — so the page reads as one
 * continuous band rather than a series of boxed regions.
 *
 * Page copy lives in `src/content/rules.ts`. UI and data are kept
 * separate so additions / reordering stay in the data file.
 *
 * refs:
 *   - Issue #19
 *   - Issue #23 (English twin)
 *   - docs/code-of-conduct.md
 *   - docs/privacy.md
 *   - .agents/skills/layout-system
 */
export const metadata: Metadata = {
  title: "サーバルール / ガイドライン",
  description: "ido-bata コミュニティのサーバルール・ガイドライン。",
  alternates: japanesePageAlternates("/community/rules"),
};

export default function CommunityRulesPage() {
  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb items={[{ href: "/", label: "ホーム" }, { label: "サーバルール" }]} />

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
              サーバルール / ガイドライン
            </h1>
            <p
              className={css({
                fontSize: "md",
                color: "fg.muted",
                lineHeight: "relaxed",
                maxW: "48ch",
              })}
            >
              サーバーを制作や開発に使い続けるための、基本的なふるまいと運用をまとめています。
            </p>
          </div>

          <aside
            aria-label="ページ情報"
            className={cx(
              stack({ gap: 3 }),
              css({
                gridColumn: { base: "1", md: "span 5" },
                bg: "bg.subtle",
                borderRadius: "lg",
                padding: { base: "5", md: "6" },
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
              ページ情報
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
              <dt className={css({ color: "fg.muted" })}>最終更新</dt>
              <dd className={css({ color: "fg.DEFAULT", fontFamily: "mono", margin: 0 })}>
                {rules.lastUpdated}
              </dd>
              <dt className={css({ color: "fg.muted" })}>関連</dt>
              <dd className={css({ color: "fg.DEFAULT", margin: 0 })}>行動規範 / プライバシー</dd>
            </dl>
          </aside>
        </div>
      </header>

      {/*
        Body — wrapped in a 12-col grid that puts ~1/6 of the page
        width into the left rail as deliberate negative space. Without
        this the long-form rules stretched across the full 1152px
        content area and the reading rhythm flattened (lines wrapping
        late, channels cards stacked edge-to-edge). Anchoring the body
        at cols 3–12 gives an 10/12 (≈83%) reading rail — left margin
        at 1/6 keeps the page visibly anchored to the design system
        without crowding the long-form copy. The inner 2-col grid for
        channel cards uses the same coordinate primitive, so each card
        is half the reading rail.
      */}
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
                  チャネル別運用ルール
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
                      <ChannelRuleCard channel={channel} />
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
