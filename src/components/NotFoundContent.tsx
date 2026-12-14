import Link from "next/link";
import { css, cx } from "@/styled-system/css";
import { cluster, container, grid, section } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { DiscordJoinButton } from "@/components/DiscordJoinButton";
import { DISCORD_INVITE } from "@/lib/env";

const NAV_LINKS = [
  { href: "/", label: "トップへ戻る" },
  { href: "/about", label: "About を見る" },
  { href: "/faq", label: "FAQ を見る" },
  { href: "/community/rules", label: "サーバルールを見る" },
  { href: "/channels", label: "チャネル一覧を見る" },
  { href: "/news", label: "News を見る" },
] as const;

/**
 * 404 UI (shared by `src/app/global-not-found.tsx`, Issue #170 / #23).
 *
 * Lives outside the app directory because with two root layouts there
 * is no single root layout to compose a route-level not-found from —
 * Next's `global-not-found` convention renders this UI in a full
 * document produced by `src/app/global-not-found.tsx`.
 *
 * Layout:
 *   - breadcrumb strip (ホーム / 見つかりません) at the top of
 *     `<main>` so the user can recover with one click even on a 404
 *   - page-opening band on `container({ size: "content" })` (same
 *     width as the rest of the site): 404 mark → h1 → lede → CTA.
 *     The「ページ情報」self-description rail was removed in the
 *     v0.7.0 redesign (spec §2 / issue #173).
 *   - balanced 2-up grid of nav chips (`grid({ cols: 2 })`) below.
 *
 * The nav links are constrained to routes that actually exist so the
 * page never advertises a 404 destination.
 */
export function NotFoundContent() {
  const invite = DISCORD_INVITE;

  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb items={[{ href: "/", label: "ホーム" }, { label: "見つかりません" }]} />

      <section className={cx(section({ variant: "flow" }))}>
        <p
          aria-hidden="true"
          className={css({
            fontSize: "5xl",
            fontWeight: "bold",
            lineHeight: "tight",
            letterSpacing: "-0.04em",
            color: "fg.muted",
            fontFamily: "mono",
          })}
        >
          404
        </p>

        <h1
          className={css({
            fontSize: { base: "2xl", md: "3xl" },
            fontWeight: "semibold",
            lineHeight: "tight",
            letterSpacing: "-0.02em",
            color: "fg.DEFAULT",
          })}
        >
          ページが見つかりません
        </h1>

        <p
          className={css({
            fontSize: "md",
            lineHeight: "relaxed",
            color: "fg.muted",
            maxW: "48ch",
          })}
        >
          お探しのページは移動・削除されたか、URL が正しくない可能性があります。
          下のリンクから他のページへお進みください。
        </p>

        {invite ? (
          <div>
            <DiscordJoinButton href={invite} size="lg" />
          </div>
        ) : null}
      </section>

      <section className={cx(section({ variant: "flow" }))}>
        <h2
          className={css({
            fontSize: "sm",
            fontWeight: "medium",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "fg.muted",
          })}
        >
          サイト内ナビゲーション
        </h2>
        <ul
          className={cx(
            grid({ cols: 2, gap: 3 }),
            css({ listStyle: "none", margin: 0, padding: 0 }),
          )}
        >
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={cx(
                  cluster({ justify: "center" }),
                  css({
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    height: "10",
                    px: "4",
                    borderRadius: "md",
                    border: "1px solid",
                    borderColor: "border",
                    bg: "bg.canvas",
                    color: "fg.DEFAULT",
                    fontSize: "sm",
                    fontWeight: "medium",
                    textDecoration: "none",
                    textAlign: "center",
                    _hover: { bg: "bg.subtle", borderColor: "border.strong" },
                    _focusVisible: {
                      outlineWidth: "2px",
                      outlineStyle: "solid",
                      outlineColor: "accent",
                      outlineOffset: "2px",
                    },
                  }),
                )}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
