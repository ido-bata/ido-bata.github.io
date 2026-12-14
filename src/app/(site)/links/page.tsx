import type { Metadata } from "next";
import { css, cx } from "@/styled-system/css";
import { container, section, stack } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { EXTERNAL_LINKS } from "@/content/links";
import { japanesePageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  alternates: japanesePageAlternates("/links"),
  title: "リンク集",
  description:
    "いど端に関連する外部サービス・アカウントのリンク集。実在が確認できたもののみを掲載しています。",
};

/**
 * /links — compatibility page for external platform links.
 *
 * The canonical content (運営 / 理念 / サイト情報) now lives on /about;
 * this page stays as the compact list of the same links (URL 維持,
 * spec §3): one row per link with a one-line purpose. The former
 * 「ページ情報」 rail is removed per spec §6.1.
 *
 * `EXTERNAL_LINKS` contains only accounts / sites whose existence is
 * verified (see `src/content/links.ts` for the verification notes and
 * fetch date). Icons are Material Icons ligatures via the
 * project-wide `MaterialIcon` component.
 */
export default function LinksPage() {
  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb items={[{ href: "/", label: "ホーム" }, { label: "リンク集" }]} />

      <section aria-labelledby="links-heading" className={cx(section({ variant: "flow" }))}>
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
            Links
          </p>
          <h1
            id="links-heading"
            className={css({
              fontSize: { base: "3xl", md: "4xl" },
              fontWeight: "bold",
              lineHeight: "tight",
              letterSpacing: "-0.02em",
              color: "fg.DEFAULT",
            })}
          >
            リンク集
          </h1>
          <p
            className={css({
              fontSize: "md",
              color: "fg.muted",
              lineHeight: "relaxed",
              maxW: "48ch",
            })}
          >
            いど端に関係する外部サービス・アカウントへのリンクです。
          </p>
        </div>
      </section>

      {EXTERNAL_LINKS.length === 0 ? (
        <section className={cx(section({ variant: "tight" }))}>
          <p className={css({ fontSize: "md", color: "fg.muted", lineHeight: "relaxed" })}>
            掲載できるリンクはまだありません。
          </p>
        </section>
      ) : (
        <section aria-label="外部リンク一覧" className={cx(section({ variant: "flow" }))}>
          <ul
            className={cx(
              css({
                display: "flex",
                flexDirection: "column",
                listStyle: "none",
                padding: 0,
                margin: 0,
              }),
            )}
          >
            {EXTERNAL_LINKS.map((link) => (
              <li
                key={link.url}
                className={css({
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "4",
                  paddingY: "4",
                  borderBottom: "1px solid",
                  borderColor: "border.hairline",
                  _last: { borderBottom: "none" },
                })}
              >
                <MaterialIcon name={link.icon} size={20} aria-label="" />
                <div className={cx(stack({ gap: 1 }))}>
                  <a
                    href={link.url}
                    className={css({
                      fontSize: "md",
                      fontWeight: "medium",
                      color: "fg.DEFAULT",
                      textDecoration: "underline",
                      textDecorationColor: "border",
                      textUnderlineOffset: "3px",
                      _hover: { color: "accent.DEFAULT" },
                    })}
                  >
                    {link.name}
                  </a>
                  <p
                    className={css({
                      fontSize: "sm",
                      color: "fg.muted",
                      lineHeight: "relaxed",
                      margin: 0,
                    })}
                  >
                    {link.description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
