import type { Metadata } from "next";
import { css, cx } from "@/styled-system/css";
import { container, grid, section, stack } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { EXTERNAL_LINKS } from "@/content/links";
import { EXTERNAL_LINKS_EN } from "@/content/i18n/links.en";
import { englishPageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Links",
  description:
    "External services and accounts related to the ido-bata community. (English version of /links)",
  alternates: englishPageAlternates("/links"),
};

const listStyle = css({
  display: "flex",
  flexDirection: "column",
  listStyle: "none",
  margin: 0,
  padding: 0,
});

/**
 * English twin of the Japanese `/links` page (Issue #23).
 *
 * Compatibility page (spec §3): the canonical link content now lives on
 * `/en/about`; this page stays as the compact list of the same links,
 * one row per link with a one-line purpose.
 *
 * `EXTERNAL_LINKS` lists only accounts / sites whose existence is
 * verified (see `src/content/links.ts`); the descriptions are translated
 * here. The homepage / repository links on other pages are external to
 * this page and unchanged.
 */
export default function LinksPageEn() {
  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb items={[{ href: "/en/", label: "Home" }, { label: "Links" }]} />

      <section aria-labelledby="links-heading" className={cx(section({ variant: "flow" }))}>
        <div className={cx(grid({ cols: 12, gap: 6 }))}>
          <div className={cx(stack({ gap: 4 }), css({ gridColumn: { base: "1", md: "span 8" } }))}>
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
              className={css({
                fontSize: { base: "3xl", md: "4xl" },
                fontWeight: "bold",
                lineHeight: "tight",
                letterSpacing: "-0.02em",
                color: "fg.DEFAULT",
              })}
            >
              Links
            </h1>
            <p
              className={css({
                fontSize: "md",
                color: "fg.muted",
                lineHeight: "relaxed",
                maxW: "48ch",
              })}
            >
              External services and accounts related to the ido-bata community.
            </p>
          </div>
        </div>
      </section>

      <section aria-label="External links" className={cx(section({ variant: "flow" }))}>
        <ul className={listStyle}>
          {EXTERNAL_LINKS.map((link) => {
            const copy = EXTERNAL_LINKS_EN[link.url];
            return (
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
                    target="_blank"
                    rel="noopener noreferrer"
                    className={css({
                      fontSize: "md",
                      fontWeight: "medium",
                      color: "fg.DEFAULT",
                      textDecoration: "none",
                      _hover: { color: "accent.DEFAULT" },
                    })}
                  >
                    {copy?.name ?? link.name}
                  </a>
                  <p
                    className={css({
                      fontSize: "sm",
                      color: "fg.muted",
                      lineHeight: "relaxed",
                      margin: 0,
                    })}
                  >
                    {copy?.description ?? link.description}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </main>
  );
}
