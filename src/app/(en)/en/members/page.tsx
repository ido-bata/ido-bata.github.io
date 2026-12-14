import type { Metadata } from "next";
import { css, cx } from "@/styled-system/css";
import { container, section, stack } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { DiscordJoinButton } from "@/components/DiscordJoinButton";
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

/** Issue form for the member opt-in contract (.github/ISSUE_TEMPLATE). */
const MEMBER_FORM_URL =
  "https://github.com/ido-bata/ido-bata.github.io/issues/new?template=member-profile.yml";

/**
 * English twin of the Japanese `/members` page (Issue #23).
 *
 * Layout mirrors `src/app/(site)/members/page.tsx` (redesign spec §6.3).
 * The member directory is opt-in data: `MEMBERS` currently ships empty,
 * and no member is ever listed or inferred without their explicit
 * consent — this page renders the same honest empty state plus one
 * submission block (Discord / Issue form).
 */
export default function MembersPageEn() {
  const invite = DISCORD_INVITE;

  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb items={[{ href: "/en/", label: "Home" }, { label: "Members" }]} />

      <section aria-labelledby="members-heading" className={cx(section({ variant: "flow" }))}>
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
            Introducing the members of the community, published only with each person&apos;s
            consent.
          </p>
        </div>
      </section>

      {MEMBERS.length === 0 ? (
        <section
          aria-label="About the member directory"
          className={cx(section({ variant: "flow" }))}
        >
          <p className={css({ fontSize: "md", color: "fg.DEFAULT", lineHeight: "relaxed" })}>
            {MEMBER_OPT_IN_GUIDE_EN.emptyStateLead}
          </p>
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
                    padding: { base: "4", md: "5" },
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

      {/* Single reception block (spec §6.3): Discord (main) + the Issue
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
            If you would like to be listed
          </h2>
          <p className={css({ fontSize: "sm", color: "fg.muted", lineHeight: "relaxed" })}>
            Requests to be listed are handled on the Discord server. If you are not on the server,
            you can also apply through the &quot;Member listing request&quot; Issue form on GitHub.
          </p>
          <div className={cx(css({ display: "flex", flexWrap: "wrap", gap: "3", marginTop: "2" }))}>
            {invite ? <DiscordJoinButton href={invite} size="lg" /> : null}
            <a
              href={MEMBER_FORM_URL}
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
              Open the member listing request form
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
