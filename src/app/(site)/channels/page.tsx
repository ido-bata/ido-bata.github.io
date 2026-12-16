import type { Metadata } from "next";
import { css, cx } from "@/styled-system/css";
import { cluster, container, section, stack } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import {
  CHANNELS,
  CHANNEL_CATEGORIES,
  CHANNEL_SNAPSHOT_DATE,
  CHANNEL_TYPE_LABELS,
  type ChannelCategory,
} from "@/content/channels";
import { japanesePageAlternates } from "@/lib/i18n";

/** Anchor id for a category heading (used by the in-page jump row). */
function slugify(category: string): string {
  return encodeURIComponent(category.toLowerCase().replaceAll(" ", "-"));
}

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
 * チャネル一覧ページ (redesign spec §3 /channels, issue #173)。
 *
 * Layout:
 *   - breadcrumb strip
 *   - page opening: h1 + 補足一文 + CTA (1 個)
 *   - カテゴリ見出し + チャネル行 (名前 + 一行説明) のテーブル構成。
 *     カード化せず、行で示す (spec §7)。
 *
 * 「ページ情報」rail (件数・snapshot 日時の自己説明) は削除 —
 * 件数は一覧そのものが示す。snapshot の日付だけ補足一文に残す。
 *
 * Channels without an on-server topic render no description —
 * an empty cell would read as a defect, and inventing a purpose
 * would violate the #101 no-invented-copy policy.
 */
export default function ChannelsPage() {
  const grouped = groupByCategory();
  const hasChannels = grouped.some(({ channels }) => channels.length > 0);

  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb items={[{ href: "/", label: "ホーム" }, { label: "Channels" }]} />

      <section aria-labelledby="channels-heading" className={cx(section({ variant: "flow" }))}>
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
          {CHANNEL_SNAPSHOT_DATE} 時点のチャネル構成。モデレーター専用チャネルは除外。
        </p>
        {/* Category anchors — the page is one long data list, so the
            categories get an in-page jump row instead of a second intro. */}
        <nav aria-label="カテゴリ" className={cx(cluster({ gap: 2 }))}>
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
        <section aria-label="カテゴリ別チャネル" className={cx(section({ variant: "flow" }))}>
          {grouped.map(({ category, channels }) =>
            channels.length === 0 ? null : (
              <div
                id={`category-${slugify(category)}`}
                key={category}
                className={cx(
                  stack({ gap: 2 }),
                  // Each category is a flex child of the surrounding
                  // `section({ variant: "flow" })` which sets
                  // `align-items: flex-start` — stretch explicitly to
                  // keep the rows aligned with the page edges.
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
                  {category}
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
                        {/* テキストチャネルは無印 — voice / forum などだけ
                            種別を示す (Discord の表示に揃える)。 */}
                        {channel.type !== "text" ? (
                          <span
                            className={css({
                              fontSize: "xs",
                              color: "fg.subtle",
                              whiteSpace: "nowrap",
                            })}
                          >
                            {CHANNEL_TYPE_LABELS[channel.type]}
                          </span>
                        ) : null}
                      </span>
                      {channel.description ? (
                        <span
                          className={css({
                            fontSize: "sm",
                            lineHeight: "relaxed",
                            color: "fg.muted",
                            textAlign: { md: "right" },
                          })}
                        >
                          {channel.description}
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
            チャネル情報はまだ登録されていません。
          </p>
        </section>
      )}
    </main>
  );
}
