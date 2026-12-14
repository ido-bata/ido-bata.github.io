import type { Metadata } from "next";
import { css, cx } from "@/styled-system/css";
import { container, section, stack } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { DiscordJoinButton } from "@/components/DiscordJoinButton";
import { DISCORD_INVITE } from "@/lib/env";
import { SHOWCASE_ENTRIES, SHOWCASE_SUBMISSION_GUIDE } from "@/content/showcase";

export const metadata: Metadata = {
  title: "作品紹介",
  description:
    "ido-bata コミュニティのメンバーが制作した拡張機能・スクリプト・作品のショーケース。掲載は作者の許諾があるもののみです。",
};

/** Issue form for the showcase submission contract (.github/ISSUE_TEMPLATE). */
const SUBMISSION_FORM_URL =
  "https://github.com/ido-bata/ido-bata.github.io/issues/new?template=showcase-submission.yml";

/**
 * /showcase — community works showcase.
 *
 * `SHOWCASE_ENTRIES` contains only works whose author has permitted
 * the listing (spec `docs/spec/site-expansion-0-6-0.md` §B2, issue #31).
 * Layout follows the redesign spec §6.3: current-state sentence + one
 * submission block (Discord / Issue form) — the former page-information
 * rail, the field checklist and the numbered guide are gone.
 */
export default function ShowcasePage() {
  const invite = DISCORD_INVITE;

  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb items={[{ href: "/", label: "ホーム" }, { label: "作品紹介" }]} />

      <section aria-labelledby="showcase-heading" className={cx(section({ variant: "flow" }))}>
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
            コミュニティのメンバーが制作した拡張機能・スクリプト・作品を紹介します。
          </p>
        </div>
      </section>

      {SHOWCASE_ENTRIES.length === 0 ? (
        <section aria-label="作品紹介について" className={cx(section({ variant: "flow" }))}>
          <p className={css({ fontSize: "md", color: "fg.DEFAULT", lineHeight: "relaxed" })}>
            {SHOWCASE_SUBMISSION_GUIDE.emptyStateLead}
          </p>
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
                    padding: { base: "4", md: "5" },
                  }),
                )}
              >
                <h2 className={css({ fontSize: "lg", fontWeight: "bold", color: "fg.DEFAULT" })}>
                  {entry.url ? (
                    <a
                      href={entry.url}
                      className={css({
                        color: "fg.DEFAULT",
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
        </section>
      )}

      {/* Single submission block (spec §6.3): Discord (main) + the Issue
          form for people outside the server. */}
      <section className={cx(section({ variant: "prose" }))}>
        <div
          className={cx(
            stack({ gap: 3 }),
            css({
              bg: "bg.subtle",
              borderRadius: "lg",
              padding: { base: "5", md: "6" },
            }),
          )}
        >
          <h2 className={css({ fontSize: "lg", fontWeight: "bold", color: "fg.DEFAULT" })}>
            作品の投稿について
          </h2>
          <p className={css({ fontSize: "sm", color: "fg.muted", lineHeight: "relaxed" })}>
            投稿・相談は Discord サーバで受け付けています。Discord に参加していない場合は、GitHub
            の「作品掲載の申請」Issue フォームからも申請できます。
          </p>
          <div className={cx(css({ display: "flex", flexWrap: "wrap", gap: "3", marginTop: "2" }))}>
            {invite ? <DiscordJoinButton href={invite} size="lg" /> : null}
            <a
              href={SUBMISSION_FORM_URL}
              className={css({
                display: "inline-flex",
                alignItems: "center",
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
              「作品掲載の申請」Issue フォームを開く
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
