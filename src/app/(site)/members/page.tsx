import type { Metadata } from "next";
import { css, cx } from "@/styled-system/css";
import { container, grid, section, stack } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { DiscordJoinButton } from "@/components/DiscordJoinButton";
import { MemberArea } from "@/components/member/MemberArea";
import { DISCORD_INVITE } from "@/lib/env";
import { MEMBERS, MEMBER_OPT_IN_GUIDE } from "@/content/members";

export const metadata: Metadata = {
  title: "メンバー",
  description:
    "ido-bata コミュニティのメンバー紹介。掲載は本人の同意がある場合のみの opt-in 制です。",
};

/**
 * /members — member directory (opt-in only).
 *
 * Layout follows the shared page-opening band. `MEMBERS` is opt-in
 * data (spec `docs/spec/site-expansion-0-6-0.md` §B2, issue #30):
 * until someone has explicitly agreed to be published it stays empty
 * and this page renders the empty state + opt-in guide instead. No
 * member is ever inferred from Discord / GitHub activity.
 *
 * Refs: issue #30.
 */
export default function MembersPage() {
  const invite = DISCORD_INVITE;

  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb items={[{ href: "/", label: "ホーム" }, { label: "メンバー" }]} />

      <section aria-labelledby="members-heading" className={cx(section({ variant: "flow" }))}>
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
              Members
            </p>
            <h1
              id="members-heading"
              className={css({
                fontSize: { base: "3xl", md: "4xl" },
                fontWeight: "bold",
                lineHeight: "tight",
                letterSpacing: "-0.02em",
                color: "fg.DEFAULT",
              })}
            >
              メンバー
            </h1>
            <p
              className={css({
                fontSize: "md",
                color: "fg.muted",
                lineHeight: "relaxed",
                maxW: "48ch",
              })}
            >
              コミュニティに参加しているメンバーをご紹介します。掲載は本人の同意がある場合のみです。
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
              <dd className={css({ color: "fg.DEFAULT", margin: 0 })}>{MEMBERS.length}</dd>
              <dt className={css({ color: "fg.muted" })}>掲載方針</dt>
              <dd className={css({ color: "fg.DEFAULT", margin: 0 })}>opt-in（本人同意）</dd>
            </dl>
          </aside>
        </div>
      </section>

      {MEMBERS.length === 0 ? (
        <section aria-label="メンバー紹介について" className={cx(section({ variant: "flow" }))}>
          <div className={cx(stack({ gap: 4 }))}>
            <p className={css({ fontSize: "md", color: "fg.DEFAULT", lineHeight: "relaxed" })}>
              {MEMBER_OPT_IN_GUIDE.emptyStateLead}
            </p>
            {MEMBER_OPT_IN_GUIDE.emptyStateBody.map((paragraph) => (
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
              掲載を希望する方へ
            </h2>
            <ol
              className={css({
                display: "flex",
                flexDirection: "column",
                gap: "2",
                margin: 0,
                paddingLeft: "5",
                fontSize: "sm",
                color: "fg.muted",
                lineHeight: "relaxed",
              })}
            >
              {MEMBER_OPT_IN_GUIDE.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <p
              className={css({
                fontSize: "xs",
                color: "fg.muted",
                lineHeight: "relaxed",
              })}
            >
              {MEMBER_OPT_IN_GUIDE.altReceptionNote}
            </p>
          </div>
        </section>
      ) : (
        <section aria-label="メンバー一覧" className={cx(section({ variant: "flow" }))}>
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
            {MEMBERS.map((member) => (
              <li
                key={member.name}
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
                            color: "fg.DEFAULT",
                            textDecoration: "underline",
                            textDecorationColor: "border",
                            _hover: { color: "accent.DEFAULT" },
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
        </section>
      )}

      {/*
        Member-only area (issue #33 / ADR-0004). Client component; INERT
        unless NEXT_PUBLIC_MEMBER_API_BASE is set at build time — unset it
        renders nothing at all, so the static export carries no member UI
        and no BFF URL. Member-only data is fetched at runtime from the BFF
        behind a valid session only; nothing member-shaped is prerendered.
      */}
      <MemberArea />

      {invite ? (
        <section className={cx(section({ variant: "prose" }))}>
          <div className={cx(stack({ gap: 4 }))}>
            <p className={css({ fontSize: "md", color: "fg.muted", lineHeight: "relaxed" })}>
              掲載希望の連絡・メンバーとの交流は Discord サーバで行っています。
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
