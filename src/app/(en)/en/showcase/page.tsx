import type { Metadata } from "next";
import { css, cx } from "@/styled-system/css";
import { container, grid, section, stack } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { DiscordJoinButton } from "@/components/DiscordJoinButton";
import { DISCORD_INVITE } from "@/lib/env";
import { SHOWCASE_ENTRIES } from "@/content/showcase";
import { SHOWCASE_SUBMISSION_GUIDE_EN } from "@/content/i18n/showcase.en";
import { englishPageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Showcase",
  description:
    "Extensions, scripts and works made by members of the ido-bata community, listed only with the author's permission.",
  alternates: englishPageAlternates("/showcase"),
};

/**
 * English twin of the Japanese `/showcase` page (Issue #23).
 *
 * `SHOWCASE_ENTRIES` lists only works whose author permitted the
 * listing — currently none, so this page renders the honest empty state
 * plus the submission contract, exactly like the Japanese page.
 */
export default function ShowcasePageEn() {
  const invite = DISCORD_INVITE;

  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb items={[{ href: "/en/", label: "Home" }, { label: "Showcase" }]} />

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
              Showcase
            </h1>
            <p
              className={css({
                fontSize: "md",
                color: "fg.muted",
                lineHeight: "relaxed",
                maxW: "48ch",
              })}
            >
              Extensions, scripts and other works made by members of the ido-bata community, listed
              only with the author&apos;s permission.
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
              <dt className={css({ color: "fg.muted" })}>Listed works</dt>
              <dd className={css({ color: "fg.DEFAULT", margin: 0 })}>{SHOWCASE_ENTRIES.length}</dd>
              <dt className={css({ color: "fg.muted" })}>Publishing policy</dt>
              <dd className={css({ color: "fg.DEFAULT", margin: 0 })}>Permitted works only</dd>
            </dl>
          </aside>
        </div>
      </section>

      {SHOWCASE_ENTRIES.length === 0 ? (
        <section aria-label="About the showcase" className={cx(section({ variant: "flow" }))}>
          <div className={cx(stack({ gap: 4 }))}>
            <p className={css({ fontSize: "md", color: "fg.DEFAULT", lineHeight: "relaxed" })}>
              {SHOWCASE_SUBMISSION_GUIDE_EN.emptyStateLead}
            </p>
            {SHOWCASE_SUBMISSION_GUIDE_EN.emptyStateBody.map((paragraph) => (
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
              What a submission needs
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
              {SHOWCASE_SUBMISSION_GUIDE_EN.submissionFields.map((field) => (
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
        <section aria-label="Works" className={cx(section({ variant: "flow" }))}>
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
              Submissions and consultations about works are handled on the Discord server.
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
