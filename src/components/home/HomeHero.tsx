import { css, cx } from "@/styled-system/css";
import { cluster, section, stack } from "@/styles/recipes";
import { DiscordJoinButton } from "@/components/DiscordJoinButton";
import { DISCORD_INVITE } from "@/lib/env";

export type HomeHeroProps = {
  /** Element id of the `h1`, referenced by the section's `aria-labelledby`. */
  id: string;
  /** Eyebrow line above the title (operator identity). */
  label: string;
  /** Server identity — the `h1`. */
  title: string;
  /** The one-sentence description (spec §5.1). */
  sentence: string;
  /** Label of the single Discord join CTA. */
  joinLabel: string;
  /** Pre-built member count line (spec §5.1: the server's "now"). */
  memberLine: string;
};

const eyebrow = css({
  fontSize: "xs",
  color: "fg.muted",
  letterSpacing: "0.08em",
  textTransform: "uppercase",
});

/**
 * Home hero (spec §5.1): identity + one sentence + the single Discord
 * join CTA + the member count line.
 *
 * The Discord preview card is gone (issue decision: the 2026-03-21 chat
 * post must not be the first-viewport centerpiece), so the hero drops
 * back to the content container and reads as type only. Exactly ONE
 * action stays here — the join button; the secondary "初めての方へ"
 * link moved to the 参加 section, and the site header carries the
 * persistent CTA.
 */
export function HomeHero({ id, label, title, sentence, joinLabel, memberLine }: HomeHeroProps) {
  return (
    <section aria-labelledby={id} className={cx(section({ variant: "flow" }))}>
      <div className={cx(stack({ gap: 4 }))}>
        <p className={eyebrow}>{label}</p>
        <h1
          id={id}
          className={css({
            fontSize: { base: "4xl", md: "5xl" },
            fontWeight: "bold",
            lineHeight: "tight",
            letterSpacing: "-0.02em",
            color: "fg.DEFAULT",
          })}
        >
          {title}
        </h1>
        <p
          className={css({
            fontSize: { base: "md", md: "lg" },
            lineHeight: "relaxed",
            color: "fg.muted",
            maxW: "48ch",
          })}
        >
          {sentence}
        </p>
      </div>
      <div className={cx(cluster({ gap: 3 }))}>
        {DISCORD_INVITE ? (
          <DiscordJoinButton href={DISCORD_INVITE} label={joinLabel} size="lg" />
        ) : null}
      </div>
      <p
        className={css({
          fontSize: "xs",
          color: "fg.subtle",
          lineHeight: "tight",
        })}
      >
        {memberLine}
      </p>
    </section>
  );
}
