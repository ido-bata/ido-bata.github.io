import type { Metadata } from "next";
import { css, cx } from "@/styled-system/css";
import { container, section, stack } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { BOTS } from "@/content/bots";

export const metadata: Metadata = {
  title: "Bot",
  description: "いど端のDiscordサーバで活動しているBotの紹介と使い方。",
};

/**
 * /bot — Discord bot guide (spec §6.1 one-viewport: name + what it does +
 * how to use). The former page-information rail and the recommended-use
 * section are removed; the feature list is the concrete "how to use".
 */
export default function BotPage() {
  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb items={[{ href: "/", label: "ホーム" }, { label: "Bot" }]} />

      <section aria-labelledby="bot-heading" className={cx(section({ variant: "flow" }))}>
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
            Bots
          </p>
          <h1
            id="bot-heading"
            className={css({
              fontSize: { base: "3xl", md: "4xl" },
              fontWeight: "bold",
              lineHeight: "tight",
              letterSpacing: "-0.02em",
              color: "fg.DEFAULT",
            })}
          >
            Bot
          </h1>
          <p
            className={css({
              fontSize: "md",
              color: "fg.muted",
              lineHeight: "relaxed",
              maxW: "48ch",
            })}
          >
            いど端のDiscordサーバで活動しているBotの紹介と使い方。掲載内容は各Botのリポジトリに基づいています。
          </p>
        </div>
      </section>

      <section aria-label="Bot一覧" className={cx(section({ variant: "flow" }))}>
        <ul
          className={cx(
            css({
              display: "flex",
              flexDirection: "column",
              gap: "6",
              listStyle: "none",
              padding: 0,
              margin: 0,
            }),
          )}
        >
          {BOTS.map((bot) => (
            <li
              key={bot.name}
              className={cx(
                stack({ gap: 3 }),
                css({
                  bg: "bg.subtle",
                  borderRadius: "lg",
                  padding: { base: "4", md: "5" },
                }),
              )}
            >
              <div className={cx(stack({ gap: 1 }))}>
                <h2 className={css({ fontSize: "lg", fontWeight: "bold", color: "fg.DEFAULT" })}>
                  {bot.name}
                </h2>
                <p
                  className={css({
                    fontSize: "md",
                    color: "fg.muted",
                    lineHeight: "relaxed",
                    margin: 0,
                  })}
                >
                  {bot.description}
                </p>
              </div>

              <h3
                className={css({
                  fontSize: "sm",
                  fontWeight: "medium",
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: "fg.subtle",
                })}
              >
                できること
              </h3>
              <ul
                className={css({
                  display: "flex",
                  flexDirection: "column",
                  gap: "2",
                  margin: 0,
                  paddingLeft: "5",
                  fontSize: "md",
                  color: "fg.muted",
                  lineHeight: "relaxed",
                })}
              >
                {bot.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>

              <div
                className={cx(css({ display: "flex", flexWrap: "wrap", gap: "3", marginTop: "2" }))}
              >
                <a
                  href={bot.repositoryUrl}
                  className={css({
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "2",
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
                  <MaterialIcon name="code" size={16} />
                  GitHubリポジトリを見る
                </a>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
