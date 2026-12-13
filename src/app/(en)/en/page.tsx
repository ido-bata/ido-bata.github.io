import type { Metadata } from "next";
import Link from "next/link";
import { css, cx } from "@/styled-system/css";
import { cluster, container, section, stack } from "@/styles/recipes";
import { Button } from "@/components/ui/button";
import { DiscordJoinButton } from "@/components/DiscordJoinButton";
import { DISCORD_INVITE } from "@/lib/env";
import { DISCORD_STATS, DISCORD_STATS_DATE } from "@/content/discord-stats";
import { EN_TOP_PATH } from "@/lib/i18n";

/**
 * English top page (Issue #23).
 *
 * This is the only content page that exists in English in this
 * iteration. It is a real landing page — identity, what the community
 * does, principles, Discord CTA, live member counts — but the deeper
 * content routes (about / activities / projects detail / blog / …) are
 * still Japanese-only, so this page links into them and says so instead
 * of pretending an English version exists.
 *
 * Translated copy here is UI/editorial copy written for this page, not
 * a claim about facts recorded elsewhere.
 */

export const metadata: Metadata = {
  title: "ido-bata — a Discord community for making and development",
  description:
    "ido-bata is a small Discord community where people bring works-in-progress to move making and development forward.",
  alternates: {
    canonical: EN_TOP_PATH,
    languages: {
      ja: "/",
      en: EN_TOP_PATH,
      "x-default": "/",
    },
  },
};

const sectionLabel = css({
  fontSize: "xs",
  color: "fg.muted",
  letterSpacing: "0.08em",
  textTransform: "uppercase",
});

const featureLink = css({
  display: "flex",
  flexDirection: "column",
  gap: "3",
  padding: "5",
  borderRadius: "lg",
  border: "1px solid",
  borderColor: "border.subtle",
  bg: "bg.canvas",
  color: "fg.DEFAULT",
  textDecoration: "none",
  _hover: { borderColor: "border.strong", bg: "bg.subtle" },
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "accent.DEFAULT",
    outlineOffset: "2px",
  },
});

/** Destinations on the (Japanese) site, introduced in English. */
const DESTINATIONS: readonly { href: string; label: string; description: string }[] = [
  {
    href: "/welcome",
    label: "New here",
    description: "How to join the server and find your footing on day one.",
  },
  {
    href: "/activities/idobata-time",
    label: "Idobata Time",
    description:
      "A daily scheduled focus block (21:00–22:40 JST) — work on something other than your job, together.",
  },
  {
    href: "/projects",
    label: "Projects",
    description: "What members build and maintain, from AE tooling to this website.",
  },
  {
    href: "/channels",
    label: "Channels",
    description: "Text, forum, voice and stage channels split by purpose.",
  },
];

export default function EnglishTopPage() {
  return (
    <main id="main" tabIndex={-1}>
      <section aria-labelledby="en-hero-heading" className={cx(section({ variant: "flow" }))}>
        <div className={cx(container({ size: "content" }))}>
          <div className={cx(stack({ gap: 5 }))}>
            <p className={sectionLabel}>A practical Discord community by samuido</p>
            <h1
              id="en-hero-heading"
              className={css({
                fontSize: { base: "4xl", md: "5xl" },
                fontWeight: "bold",
                lineHeight: "tight",
                letterSpacing: "-0.02em",
                color: "fg.DEFAULT",
              })}
            >
              ido-bata
            </h1>
            <p
              className={css({
                fontSize: { base: "md", md: "lg" },
                lineHeight: "relaxed",
                color: "fg.muted",
                maxW: "48ch",
              })}
            >
              A small community on Discord for moving making and development forward — bring your
              work-in-progress, ask the person who knows, keep going.
            </p>
            <div className={cx(cluster({ gap: 3 }))}>
              {DISCORD_INVITE ? (
                <DiscordJoinButton href={DISCORD_INVITE} label="Join Discord" size="lg" />
              ) : null}
              <Button asChild variant="outline" size="lg">
                <Link href="/welcome">New here</Link>
              </Button>
            </div>
            <p
              className={css({
                fontSize: "xs",
                color: "fg.subtle",
                lineHeight: "tight",
              })}
            >
              {DISCORD_STATS.memberCount} members · {DISCORD_STATS.onlineCount} online (as of{" "}
              {DISCORD_STATS_DATE})
            </p>
          </div>
        </div>
      </section>

      <div className={cx(container({ size: "content" }))}>
        <section
          aria-labelledby="en-destinations-heading"
          className={cx(
            section({ variant: "flow" }),
            css({ borderTop: "1px solid", borderColor: "border.hairline" }),
          )}
        >
          <div className={cx(stack({ gap: 5 }))}>
            <p className={sectionLabel}>What happens here</p>
            <h2
              id="en-destinations-heading"
              className={css({ fontSize: "2xl", fontWeight: "bold", color: "fg.DEFAULT" })}
            >
              Start from these places
            </h2>
            <div
              className={css({
                display: "grid",
                gridTemplateColumns: { base: "1fr", md: "repeat(2, minmax(0, 1fr))" },
                gap: "5",
              })}
            >
              {DESTINATIONS.map((destination) => (
                <Link key={destination.href} href={destination.href} className={featureLink}>
                  <strong className={css({ fontSize: "lg" })}>{destination.label}</strong>
                  <span className={css({ color: "fg.muted", lineHeight: "relaxed" })}>
                    {destination.description}
                  </span>
                  <span aria-hidden="true" className={css({ color: "fg.subtle", fontSize: "sm" })}>
                    Japanese page →
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section
          aria-labelledby="en-language-heading"
          className={cx(
            section({ variant: "flow" }),
            css({ borderTop: "1px solid", borderColor: "border.hairline" }),
          )}
        >
          <div className={cx(stack({ gap: 3 }))}>
            <p className={sectionLabel}>About this translation</p>
            <h2
              id="en-language-heading"
              className={css({ fontSize: "2xl", fontWeight: "bold", color: "fg.DEFAULT" })}
            >
              English coverage is still growing
            </h2>
            <p className={css({ color: "fg.muted", lineHeight: "relaxed", maxW: "60ch" })}>
              This front page and the shared navigation are available in English. The pages they
              link to — the guide, activity details, project pages, the blog — are currently written
              in Japanese only. The{" "}
              <Link href="/" className={css({ color: "fg.DEFAULT", textDecoration: "underline" })}>
                Japanese top page
              </Link>{" "}
              is the canonical site; new pages land there first.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
