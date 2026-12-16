"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { DISCORD_INVITE } from "@/lib/env";
import { ThemeToggle } from "@/components/ThemeToggle";
import { DiscordJoinButton } from "@/components/DiscordJoinButton";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { SITE_LINKS, navLabel } from "@/content/nav";
import { getChromeCopy, type Locale } from "@/lib/i18n";
import { css, cx } from "@/styled-system/css";
import { container } from "@/styles/recipes";

/**
 * Site-wide header (v0.7.0 redesign, issue #173).
 *
 * Every route is reachable from the chrome itself, on every viewport:
 * - desktop (`md` up): primary nav (底力タイム / プロジェクト / チャネル)
 *   + 検索 link, then the action cluster (theme / language / Discord CTA);
 * - mobile: a menu button opens a flat panel with `SITE_LINKS` + 検索 +
 *   the Discord CTA. The footer no longer doubles as the sitemap.
 *
 * Client component because the menu needs open/close state. The panel
 * closes on route change (links navigate), on Escape, and when a click
 * lands outside it. `aria-expanded` / `aria-controls` keep the toggle
 * announced correctly.
 */
export function Header({ locale = "ja" }: { locale?: Locale }) {
  const copy = getChromeCopy(locale);
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  const rootRef = useRef<HTMLElement>(null);

  // Close the menu whenever the route changes (a link was followed).
  // Adjusting state during render — the React-sanctioned pattern for
  // "reset state when a prop changes" — avoids a cascading render pass.
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMenuOpen(false);
  }

  // Close the desktop「もっと見る」disclosure whenever the route changes
  // (the native <details> state survives client-side navigation).
  useEffect(() => {
    document
      .querySelectorAll("header details[open]")
      .forEach((details) => details.removeAttribute("open"));
  }, [pathname]);

  // Escape closes the menu while it is open.
  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  // A click outside the header root closes the menu.
  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [menuOpen]);

  const primaryLinks = SITE_LINKS.slice(1, 4); // 底力タイム / プロジェクト / チャネル
  // Desktop keeps only the three primary destinations visible; everything
  // else folds into the「もっと見る」disclosure so the header stays short
  // without hiding the routes (the mobile menu lists all of them).
  const secondaryLinks = [SITE_LINKS[0], ...SITE_LINKS.slice(4)];

  return (
    <header
      ref={rootRef}
      className={css({
        width: "100%",
        bg: "bg.canvas",
        position: "sticky",
        top: "0",
        zIndex: "100",
        backdropFilter: "saturate(180%) blur(8px)",
      })}
    >
      <div
        className={cx(
          container({ size: "content" }),
          css({
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "4",
            py: "3",
          }),
        )}
      >
        <Link
          href="/"
          aria-label={copy.homeLinkLabel}
          className={css({
            display: "inline-flex",
            alignItems: "center",
            gap: "2",
            color: "fg",
            textDecoration: "none",
            fontWeight: "semibold",
            letterSpacing: "-0.01em",
          })}
        >
          <Image
            src="/ido-bata-icon.jpg"
            alt=""
            width={32}
            height={32}
            className={css({
              width: "8",
              height: "8",
              borderRadius: "full",
              border: "1px solid",
              borderColor: "border.subtle",
              flexShrink: 0,
            })}
          />
          <span className={css({ fontSize: "md" })}>ido-bata</span>
        </Link>

        <nav
          aria-label={copy.primaryNavLabel}
          className={css({
            display: { base: "none", md: "flex" },
            alignItems: "center",
            gap: "4",
            marginLeft: "auto",
          })}
        >
          {primaryLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={pathname === link.href ? "page" : undefined}
              className={css({
                color: "fg.muted",
                fontSize: "sm",
                textDecoration: "none",
                borderRadius: "sm",
                _hover: { color: "fg" },
                _focusVisible: {
                  outline: "2px solid",
                  outlineColor: "accent",
                  outlineOffset: "2px",
                },
              })}
            >
              {navLabel(link, locale)}
            </Link>
          ))}
          {/* Desktop-only disclosure with the secondary routes. */}
          <details
            className={css({
              position: "relative",
              display: { base: "none", md: "inline-block" },
            })}
          >
            <summary
              className={css({
                display: "inline-flex",
                alignItems: "center",
                fontSize: "sm",
                color: "fg.muted",
                listStyle: "none",
                cursor: "pointer",
                borderRadius: "sm",
                _hover: { color: "fg" },
                _focusVisible: {
                  outline: "2px solid",
                  outlineColor: "accent",
                  outlineOffset: "2px",
                },
              })}
            >
              {copy.moreLabel}
            </summary>
            <nav
              aria-label={copy.secondaryNavLabel}
              className={css({
                position: "absolute",
                top: "calc(100% + 4px)",
                right: 0,
                display: "grid",
                gap: "0.5",
                padding: "2",
                bg: "bg.canvas",
                border: "1px solid",
                borderColor: "border",
                borderRadius: "lg",
                boxShadow: "md",
                zIndex: "110",
              })}
            >
              {secondaryLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={css({
                    paddingX: "3",
                    paddingY: "2",
                    fontSize: "sm",
                    whiteSpace: "nowrap",
                    color: "fg.muted",
                    textDecoration: "none",
                    borderRadius: "sm",
                    _hover: { bg: "bg.subtle", color: "fg" },
                    _focusVisible: {
                      outline: "2px solid",
                      outlineColor: "accent",
                      outlineOffset: "-2px",
                    },
                  })}
                >
                  {navLabel(link, locale)}
                </Link>
              ))}
            </nav>
          </details>
          <Link
            href="/search"
            aria-current={pathname === "/search" ? "page" : undefined}
            className={css({
              color: "fg.muted",
              fontSize: "sm",
              textDecoration: "none",
              borderRadius: "sm",
              _hover: { color: "fg" },
              _focusVisible: {
                outline: "2px solid",
                outlineColor: "accent",
                outlineOffset: "2px",
              },
            })}
          >
            {copy.searchNavLabel}
          </Link>
        </nav>

        <div
          className={css({
            display: "flex",
            alignItems: "center",
            gap: "2",
            marginLeft: { base: "auto", md: "0" },
          })}
        >
          <ThemeToggle locale={locale} />
          <LanguageSwitcher locale={locale} />
          {/* Desktop-only CTA — the mobile menu carries it instead. */}
          {DISCORD_INVITE ? (
            <div className={css({ display: { base: "none", md: "block" } })}>
              <DiscordJoinButton href={DISCORD_INVITE} label={copy.discordCta} size="sm" />
            </div>
          ) : null}
          {/* Mobile menu toggle — the only nav affordance under `md`. */}
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="site-menu-panel"
            aria-label={menuOpen ? copy.menuCloseLabel : copy.menuOpenLabel}
            onClick={() => setMenuOpen((open) => !open)}
            className={css({
              display: { base: "inline-flex", md: "none" },
              alignItems: "center",
              justifyContent: "center",
              width: "9",
              height: "9",
              borderRadius: "sm",
              border: "1px solid",
              borderColor: "border.subtle",
              bg: "transparent",
              color: "fg.muted",
              cursor: "pointer",
              _hover: { color: "fg", borderColor: "border.strong" },
              _focusVisible: {
                outline: "2px solid",
                outlineColor: "accent",
                outlineOffset: "2px",
              },
            })}
          >
            <svg
              aria-hidden="true"
              width="18"
              height="18"
              viewBox="0 0 18 18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              {menuOpen ? (
                <path d="M4 4l10 10M14 4L4 14" strokeLinecap="round" />
              ) : (
                <path d="M2.5 5h13M2.5 9h13M2.5 13h13" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu panel — flat list of every route + 検索 + CTA. */}
      {menuOpen ? (
        <nav
          id="site-menu-panel"
          aria-label={copy.primaryNavLabel}
          className={css({
            display: { base: "block", md: "none" },
            borderTop: "1px solid",
            borderColor: "border.hairline",
            bg: "bg.canvas",
          })}
        >
          <div
            className={cx(
              container({ size: "content" }),
              css({ display: "flex", flexDirection: "column", paddingBlock: "3", gap: "1" }),
            )}
          >
            {SITE_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={pathname === link.href ? "page" : undefined}
                className={css({
                  paddingInline: "3",
                  paddingBlock: "2.5",
                  borderRadius: "sm",
                  fontSize: "md",
                  color: "fg.muted",
                  textDecoration: "none",
                  _hover: { bg: "bg.subtle", color: "fg" },
                  _focusVisible: {
                    outline: "2px solid",
                    outlineColor: "accent",
                    outlineOffset: "-2px",
                  },
                })}
              >
                {navLabel(link, locale)}
              </Link>
            ))}
            {DISCORD_INVITE ? (
              <div className={css({ padding: "3", paddingTop: "2" })}>
                <DiscordJoinButton href={DISCORD_INVITE} label={copy.discordCta} size="md" />
              </div>
            ) : null}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
