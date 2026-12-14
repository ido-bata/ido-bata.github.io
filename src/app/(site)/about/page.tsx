import type { Metadata } from "next";
import Image from "next/image";
import { css, cx } from "@/styled-system/css";
import { container, grid, section, stack } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ADMINISTRATOR, ABOUT_SECTIONS, CONTRIBUTION_LINKS } from "@/content/community";
import { EXTERNAL_LINKS } from "@/content/links";
import { japanesePageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  alternates: japanesePageAlternates("/about"),
  title: "About",
  description: "いど端 Discord サーバーの運営・理念と、公式サイト・外部リンクの案内。",
};

const eyebrow = css({
  fontSize: "xs",
  fontWeight: "medium",
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  color: "fg.muted",
});

const ledeParagraph = css({
  fontSize: { base: "md", md: "lg" },
  color: "fg.muted",
  lineHeight: "relaxed",
});

const linkRowHeading = css({
  display: "inline-flex",
  alignItems: "baseline",
  gap: "2",
  width: "fit-content",
});

const linkRowArrow = css({
  color: "fg.subtle",
  fontSize: "sm",
});

const linkRowDescription = css({
  fontSize: "sm",
  color: "fg.muted",
  lineHeight: "relaxed",
  margin: 0,
});

/**
 * /about — who runs the server, why it exists, and where its source and
 * related accounts live.
 *
 * Second pass: three bands (運営 / 理念 / このサイト) instead of six
 * numbered ones; the join band is gone (the header CTA and /welcome
 * carry it); external links are plain rows, not giant cards.
 */
export default function AboutPage() {
  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb items={[{ href: "/", label: "ホーム" }, { label: "About" }]} />

      {/* 運営 — the administrator + one-line identity */}
      <section aria-labelledby="about-title" className={cx(section({ variant: "flow" }))}>
        <div className={cx(grid({ cols: 12, gap: 6 }), css({ alignItems: "end" }))}>
          <div className={cx(stack({ gap: 5 }), css({ gridColumn: { base: "1", md: "span 5" } }))}>
            <p className={eyebrow}>About</p>
            <h1
              id="about-title"
              className={css({
                fontSize: { base: "3xl", md: "5xl" },
                fontWeight: "bold",
                lineHeight: "tight",
                letterSpacing: "-0.03em",
                color: "fg",
              })}
            >
              いど端について
            </h1>
            <p className={ledeParagraph}>
              クリエイターやエンジニアが、制作や開発を実際に進めるための Discord サーバーです。
            </p>
          </div>
          <aside
            aria-label="管理者"
            className={cx(
              stack({ gap: 3 }),
              css({
                gridColumn: { base: "1", md: "6 / span 7" },
                padding: { base: "4", md: "6" },
                bg: "bg.subtle",
                borderRadius: "xl",
              }),
            )}
          >
            <Image
              src={ADMINISTRATOR.profileImageUrl}
              alt={`${ADMINISTRATOR.name}のプロフィール写真`}
              width={80}
              height={80}
              className={css({
                width: { base: "16", md: "20" },
                height: { base: "16", md: "20" },
                borderRadius: "full",
              })}
            />
            <div>
              <h2 className={css({ fontSize: "xl", fontWeight: "bold", color: "fg" })}>
                {ADMINISTRATOR.name}
              </h2>
              <p className={roleStyle}>{ADMINISTRATOR.role}</p>
            </div>
            <p
              className={css({
                fontSize: "sm",
                color: "fg.muted",
                lineHeight: "relaxed",
                margin: 0,
              })}
            >
              {ADMINISTRATOR.summary}
            </p>
          </aside>
        </div>
      </section>

      {/* 理念 — why the server exists */}
      <section
        aria-labelledby="about-principle-heading"
        className={cx(
          section({ variant: "flow" }),
          css({ borderTop: "1px solid", borderColor: "border.hairline" }),
        )}
      >
        <div className={cx(grid({ cols: 12, gap: 6 }))}>
          <div className={css({ gridColumn: { base: "1", md: "span 4" } })}>
            <h2
              id="about-principle-heading"
              className={css({
                fontSize: "2xl",
                fontWeight: "bold",
                color: "fg",
              })}
            >
              理念
            </h2>
          </div>
          <div
            className={cx(
              stack({ gap: 5 }),
              css({ gridColumn: { base: "1", md: "span 8" }, maxW: "64ch" }),
            )}
          >
            {/* Contribute (3rd item) is folded into the このサイト band
                below — rendering it here too duplicated the Issues link. */}
            {ABOUT_SECTIONS.filter((item) => item.kind !== "Contribute").map((item) => (
              <div key={item.kind} className={cx(stack({ gap: 2 }))}>
                <h3 className={css({ fontSize: "lg", fontWeight: "semibold", color: "fg" })}>
                  {item.title}
                </h3>
                <p
                  className={css({
                    fontSize: "md",
                    color: "fg.muted",
                    lineHeight: "relaxed",
                    margin: 0,
                  })}
                >
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* このサイト — repository, issues, guide, external links */}
      <section
        aria-labelledby="about-site-heading"
        className={cx(
          section({ variant: "flow" }),
          css({ borderTop: "1px solid", borderColor: "border.hairline" }),
        )}
      >
        <div className={cx(grid({ cols: 12, gap: 6 }))}>
          <div className={css({ gridColumn: { base: "1", md: "span 4" } })}>
            <h2
              id="about-site-heading"
              className={css({
                fontSize: "2xl",
                fontWeight: "bold",
                color: "fg",
              })}
            >
              このサイト
            </h2>
          </div>
          <div
            className={cx(
              stack({ gap: 2 }),
              css({ gridColumn: { base: "1", md: "span 8" }, maxW: "64ch", width: "100%" }),
            )}
          >
            {CONTRIBUTION_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className={linkRow}
              >
                <span className={linkRowHeading}>
                  <strong className={css({ fontSize: "md", fontWeight: "semibold" })}>
                    {link.label}
                  </strong>
                  <span aria-hidden="true" className={linkRowArrow}>
                    ↗
                  </span>
                </span>
                <span className={linkRowDescription}>{link.description}</span>
              </a>
            ))}
            {EXTERNAL_LINKS.map((link) => (
              <a
                key={link.url}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className={linkRow}
              >
                <span className={linkRowHeading}>
                  <strong className={css({ fontSize: "md", fontWeight: "semibold" })}>
                    {link.name}
                  </strong>
                  <span aria-hidden="true" className={linkRowArrow}>
                    ↗
                  </span>
                </span>
                <span className={linkRowDescription}>{link.description}</span>
              </a>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

const roleStyle = css({
  color: "fg.muted",
  lineHeight: "relaxed",
});

const linkRow = css({
  display: "flex",
  flexDirection: "column",
  gap: "1",
  width: "100%",
  color: "fg",
  textDecoration: "none",
  paddingY: "3",
  _hover: { color: "accent" },
  _focusVisible: { outline: "2px solid", outlineColor: "accent", outlineOffset: "2px" },
});
