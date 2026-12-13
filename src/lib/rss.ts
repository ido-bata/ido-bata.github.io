/**
 * Minimal RSS 2.0 feed builder (Issue #25).
 *
 * Pure string assembly — no XML library dependency — so the feed can be
 * unit-tested without a DOM and generated at build time inside a
 * `force-static` route handler (`output: "export"`).
 *
 * Well-formedness rules enforced here:
 *   - every text node goes through `escapeXml` (also inside attribute values)
 *   - `pubDate` follows RFC 822 as required by RSS 2.0
 *   - `guid` is a permalink (isPermaLink="true", the default)
 */

export interface FeedChannel {
  title: string;
  /** Absolute URL of the site root. */
  link: string;
  description: string;
  /**
   * RSS 2.0 `<language>` (ISO 639 / RFC 1766). Optional for backwards
   * compatibility; the site feed declares `ja` (Issue #23 — all posts
   * are Japanese).
   */
  language?: string;
}

export interface FeedItem {
  title: string;
  /** Absolute URL of the item. */
  link: string;
  /** ISO 8601 date (`YYYY-MM-DD` or full timestamp). */
  date: string;
  description: string;
}

/** Escape XML special characters for element text and attribute values. */
export function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * `2026-12-12` -> `Sat, 12 Dec 2026 00:00:00 GMT` (RFC 822, UTC).
 *
 * Date-only input parses as UTC midnight, so the output does not depend
 * on the timezone of the build machine.
 */
export function toRfc822Date(isoDate: string): string {
  return new Date(isoDate).toUTCString();
}

/** Build an RSS 2.0 document. Items must already be sorted newest first. */
export function buildRssFeed(channel: FeedChannel, items: FeedItem[]): string {
  const itemXml = items
    .map((item) =>
      [
        "    <item>",
        `      <title>${escapeXml(item.title)}</title>`,
        `      <link>${escapeXml(item.link)}</link>`,
        `      <guid>${escapeXml(item.link)}</guid>`,
        `      <pubDate>${toRfc822Date(item.date)}</pubDate>`,
        `      <description>${escapeXml(item.description)}</description>`,
        "    </item>",
      ].join("\n"),
    )
    .join("\n");

  // Deterministic across builds: newest item date instead of "now"
  // (omitted entirely when the feed has no items yet).
  const lastBuildDate =
    items.length > 0 ? `    <lastBuildDate>${toRfc822Date(items[0].date)}</lastBuildDate>` : null;

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0">',
    "  <channel>",
    `    <title>${escapeXml(channel.title)}</title>`,
    `    <link>${escapeXml(channel.link)}</link>`,
    `    <description>${escapeXml(channel.description)}</description>`,
    ...(channel.language ? [`    <language>${escapeXml(channel.language)}</language>`] : []),
    ...(lastBuildDate ? [lastBuildDate] : []),
    itemXml,
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");
}
