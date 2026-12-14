import Image from "next/image";
import Link from "next/link";
import { css, cx } from "@/styled-system/css";
import { container } from "@/styles/recipes";
import { ADMINISTRATOR } from "@/content/community";
import { DISCORD_INVITE } from "@/lib/env";
import { getChromeCopy, type Locale } from "@/lib/i18n";

/**
 * Minimal footer (v0.7.0 redesign, issue #173).
 *
 * The footer is an identification + auxiliary band, not a sitemap: the
 * header (and its mobile menu) carries the routes. Content:
 *   - brand stamp + one-line description
 *   - auxiliary links (rules / FAQ / contact / search) in a wrapping row
 *   - external identity links (GitHub / X)
 *   - copyright
 *
 * The philosophy block moved to /about (single canonical home), the
 * 13-link Explore list was replaced by the header's site menu, and the
 * administrator block moved to /about — none of them belong at the
 * bottom of every page.
 */
export function Footer({ locale = "ja" }: { locale?: Locale }) {
  const copy = getChromeCopy(locale);
  return (
    <footer
      className={css({
        width: "100%",
        marginTop: "auto",
        borderTop: "1px solid",
        borderColor: "border.hairline",
        bg: "bg.canvas",
      })}
    >
      <div
        className={cx(container({ size: "content" }), css({ paddingTop: "7", paddingBottom: "5" }))}
      >
        <div
          className={css({
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "4",
          })}
        >
          <div
            className={css({
              display: "flex",
              alignItems: "center",
              gap: "3",
              minWidth: "0",
            })}
          >
            <Image
              src="/ido-bata-icon.jpg"
              alt=""
              width={36}
              height={36}
              className={css({ width: "9", height: "9", borderRadius: "full" })}
            />
            <div className={css({ minWidth: "0" })}>
              <p
                className={css({
                  margin: 0,
                  fontSize: "sm",
                  fontWeight: "semibold",
                  color: "fg.DEFAULT",
                })}
              >
                ido-bata
              </p>
              <p
                className={css({
                  margin: 0,
                  fontSize: "xs",
                  color: "fg.subtle",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                })}
              >
                {copy.footer.taglineShort}
              </p>
            </div>
          </div>

          <nav
            aria-label={copy.footer.siteNavLabel}
            className={css({
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              columnGap: "4",
              rowGap: "2",
            })}
          >
            <Link href="/community/rules" className={footerLink}>
              {locale === "en" ? "Rules" : copy.footer.rulesLink}
            </Link>
            <Link href="/faq" className={footerLink}>
              FAQ
            </Link>
            <Link href="/contact" className={footerLink}>
              {locale === "en" ? "Contact" : copy.footer.contactLink}
            </Link>
            <Link href="/search" className={footerLink}>
              {copy.searchNavLabel}
            </Link>
            <a
              href="https://github.com/ido-bata"
              target="_blank"
              rel="noopener noreferrer"
              className={footerLink}
            >
              GitHub ↗
            </a>
            <a
              href={ADMINISTRATOR.xUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={footerLink}
            >
              X ↗
            </a>
          </nav>
        </div>

        <p
          className={css({
            marginTop: "5",
            margin: 0,
            paddingTop: "4",
            borderTop: "1px solid",
            borderColor: "border.hairline",
            color: "fg.subtle",
            fontSize: "xs",
          })}
        >
          © {new Date().getFullYear()} ido-bata
          {DISCORD_INVITE ? (
            <span className={css({ marginInlineStart: "2" })}>
              ·{" "}
              <a
                href={DISCORD_INVITE}
                target="_blank"
                rel="noopener noreferrer"
                className={footerLink}
              >
                Discord
              </a>
            </span>
          ) : null}
        </p>
      </div>
    </footer>
  );
}

const footerLink = css({
  color: "fg.muted",
  fontSize: "sm",
  textDecoration: "none",
  _hover: { color: "fg.DEFAULT", textDecoration: "underline" },
  _focusVisible: {
    outline: "2px solid",
    outlineColor: "accent.DEFAULT",
    outlineOffset: "2px",
  },
});
