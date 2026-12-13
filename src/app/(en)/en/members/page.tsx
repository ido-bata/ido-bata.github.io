import type { Metadata } from "next";
import { css, cx } from "@/styled-system/css";
import { container, grid, section, stack } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { DiscordJoinButton } from "@/components/DiscordJoinButton";
import { MemberArea } from "@/components/member/MemberArea";
import { DISCORD_INVITE } from "@/lib/env";
import { MEMBERS } from "@/content/members";
import { MEMBER_OPT_IN_GUIDE_EN } from "@/content/i18n/members.en";
import { englishPageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Members",
  description:
    "The members of the ido-bata community. Profiles are published only for people who have opted in with their consent.",
  alternates: englishPageAlternates("/members"),
};

/**
 * English twin of the Japanese `/members` page (Issue #23).
 *
 * Layout mirrors `src/app/(site)/members/page.tsx`. The member directory
 * is opt-in data: `MEMBERS` currently ships empty, and no member is ever
 * listed or inferred without their explicit consent — this page renders
 * the same honest empty state plus the opt-in guide (translated in
 * `src/content/i18n/members.en.ts`) until a consented profile lands.
 */
export default function MembersPageEn() {
  const invite = DISCORD_INVITE;

  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb items={[{ href: "/en/", label: "Home" }, { label: "Members" }]} />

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
              Members
            </h1>
            <p
              className={css({
                fontSize: "md",
                color: "fg.muted",
                lineHeight: "relaxed",
                maxW: "48ch",
              })}
            >
              Introducing the members of the community. A profile is published only when the person
              themselves has agreed to it.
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
              <dt className={css({ color: "fg.muted" })}>Listed members</dt>
              <dd className={css({ color: "fg.DEFAULT", margin: 0 })}>{MEMBERS.length}</dd>
              <dt className={css({ color: "fg.muted" })}>Publishing policy</dt>
              <dd className={css({ color: "fg.DEFAULT", margin: 0 })}>opt-in (with consent)</dd>
            </dl>
          </aside>
        </div>
      </section>

      {MEMBERS.length === 0 ? (
        <section
          aria-label="About the member directory"
          className={cx(section({ variant: "flow" }))}
        >
          <div className={cx(stack({ gap: 4 }))}>
            <p className={css({ fontSize: "md", color: "fg.DEFAULT", lineHeight: "relaxed" })}>
              {MEMBER_OPT_IN_GUIDE_EN.emptyStateLead}
            </p>
            {MEMBER_OPT_IN_GUIDE_EN.emptyStateBody.map((paragraph) => (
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
              If you would like to be listed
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
              {MEMBER_OPT_IN_GUIDE_EN.steps.map((step) => (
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
              {MEMBER_OPT_IN_GUIDE_EN.altReceptionNote}
            </p>
          </div>
        </section>
      ) : (
        <section aria-label="Member list" className={cx(section({ variant: "flow" }))}>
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
        Member-only area (issue #33 / ADR-0004). English twin of the
        Japanese page. INERT unless NEXT_PUBLIC_MEMBER_API_BASE is set at
        build time — unset it renders nothing at all.
      */}
      <MemberArea locale="en" />

      {invite ? (
        <section className={cx(section({ variant: "prose" }))}>
          <div className={cx(stack({ gap: 4 }))}>
            <p className={css({ fontSize: "md", color: "fg.muted", lineHeight: "relaxed" })}>
              Requests to be listed, and contact with members, happen on the Discord server.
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
