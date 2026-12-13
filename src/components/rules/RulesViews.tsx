import { css, cx } from "@/styled-system/css";
import { stack } from "@/styles/recipes";
import type { ChannelRule, RuleSection } from "@/content/rules";

/**
 * Presentational views for the /community/rules pages, shared by the
 * Japanese page and its English twin. They render whatever
 * `RulesContent` they receive — the copy is chosen by the caller.
 */

export function RuleSectionView({ section }: { section: RuleSection }) {
  return (
    <section id={section.id} className={cx(stack({ gap: 3 }))}>
      <h2
        className={css({
          fontSize: { base: "xl", md: "2xl" },
          fontWeight: "semibold",
          color: "fg.DEFAULT",
          lineHeight: "tight",
        })}
      >
        {section.title}
      </h2>
      {section.body || (section.links && section.links.length > 0) ? (
        <p
          className={css({
            fontSize: "md",
            color: "fg.DEFAULT",
            lineHeight: "relaxed",
          })}
        >
          {section.body}
          {section.body && section.links && section.links.length > 0 ? " " : null}
          {section.links?.map((link, index) => (
            <span key={link.href}>
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className={css({
                  color: "accent.DEFAULT",
                  fontWeight: "semibold",
                  textDecoration: "underline",
                  textUnderlineOffset: "2px",
                })}
              >
                {link.label}
              </a>
              {index < (section.links?.length ?? 0) - 1 ? " / " : ""}
            </span>
          ))}
        </p>
      ) : null}
      {section.bullets && section.bullets.length > 0 ? (
        <ul
          className={css({
            listStyle: "disc",
            pl: "6",
            display: "flex",
            flexDirection: "column",
            gap: "2",
            fontSize: "md",
            color: "fg.DEFAULT",
            lineHeight: "relaxed",
          })}
        >
          {section.bullets.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

export function ChannelRuleCard({
  channel,
  rulesHeading,
}: {
  channel: ChannelRule;
  /** Small uppercase heading above the rule bullets ("運用ルール" by default). */
  rulesHeading?: string;
}) {
  return (
    <article
      className={cx(
        css({
          bg: "bg.subtle",
          borderRadius: "lg",
          p: { base: "4", md: "5" },
          display: "flex",
          flexDirection: "column",
          gap: "3",
        }),
      )}
    >
      <header className={cx(stack({ gap: 1 }))}>
        <span
          className={css({
            fontFamily: "mono",
            fontSize: "md",
            fontWeight: "semibold",
            color: "accent.DEFAULT",
          })}
        >
          {channel.name}
        </span>
        <p
          className={css({
            fontSize: "sm",
            color: "fg.muted",
            lineHeight: "relaxed",
          })}
        >
          {channel.purpose}
        </p>
      </header>
      <p
        className={css({
          fontSize: "xs",
          fontWeight: "semibold",
          color: "fg.subtle",
          letterSpacing: "0.05em",
          textTransform: "uppercase",
        })}
      >
        {rulesHeading ?? "運用ルール"}
      </p>
      <ul
        className={css({
          listStyle: "circle",
          pl: "5",
          display: "flex",
          flexDirection: "column",
          gap: "1",
          fontSize: "sm",
          color: "fg.DEFAULT",
          lineHeight: "relaxed",
        })}
      >
        {channel.rules.map((rule) => (
          <li key={rule}>{rule}</li>
        ))}
      </ul>
    </article>
  );
}
