import type { Metadata } from "next";
import { css, cx } from "@/styled-system/css";
import { cluster, container, section, stack } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { DiscordJoinButton } from "@/components/DiscordJoinButton";
import { DISCORD_INVITE } from "@/lib/env";
import { MEMBERS, MEMBER_OPT_IN_GUIDE } from "@/content/members";

export const metadata: Metadata = {
  title: "メンバー",
  description:
    "ido-bata コミュニティのメンバー紹介。掲載は本人の同意がある場合のみの opt-in 制です。",
};

/** Issue form for the member opt-in contract (.github/ISSUE_TEMPLATE). */
const MEMBER_FORM_URL =
  "https://github.com/ido-bata/ido-bata.github.io/issues/new?template=member-profile.yml";

/**
 * /members — member directory (opt-in only).
 *
 * `MEMBERS` is opt-in data (spec `docs/spec/site-expansion-0-6-0.md` §B2,
 * issue #30): until someone has explicitly agreed to be published it stays
 * empty and this page renders the empty state. No member is ever inferred
 * from Discord / GitHub activity. Layout follows the redesign spec §6.3
 * second pass: ONE section — the current-state sentence and the reception
 * block sit directly under the h1 as one unit, with no bands in between.
 */
export default function MembersPage() {
  const invite = DISCORD_INVITE;

  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb items={[{ href: "/", label: "ホーム" }, { label: "メンバー" }]} />

      <section
        aria-labelledby="members-heading"
        className={cx(
          section({ variant: "flow" }),
          css({ gap: { base: "5", md: "6" }, paddingTop: { base: "6", md: "8" } }),
        )}
      >
        <h1
          id="members-heading"
          className={css({
            fontSize: { base: "3xl", md: "4xl" },
            fontWeight: "bold",
            lineHeight: "tight",
            letterSpacing: "-0.02em",
            color: "fg",
          })}
        >
          メンバー
        </h1>

        {MEMBERS.length === 0 ? (
          <p className={css({ fontSize: "md", color: "fg", lineHeight: "relaxed", margin: 0 })}>
            {MEMBER_OPT_IN_GUIDE.emptyStateLead}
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
            {MEMBERS.map((member) => (
              <li
                key={member.name}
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
                  {member.name}
                </h2>
                <p className={css({ fontSize: "sm", color: "fg.subtle", margin: 0 })}>
                  {member.role}
                </p>
                <p
                  className={css({
                    fontSize: "md",
                    color: "fg.muted",
                    lineHeight: "relaxed",
                    margin: 0,
                  })}
                >
                  {member.bio}
                </p>
                {member.links.length > 0 ? (
                  <ul
                    className={cx(
                      css({
                        display: "flex",
                        flexWrap: "wrap",
                        gap: "3",
                        listStyle: "none",
                        padding: 0,
                        margin: 0,
                        fontSize: "sm",
                      }),
                    )}
                  >
                    {member.links.map((link) => (
                      <li key={link.href}>
                        <a
                          href={link.href}
                          className={css({
                            color: "fg",
                            textDecoration: "underline",
                            textDecorationColor: "border",
                            _hover: { color: "accent" },
                          })}
                        >
                          {link.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            ))}
          </ul>
        )}

        {/* Reception (spec §6.3): Discord (main) + the Issue form for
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
            掲載を希望する方へ
          </h2>
          <p
            className={css({ fontSize: "sm", color: "fg.muted", lineHeight: "relaxed", margin: 0 })}
          >
            掲載希望の連絡は Discord サーバで受け付けています。Discord
            に参加していない場合は、GitHub の「メンバー掲載の申請」Issue
            フォームからも申請できます。
          </p>
          <div className={cx(cluster({ gap: 3 }), css({ width: "100%" }))}>
            {invite ? <DiscordJoinButton href={invite} size="lg" /> : null}
            <a
              href={MEMBER_FORM_URL}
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
              「メンバー掲載の申請」Issue フォームを開く
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
