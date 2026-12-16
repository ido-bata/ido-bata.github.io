import type { Metadata } from "next";
import Image from "next/image";
import { css, cx } from "@/styled-system/css";
import { container, grid, section, stack } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ADMINISTRATOR, CONTRIBUTION_LINKS } from "@/content/community";
import { EXTERNAL_LINKS } from "@/content/links";
import {
  ADMINISTRATOR_EN,
  ABOUT_SECTIONS_EN,
  CONTRIBUTION_LINKS_EN,
} from "@/content/i18n/community.en";
import { EXTERNAL_LINKS_EN } from "@/content/i18n/links.en";
import { englishPageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "About",
  description:
    "How the ido-bata Discord server is run, the principles behind it, and this website — repository, issues and external links.",
  alternates: englishPageAlternates("/about"),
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
 * English twin of the Japanese /about page: three bands — 運営
 * (administrator), 理念 (principles) and このサイト (repository /
 * issues / guide / external links). Mirrors the ja restructure; the
 * join band is gone (the header CTA and /en/welcome carry it).
 */
export default function AboutPageEn() {
  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb items={[{ href: "/en/", label: "Home" }, { label: "About" }]} />

      {/* Administrator */}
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
              About ido-bata
            </h1>
            <p className={ledeParagraph}>
              A Discord server where creators and engineers actually move their making and
              development forward.
            </p>
          </div>
          <aside
            aria-label="Administrator"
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
              alt={`Profile photo of ${ADMINISTRATOR.name}`}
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
              <p className={roleStyle}>{ADMINISTRATOR_EN.role}</p>
            </div>
            <p
              className={css({
                fontSize: "sm",
                color: "fg.muted",
                lineHeight: "relaxed",
                margin: 0,
              })}
            >
              {ADMINISTRATOR_EN.summary}
            </p>
          </aside>
        </div>
      </section>

      {/* Principles */}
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
              className={css({ fontSize: "2xl", fontWeight: "bold", color: "fg" })}
            >
              Principles
            </h2>
          </div>
          <div
            className={cx(
              stack({ gap: 5 }),
              css({ gridColumn: { base: "1", md: "span 8" }, maxW: "64ch" }),
            )}
          >
            {ABOUT_SECTIONS_EN.filter((item) => item.kind !== "Contribute").map((item) => (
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

      {/* This website */}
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
              className={css({ fontSize: "2xl", fontWeight: "bold", color: "fg" })}
            >
              This website
            </h2>
          </div>
          <div
            className={cx(
              stack({ gap: 2 }),
              css({ gridColumn: { base: "1", md: "span 8" }, maxW: "64ch", width: "100%" }),
            )}
          >
            {CONTRIBUTION_LINKS.map((link) => {
              const copy = CONTRIBUTION_LINKS_EN[link.kind];
              return (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkRow}
                >
                  <span className={linkRowHeading}>
                    <strong className={css({ fontSize: "md", fontWeight: "semibold" })}>
                      {copy.label}
                    </strong>
                    <span aria-hidden="true" className={linkRowArrow}>
                      ↗
                    </span>
                  </span>
                  <span className={linkRowDescription}>{copy.description}</span>
                </a>
              );
            })}
            {EXTERNAL_LINKS.map((link) => {
              const copy = EXTERNAL_LINKS_EN[link.url];
              return (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkRow}
                >
                  <span className={linkRowHeading}>
                    <strong className={css({ fontSize: "md", fontWeight: "semibold" })}>
                      {copy.name}
                    </strong>
                    <span aria-hidden="true" className={linkRowArrow}>
                      ↗
                    </span>
                  </span>
                  <span className={linkRowDescription}>{copy.description}</span>
                </a>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
