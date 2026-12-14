import type { Metadata } from "next";
import { css, cx } from "@/styled-system/css";
import { cluster, container, grid, section, stack } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { DiscordJoinButton } from "@/components/DiscordJoinButton";
import { DISCORD_INVITE } from "@/lib/env";
import { DISCORD_STATS, DISCORD_STATS_DATE } from "@/content/discord-stats";
import {
  CHANNELS,
  CHANNEL_CATEGORIES,
  CHANNEL_PUBLIC_VERIFIED_DATE,
  CHANNEL_SNAPSHOT_DATE,
  CHANNEL_TYPE_LABELS,
  type ChannelCategory,
} from "@/content/channels";
import { japanesePageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  alternates: japanesePageAlternates("/channels"),
  title: "チャネル一覧",
  description: "ido-bata Discord サーバのチャネル構成。",
};

function groupByCategory(): ReadonlyArray<{
  category: ChannelCategory;
  channels: typeof CHANNELS;
}> {
  return CHANNEL_CATEGORIES.map((category) => ({
    category,
    channels: CHANNELS.filter((channel) => channel.category === category),
  }));
}

/**
 * チャネル一覧ページ。
 *
 * Layout:
 *   - breadcrumb strip (ホーム / Channels) at the top of `<main>`
 *   - page-opening band on `container({ size: "content" })`: left
 *     rail (eyebrow → h1 → lede → CTA) plus right rail (page
 *     metadata surface). Left-aligned grid composition — no centred
 *     hero band.
 *   - per-category band with a 2-up grid (`grid({ cols: 2 })`) so the
 *     cards don't collapse into a single left-aligned column
 *
 * When `CHANNELS` is empty the page
 * renders an empty-state paragraph instead of empty category headers.
 *
 * Refs:
 *   - Issue #20
 *   - .agents/skills/layout-system
 */
