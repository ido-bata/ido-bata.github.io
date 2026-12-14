import type { Metadata } from "next";
import Link from "next/link";
import { css, cx } from "@/styled-system/css";
import { container, section, stack } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { DiscordJoinButton } from "@/components/DiscordJoinButton";
import { DISCORD_INVITE } from "@/lib/env";
import { RELATED_LINKS, START_GUIDE } from "@/content/welcome";

export const metadata: Metadata = {
  title: "初めての方へ",
  description: "いど端 Discord サーバーへの参加案内。",
};

const ledeParagraph = css({
  fontSize: { base: "md", md: "lg" },
  color: "fg.muted",
  lineHeight: "relaxed",
});

/**
 * /welcome — 参加手順を中心にしたエントリポイント
 * (redesign spec §3 /welcome, issue #173).
 *
 * Layout:
 *   - breadcrumb strip
 *   - opening: h1 + 一文 + Discord CTA (ページ内 CTA はここ 1 個のみ —
 *     ヘッダーにも参加ボタンがあるため二重にしない)
 *   - 参加の手順: CTA → ロール → チャンネル、を START_GUIDE で番号付きに
 *   - 関連するページ: 1 行リンク (カード化しない — spec §7)
 */
export default function WelcomePage() {
  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb items={[{ href: "/", label: "ホーム" }, { label: "初めての方へ" }]} />

      <section aria-labelledby="welcome-heading" className={cx(section({ variant: "flow" }))}>
        <p
          className={css({
            fontSize: "xs",
            fontWeight: "medium",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "fg.muted",
          })}
        >
          Welcome
        </p>
        <h1
          id="welcome-heading"
          className={css({
            fontSize: { base: "3xl", md: "4xl" },
            fontWeight: "bold",
            lineHeight: "tight",
            letterSpacing: "-0.02em",
            color: "fg.DEFAULT",
          })}
        >
          いど端に参加する
        </h1>
        <p className={cx(ledeParagraph, css({ maxW: "52ch" }))}>
          いど端は、クリエイターやエンジニアが制作・開発を進めるための Discord サーバーです。
        </p>
        {DISCORD_INVITE ? (
          <div className={css({ display: "flex", gap: "3", flexWrap: "wrap" })}>
            <DiscordJoinButton href={DISCORD_INVITE} size="lg" />
          </div>
        ) : null}
      </section>

      <section aria-labelledby="welcome-steps-heading" className={cx(section({ variant: "flow" }))}>
        <h2
          id="welcome-steps-heading"
          className={css({
            fontSize: { base: "xl", md: "2xl" },
            fontWeight: "semibold",
            color: "fg.DEFAULT",
            letterSpacing: "-0.01em",
          })}
        >
          参加の手順
        </h2>
        <p
          className={css({
            fontSize: "md",
            color: "fg.muted",
            lineHeight: "relaxed",
            maxW: "52ch",
          })}
        >
          参加後は、興味のある分野や使っているツールのロールを選び、必要なチャンネルから使ってください。
        </p>
        <ol
          className={cx(
            stack({ gap: 3 }),
            css({ listStyle: "none", margin: 0, padding: 0, maxW: "64ch" }),
          )}
        >
          {START_GUIDE.map((item, index) => (
            <li
              key={item.category}
              className={css({
                display: "flex",
                gap: "3",
                alignItems: "baseline",
                borderTop: "1px solid",
                borderColor: "border.hairline",
                paddingTop: "3",
              })}
            >
              <span
                aria-hidden="true"
                className={css({ fontSize: "sm", fontFamily: "mono", color: "fg.subtle" })}
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className={css({ fontSize: "md", lineHeight: "relaxed", color: "fg.DEFAULT" })}>
                <span
                  className={css({
                    fontWeight: "semibold",
                    display: "block",
                    mb: "1",
                  })}
                >
                  {item.category}
                </span>
                <span className={css({ fontSize: "sm", color: "fg.muted" })}>{item.body}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section
        aria-labelledby="welcome-related-heading"
        className={cx(section({ variant: "flow" }))}
      >
        <h2
          id="welcome-related-heading"
          className={css({
            fontSize: { base: "xl", md: "2xl" },
            fontWeight: "semibold",
            color: "fg.DEFAULT",
            letterSpacing: "-0.01em",
          })}
        >
          関連するページ
        </h2>
        <ul
          className={cx(
            stack({ gap: 1 }),
            css({ listStyle: "none", margin: 0, padding: 0, maxW: "64ch" }),
          )}
        >
          {RELATED_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={css({
                  display: "flex",
                  flexDirection: { base: "column", md: "row" },
                  gap: { base: "1", md: "4" },
                  alignItems: { md: "baseline" },
                  paddingY: "2.5",
                  color: "fg.DEFAULT",
                  textDecoration: "none",
                  _hover: { color: "accent.DEFAULT" },
                  _focusVisible: {
                    outlineWidth: "2px",
                    outlineStyle: "solid",
                    outlineColor: "accent",
                    outlineOffset: "2px",
                  },
                })}
              >
                <span className={css({ fontSize: "md", fontWeight: "semibold" })}>
                  {link.label}
                </span>
                <span
                  className={css({
                    fontSize: "sm",
                    color: "fg.muted",
                    lineHeight: "relaxed",
                  })}
                >
                  {link.hint}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
