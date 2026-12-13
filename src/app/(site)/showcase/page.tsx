import type { Metadata } from "next";
import { css, cx } from "@/styled-system/css";
import { container, grid, section, stack } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { DiscordJoinButton } from "@/components/DiscordJoinButton";
import { DISCORD_INVITE } from "@/lib/env";
import { SHOWCASE_ENTRIES, SHOWCASE_SUBMISSION_GUIDE } from "@/content/showcase";

export const metadata: Metadata = {
  title: "作品紹介",
  description:
    "ido-bata コミュニティのメンバーが制作した拡張機能・スクリプト・作品のショーケース。掲載は作者の許諾があるもののみです。",
};

/**
 * /showcase — community works showcase.
 *
 * `SHOWCASE_ENTRIES` contains only works whose author has permitted
 * the listing (spec `docs/spec/site-expansion-0-6-0.md` §B2,
 * issue #31). Until a permitted submission is collected the page
 * renders the empty state + submission contract + Discord 受付導線.
 *
 * Refs: issue #31.
 */
export default function ShowcasePage() {
  const invite = DISCORD_INVITE;

  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb items={[{ href: "/", label: "ホーム" }, { label: "作品紹介" }]} />

      <section aria-labelledby="showcase-heading" className={cx(section({ variant: "flow" }))}>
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
              Showcase
            </p>
            <h1
              id="showcase-heading"
              className={css({
                fontSize: { base: "3xl", md: "4xl" },
                fontWeight: "bold",
                lineHeight: "tight",
                letterSpacing: "-0.02em",
                color: "fg.DEFAULT",
              })}
            >
              作品紹介
            </h1>
            <p
              className={css({
                fontSize: "md",
                color: "fg.muted",
                lineHeight: "relaxed",
                maxW: "48ch",
              })}
            >
              コミュニティのメンバーが制作した拡張機能・スクリプト・作品を紹介します。掲載は作者の許諾があるもののみです。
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
              <dt className={css({ color: "fg.muted" })}>掲載数</dt>
              <dd className={css({ color: "fg.DEFAULT", margin: 0 })}>{SHOWCASE_ENTRIES.length}</dd>
              <dt className={css({ color: "fg.muted" })}>掲載方針</dt>
              <dd className={css({ color: "fg.DEFAULT", margin: 0 })}>許諾済み作品のみ</dd>
            </dl>
          </aside>
        </div>
      </section>

      {SHOWCASE_ENTRIES.length === 0 ? (
        <section aria-label="作品紹介について" className={cx(section({ variant: "flow" }))}>
          <div className={cx(stack({ gap: 4 }))}>
            <p className={css({ fontSize: "md", color: "fg.DEFAULT", lineHeight: "relaxed" })}>
              {SHOWCASE_SUBMISSION_GUIDE.emptyStateLead}
            </p>
            {SHOWCASE_SUBMISSION_GUIDE.emptyStateBody.map((paragraph) => (
              <p
                key={paragraph}
                className={css({ fontSize: "md", color: "fg.muted", lineHeight: "relaxed" })}
              >
                {paragraph}
              </p>
            ))}
          </div>

          <div
            className={cx(
              stack({ gap: 3 }),
              css({
                bg: "bg.subtle",
                borderRadius: "lg",
                padding: { base: "5", md: "6" },
                marginTop: "6",
              }),
            )}
          >
            <h2 className={css({ fontSize: "lg", fontWeight: "bold", color: "fg.DEFAULT" })}>
              投稿に必要な情報
            </h2>
            <ul
              className={css({
                display: "flex",
                flexWrap: "wrap",
                gap: "2",
                margin: 0,
                padding: 0,
                listStyle: "none",
                fontSize: "sm",
              })}
            >
              {SHOWCASE_SUBMISSION_GUIDE.submissionFields.map((field) => (
                <li
                  key={field}
                  className={css({
                    paddingX: "3",
                    paddingY: "1",
                    borderRadius: "full",
                    bg: "bg.muted",
                    color: "fg.muted",
                  })}
                >
                  {field}
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : (
        <section aria-label="作品一覧" className={cx(section({ variant: "flow" }))}>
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
            {SHOWCASE_ENTRIES.map((entry) => (
              <li
                key={entry.slug}
                className={cx(
                  stack({ gap: 2 }),
                  css({
                    bg: "bg.subtle",
                    borderRadius: "lg",
                    padding: { base: "5", md: "6" },
                  }),
                )}
              >
                <h2 className={css({ fontSize: "lg", fontWeight: "bold", color: "fg.DEFAULT" })}>
                  {entry.url ? (
                    <a
                      href={entry.url}
                      className={css({
                        textDecoration: "none",
                        color: "fg.DEFAULT",
                        _hover: { color: "accent.DEFAULT", textDecoration: "underline" },
                      })}
                    >
                      {entry.title}
                    </a>
                  ) : (
                    entry.title
                  )}
                </h2>
                <p className={css({ fontSize: "sm", color: "fg.subtle", margin: 0 })}>
                  {entry.author}
                </p>
                <p
                  className={css({
                    fontSize: "md",
                    color: "fg.muted",
                    lineHeight: "relaxed",
                    margin: 0,
                  })}
                >
                  {entry.description}
                </p>
                <ul
                  className={cx(
                    css({
                      display: "flex",
                      flexWrap: "wrap",
                      gap: "2",
                      listStyle: "none",
                      padding: 0,
                      margin: 0,
                      fontSize: "sm",
                    }),
                  )}
                >
                  {entry.techStack.map((tech) => (
                    <li
                      key={tech}
                      className={css({
                        paddingX: "3",
                        paddingY: "1",
                        borderRadius: "full",
                        bg: "bg.muted",
                        color: "fg.muted",
                      })}
                    >
                      {tech}
                    </li>
                  ))}
                  {entry.tags.map((tag) => (
                    <li
                      key={tag}
                      className={css({
                        paddingX: "3",
                        paddingY: "1",
                        borderRadius: "full",
                        border: "1px solid",
                        borderColor: "border.subtle",
                        color: "fg.muted",
                      })}
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>
      )}

      {invite ? (
        <section className={cx(section({ variant: "prose" }))}>
          <div className={cx(stack({ gap: 4 }))}>
            <p className={css({ fontSize: "md", color: "fg.muted", lineHeight: "relaxed" })}>
              作品の投稿・相談は Discord サーバで受け付けています。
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