export default function ChannelsPage() {
  const invite = DISCORD_INVITE;
  const grouped = groupByCategory();
  const hasChannels = grouped.some(({ channels }) => channels.length > 0);

  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb items={[{ href: "/", label: "ホーム" }, { label: "Channels" }]} />

      <section aria-labelledby="channels-heading" className={cx(section({ variant: "flow" }))}>
        <div className={cx(grid({ cols: 12, gap: 6 }))}>
          {/* Left rail — copy + actions */}
          <div className={cx(stack({ gap: 4 }), css({ gridColumn: { base: "1", md: "span 7" } }))}>
            <p
              className={css({
                fontSize: "xs",
                fontWeight: "medium",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "fg.muted",
              })}
            >
              Channels
            </p>
            <h1
              id="channels-heading"
              className={css({
                fontSize: { base: "3xl", md: "4xl" },
                fontWeight: "bold",
                lineHeight: "tight",
                letterSpacing: "-0.02em",
                color: "fg.DEFAULT",
              })}
            >
              チャネル一覧
            </h1>
            <p
              className={css({
                maxW: "52ch",
                fontSize: { base: "md", md: "lg" },
                lineHeight: "relaxed",
                color: "fg.muted",
              })}
            >
              井戸端色の Discord サーバの主要カテゴリ・チャネル構成です。
              モデレーター専用チャネル（`#moderator-only`）は非公開のため除外しています。
              並び順はサーバ表示順に基づきます。 各カテゴリの位置やチャネル一覧は 随時変動するため、
              ここに掲載している数値・名前全体は {CHANNEL_SNAPSHOT_DATE}
              時点の snapshot です（ボイスチャネルの名称は {CHANNEL_PUBLIC_VERIFIED_DATE}
              に公開情報で再確認）。
            </p>
            {invite ? (
              <div className={cx(cluster({ gap: 3 }))}>
                <DiscordJoinButton href={invite} size="lg" />
              </div>
            ) : null}
          </div>

          {/* Right rail — page metadata */}
          <aside
            aria-label="ページ情報"
            className={cx(
              stack({ gap: 3 }),
              css({
                gridColumn: { base: "1", md: "span 5" },
                bg: "bg.subtle",
                borderRadius: "lg",
                padding: { base: "5", md: "6" },
                border: "1px solid",
                borderColor: "border.subtle",
                alignSelf: "stretch",
              }),
            )}
          >
            <p
              className={css({
                fontSize: "xs",
                fontWeight: "medium",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "fg.subtle",
              })}
            >
              ページ情報
            </p>
            <dl
              className={css({
                display: "grid",
                gridTemplateColumns: "auto 1fr",
                columnGap: "4",
                rowGap: "3",
                margin: 0,
                fontSize: "sm",
              })}
            >
              <dt className={css({ color: "fg.muted" })}>カテゴリ (snapshot)</dt>
              <dd className={css({ color: "fg.DEFAULT", margin: 0 })}>
                {CHANNEL_CATEGORIES.length}
              </dd>
              <dt className={css({ color: "fg.muted" })}>チャネル (snapshot)</dt>
              <dd className={css({ color: "fg.DEFAULT", margin: 0 })}>{CHANNELS.length}</dd>
              <dt className={css({ color: "fg.muted" })}>取得日時 (全体)</dt>
              <dd className={css({ color: "fg.DEFAULT", fontFamily: "mono", margin: 0 })}>
                {CHANNEL_SNAPSHOT_DATE}
              </dd>
              <dt className={css({ color: "fg.muted" })}>ボイス名称 再確認</dt>
              <dd className={css({ color: "fg.DEFAULT", fontFamily: "mono", margin: 0 })}>
                {CHANNEL_PUBLIC_VERIFIED_DATE}
              </dd>
              <dt className={css({ color: "fg.muted" })}>メンバー</dt>
              <dd className={css({ color: "fg.DEFAULT", margin: 0 })}>
                約{DISCORD_STATS.memberCount}人（オンライン 約{DISCORD_STATS.onlineCount}人、
                {DISCORD_STATS_DATE} 時点）
              </dd>
            </dl>
          </aside>
        </div>
      </section>

      {hasChannels ? (
        <section aria-label="カテゴリ別チャネル" className={cx(section({ variant: "flow" }))}>
          {grouped.map(({ category, channels }) =>
            channels.length === 0 ? null : (
              <div
                key={category}
                className={cx(
                  stack({ gap: 4 }),
                  // Each category is a flex child of the surrounding
                  // `section({ variant: "flow" })` which sets
                  // `align-items: flex-start`. Without an explicit
                  // width the wrapper shrinks to its content width
                  // (the 2-up card grid would then be ~700px instead
                  // of the full content-area width ~1088px, breaking
                  // the page-edge alignment with the header right rail).
                  // Same root cause as the People / Reference section
                  // fix in `recipes.ts` `grid.base.width: 100%` —
                  // we apply the same `width: 100%` here because the
                  // wrapper is a non-grid flex child that also needs
                  // explicit width to stretch.
                  css({ width: "100%" }),
                )}
              >
                <div
                  className={cx(
                    cluster({ justify: "between" }),
                    css({
                      width: "100%",
                      pb: "2",
                      borderBottom: "1px solid",
                      borderColor: "border.subtle",
                    }),
                  )}
                >
                  <h2
                    className={css({
                      fontSize: "xl",
                      fontWeight: "semibold",
                      color: "fg.DEFAULT",
                      letterSpacing: "-0.01em",
                    })}
                  >
                    {category}
                  </h2>
                  <span
                    className={css({ fontSize: "sm", color: "fg.subtle", whiteSpace: "nowrap" })}
                  >
                    {channels.length} チャネル
                  </span>
                </div>
                <ul
                  className={cx(
                    grid({ cols: 2, gap: 4 }),
                    css({ listStyle: "none", margin: 0, padding: 0, width: "100%" }),
                  )}
                >
                  {channels.map((channel) => (
                    <li
                      key={`${channel.category}::${channel.name}`}
                      className={cx(
                        css({
                          display: "flex",
                          flexDirection: "column",
                          gap: "2",
                          p: "4",
                          borderRadius: "lg",
                          border: "1px solid",
                          borderColor: "border",
                          bg: "bg.canvas",
                        }),
                      )}
                    >
                      <div className={cx(cluster({ justify: "between" }), css({ width: "100%" }))}>
                        <span
                          className={cx(
                            cluster({ gap: 1 }),
                            css({ fontFamily: "mono", color: "fg.DEFAULT" }),
                          )}
                        >
                          <span aria-hidden="true" className={css({ color: "fg.subtle" })}>
                            #
                          </span>
                          <span
                            className={css({
                              fontSize: "md",
                              fontWeight: "semibold",
                              color: "fg.DEFAULT",
                            })}
                          >
                            {channel.name}
                          </span>
                        </span>
                        <span
                          className={css({
                            px: "2",
                            py: "1",
                            borderRadius: "full",
                            bg: "bg.subtle",
                            color: "fg.subtle",
                            fontSize: "xs",
                            whiteSpace: "nowrap",
                          })}
                        >
                          {CHANNEL_TYPE_LABELS[channel.type]}
                        </span>
                      </div>
                      {/* Channels without an on-server topic (#ようこそ /
                          #自己紹介 / Legacy entries) render no copy —
                          an empty paragraph would read as a rendering
                          defect, and inventing a purpose would violate
                          the #101 no-invented-copy policy. */}
                      {channel.description ? (
                        <p
                          className={css({
                            fontSize: "sm",
                            lineHeight: "relaxed",
                            color: "fg.muted",
                          })}
                        >
                          {channel.description}
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>
            ),
          )}
        </section>
      ) : (
        <section className={cx(section({ variant: "flow" }))}>
          <p
            className={css({
              fontSize: "md",
              color: "fg.muted",
              lineHeight: "relaxed",
              textAlign: "center",
            })}
          >
            チャネル情報はまだ登録されていません。
          </p>
        </section>
      )}
    </main>
  );
}
