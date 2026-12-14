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
  type ChannelCategory,
} from "@/content/channels";
import {
  CHANNEL_CATEGORY_LABELS_EN,
  CHANNEL_TYPE_LABELS_EN,
  channelDescriptionEn,
} from "@/content/i18n/channels.en";
import { englishPageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Channels",
  description:
    "The channel structure of the ido-bata Discord server. (English version of /channels)",
  alternates: englishPageAlternates("/channels"),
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
 * English twin of the Japanese `/channels` page (Issue #23).
 *
 * Channel names stay verbatim (they are the on-server Discord strings);
 * category names and channel topics are translated. Channels without an
 * on-server topic render no description — same no-invented-copy policy
 * as the Japanese page.
 */
export default function ChannelsPageEn() {
  const invite = DISCORD_INVITE;
  const grouped = groupByCategory();
  const hasChannels = grouped.some(({ channels }) => channels.length > 0);

  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb items={[{ href: "/en/", label: "Home" }, { label: "Channels" }]} />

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
              Channels
            </h1>
            <p
              className={css({
                maxW: "52ch",
                fontSize: { base: "md", md: "lg" },
                lineHeight: "relaxed",
                color: "fg.muted",
              })}
            >
              The main categories and channel structure of the ido-bata Discord server. The
              moderator-only channel (`#moderator-only`) is excluded because it is private. The
              order follows the server display order. Categories and channels change over time, so
              the numbers and names listed here are a snapshot as of {CHANNEL_SNAPSHOT_DATE} (voice
              channel names re-verified against public information on {CHANNEL_PUBLIC_VERIFIED_DATE}
              ). Channel names are shown verbatim in Japanese as they appear on the server.
            </p>
            {invite ? (
              <div className={cx(cluster({ gap: 3 }))}>
                <DiscordJoinButton href={invite} size="lg" />
              </div>
            ) : null}
          </div>

          {/* Right rail — page metadata */}
          <aside
            aria-label="Page information"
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
              Page information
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
              <dt className={css({ color: "fg.muted" })}>Categories (snapshot)</dt>
              <dd className={css({ color: "fg.DEFAULT", margin: 0 })}>
                {CHANNEL_CATEGORIES.length}
              </dd>
              <dt className={css({ color: "fg.muted" })}>Channels (snapshot)</dt>
              <dd className={css({ color: "fg.DEFAULT", margin: 0 })}>{CHANNELS.length}</dd>
              <dt className={css({ color: "fg.muted" })}>Snapshot date</dt>
              <dd className={css({ color: "fg.DEFAULT", fontFamily: "mono", margin: 0 })}>
                {CHANNEL_SNAPSHOT_DATE}
              </dd>
              <dt className={css({ color: "fg.muted" })}>Voice names re-verified</dt>
              <dd className={css({ color: "fg.DEFAULT", fontFamily: "mono", margin: 0 })}>
                {CHANNEL_PUBLIC_VERIFIED_DATE}
              </dd>
              <dt className={css({ color: "fg.muted" })}>Members</dt>
              <dd className={css({ color: "fg.DEFAULT", margin: 0 })}>
                about {DISCORD_STATS.memberCount} (about {DISCORD_STATS.onlineCount} online, as of{" "}
                {DISCORD_STATS_DATE})
              </dd>
            </dl>
          </aside>
        </div>
      </section>

      {hasChannels ? (
        <section aria-label="Channels by category" className={cx(section({ variant: "flow" }))}>
          {grouped.map(({ category, channels }) =>
            channels.length === 0 ? null : (
              <div
                key={category}
                className={cx(
                  stack({ gap: 4 }),
                  // Same explicit `width: 100%` as the Japanese page —
                  // each category wrapper is a non-grid flex child that
                  // needs explicit width to keep the page-edge alignment
                  // (see the Japanese page's comment for the full cause).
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
                    {CHANNEL_CATEGORY_LABELS_EN[category]}
                  </h2>
                  <span
                    className={css({ fontSize: "sm", color: "fg.subtle", whiteSpace: "nowrap" })}
                  >
                    {channels.length} channels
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
                          {CHANNEL_TYPE_LABELS_EN[channel.type]}
                        </span>
                      </div>
                      {channelDescriptionEn(channel) ? (
                        <p
                          className={css({
                            fontSize: "sm",
                            lineHeight: "relaxed",
                            color: "fg.muted",
                          })}
                        >
                          {channelDescriptionEn(channel)}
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
            No channel information has been added yet.
          </p>
        </section>
      )}
    </main>
  );
}
