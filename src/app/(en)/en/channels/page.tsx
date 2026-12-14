import type { Metadata } from "next";
import { css, cx } from "@/styled-system/css";
import { cluster, container, section, stack } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import {
  CHANNELS,
  CHANNEL_CATEGORIES,
  CHANNEL_SNAPSHOT_DATE,
  type ChannelCategory,
} from "@/content/channels";
import {
  CHANNEL_CATEGORY_LABELS_EN,
  CHANNEL_TYPE_LABELS_EN,
  channelDescriptionEn,
} from "@/content/i18n/channels.en";
import { englishPageAlternates } from "@/lib/i18n";

/** Anchor id for a category heading (used by the in-page jump row). */
function slugify(category: string): string {
  return encodeURIComponent(category.toLowerCase().replaceAll(" ", "-"));
}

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
 * English twin of the Japanese `/channels` page (Issue #23, redesign spec
 * §3 / issue #173).
 *
 * Channel names stay verbatim (they are the on-server Discord strings);
 * category names and channel topics are translated. Channels without an
 * on-server topic render no description — same no-invented-copy policy
 * as the Japanese page. Page-information rail removed; categories render
 * as heading + compact rows (spec §7).
 */
export default function ChannelsPageEn() {
  const grouped = groupByCategory();
  const hasChannels = grouped.some(({ channels }) => channels.length > 0);

  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb items={[{ href: "/en/", label: "Home" }, { label: "Channels" }]} />

      <section aria-labelledby="channels-heading" className={cx(section({ variant: "flow" }))}>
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
            color: "fg",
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
          The main categories and channel structure of the ido-bata Discord server (snapshot as of{" "}
          {CHANNEL_SNAPSHOT_DATE}). The moderator-only channel is excluded because it is private.
          Channel names are shown verbatim in Japanese as they appear on the server.
        </p>
        <nav aria-label="Categories" className={cx(cluster({ gap: 2 }))}>
          {grouped
            .filter(({ channels }) => channels.length > 0)
            .map(({ category }) => (
              <a
                key={category}
                href={`#category-${slugify(category)}`}
                className={css({
                  fontSize: "sm",
                  color: "fg.muted",
                  border: "1px solid",
                  borderColor: "border.hairline",
                  borderRadius: "full",
                  paddingX: "3",
                  paddingY: "1",
                  textDecoration: "none",
                  whiteSpace: "nowrap",
                  _hover: { color: "fg", borderColor: "border.strong" },
                  _focusVisible: {
                    outline: "2px solid",
                    outlineColor: "accent",
                    outlineOffset: "2px",
                  },
                })}
              >
                {category}
              </a>
            ))}
        </nav>
      </section>

      {hasChannels ? (
        <section aria-label="Channels by category" className={cx(section({ variant: "flow" }))}>
          {grouped.map(({ category, channels }) =>
            channels.length === 0 ? null : (
              <div
                id={`category-${slugify(category)}`}
                key={category}
                className={cx(
                  stack({ gap: 2 }),
                  // Same explicit `width: 100%` as the Japanese page —
                  // each category wrapper is a non-grid flex child that
                  // needs explicit width to keep the page-edge alignment.
                  css({ width: "100%" }),
                )}
              >
                <h2
                  className={css({
                    fontSize: "xl",
                    fontWeight: "semibold",
                    color: "fg",
                    letterSpacing: "-0.01em",
                  })}
                >
                  {CHANNEL_CATEGORY_LABELS_EN[category]}
                </h2>
                <ul
                  className={css({
                    listStyle: "none",
                    margin: 0,
                    padding: 0,
                    width: "100%",
                  })}
                >
                  {channels.map((channel) => (
                    <li
                      key={`${channel.category}::${channel.name}`}
                      className={css({
                        display: "flex",
                        flexDirection: { base: "column", md: "row" },
                        gap: { base: "1", md: "4" },
                        alignItems: { md: "baseline" },
                        justifyContent: { md: "space-between" },
                        paddingY: "2.5",
                        borderTop: "1px solid",
                        borderColor: "border.hairline",
                      })}
                    >
                      <span className={cx(cluster({ gap: 2 }), css({ fontFamily: "mono" }))}>
                        <span aria-hidden="true" className={css({ color: "fg.subtle" })}>
                          #
                        </span>
                        <span className={css({ fontSize: "md", color: "fg" })}>{channel.name}</span>
                        {/* Text channels render unlabelled — only voice /
                            forum / announcement kinds carry a type label. */}
                        {channel.type !== "text" ? (
                          <span
                            className={css({
                              fontSize: "xs",
                              color: "fg.subtle",
                              whiteSpace: "nowrap",
                            })}
                          >
                            {CHANNEL_TYPE_LABELS_EN[channel.type]}
                          </span>
                        ) : null}
                      </span>
                      {channelDescriptionEn(channel) ? (
                        <span
                          className={css({
                            fontSize: "sm",
                            lineHeight: "relaxed",
                            color: "fg.muted",
                            textAlign: { md: "right" },
                          })}
                        >
                          {channelDescriptionEn(channel)}
                        </span>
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
