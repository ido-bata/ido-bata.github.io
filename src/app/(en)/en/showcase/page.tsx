import type { Metadata } from "next";
import { css, cx } from "@/styled-system/css";
import { cluster, container, section, stack } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { DiscordJoinButton } from "@/components/DiscordJoinButton";
import { DISCORD_INVITE } from "@/lib/env";
import { SHOWCASE_ENTRIES } from "@/content/showcase";
import { SHOWCASE_SUBMISSION_GUIDE_EN } from "@/content/i18n/showcase.en";
import { englishPageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Showcase",
  description:
    "Works, extensions and scripts made by ido-bata community members. Listed only with each author's permission.",
  alternates: englishPageAlternates("/showcase"),
};

/** Issue form for the showcase submission contract (.github/ISSUE_TEMPLATE). */
const SUBMISSION_FORM_URL =
  "https://github.com/ido-bata/ido-bata.github.io/issues/new?template=showcase-submission.yml";

/**
 * English twin of the Japanese `/showcase` page (Issue #23).
 *
 * Layout mirrors `src/app/(site)/showcase/page.tsx` (redesign spec §6.3,
 * second pass): ONE section — the current-state sentence and the
 * submission block sit directly under the h1 as one unit (same
 * judgement as /members).
 */
export default function ShowcasePageEn() {
  const invite = DISCORD_INVITE;

  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb items={[{ href: "/en/", label: "Home" }, { label: "Showcase" }]} />

      <section
        aria-labelledby="showcase-heading"
        className={cx(
          section({ variant: "flow" }),
          css({ gap: { base: "5", md: "6" }, paddingTop: { base: "6", md: "8" } }),
        )}
      >
        <h1
          id="showcase-heading"
          className={css({
            fontSize: { base: "3xl", md: "4xl" },
            fontWeight: "bold",
            lineHeight: "tight",
            letterSpacing: "-0.02em",
            color: "fg",
          })}
        >
          Showcase
        </h1>

        {SHOWCASE_ENTRIES.length === 0 ? (
          <p className={css({ fontSize: "md", color: "fg", lineHeight: "relaxed", margin: 0 })}>
            {SHOWCASE_SUBMISSION_GUIDE_EN.emptyStateLead}
          </p>
        ) : (
          <ul
            className={cx(
              css({
                display: "grid",
                gap: "5",
                gridTemplateColumns: { base: "1fr", md: "repeat(2, 1fr)" },
                listStyle: "none",
                padding: 0,
                margin: 0,
                width: "100%",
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
                    padding: { base: "4", md: "5" },
                  }),
                )}
              >
                <h2 className={css({ fontSize: "lg", fontWeight: "bold", color: "fg" })}>
                  {entry.url ? (
                    <a
                      href={entry.url}
                      className={css({
                        color: "fg",
                        textDecoration: "underline",
                        textUnderlineOffset: "2px",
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
              </li>
            ))}
          </ul>
        )}

        {/* Submission (spec §6.3): Discord (main) + the Issue form for
            people outside the server — the same unit, one card. */}
        <div
          className={cx(
            stack({ gap: 3 }),
            css({
              bg: "bg.subtle",
              borderRadius: "lg",
              padding: { base: "5", md: "6" },
              width: "100%",
            }),
          )}
        >
          <h2 className={css({ fontSize: "lg", fontWeight: "bold", color: "fg", margin: 0 })}>
            Submitting your work
          </h2>
          <p
            className={css({ fontSize: "sm", color: "fg.muted", lineHeight: "relaxed", margin: 0 })}
          >
            Submissions and consultations are handled on the Discord server. If you are not on the
            server, you can also apply through the &quot;Work listing request&quot; Issue form on
            GitHub.
          </p>
          <div className={cx(cluster({ gap: 3 }), css({ width: "100%" }))}>
            {invite ? <DiscordJoinButton href={invite} size="lg" /> : null}
            <a
              href={SUBMISSION_FORM_URL}
              className={css({
                display: "inline-flex",
                alignItems: "center",
                height: "12",
                paddingX: "4",
                fontSize: "sm",
                fontWeight: "medium",
                borderRadius: "full",
                bg: "bg.canvas",
                color: "fg",
                border: "1px solid",
                borderColor: "border",
                textDecoration: "none",
                _hover: { bg: "bg.subtle" },
              })}
            >
              Open the work listing request form
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
