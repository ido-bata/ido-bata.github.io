import statsJson from "./discord-stats.json";

/**
 * Live-ish Discord server statistics, refreshed by
 * `bun run stats:fetch` (scheduled workflow) via Discord's public,
 * unauthenticated invite endpoint (`GET /invites/{code}?with_counts=true`).
 *
 * Boundary policy (spec §6.2 of docs/spec/site-refresh-0-5-0.md):
 *   - unauthenticated public data only — no bot token at build or
 *     runtime, no per-member data (the widget endpoint's member list
 *     is never read)
 *   - the fetch date is always stored next to the values and shown in
 *     the UI
 *   - a failed fetch leaves this file untouched and never breaks the
 *     build; stale values are never silently overwritten
 *   - updates land as reviewable PR diffs (scheduled workflow →
 *     ticket branch PR)
 *
 * Only aggregate counts are published — they are exactly what any
 * visitor already sees on the public invite page.
 */
export interface DiscordStats {
  /** ISO 8601 timestamp of the last successful fetch. */
  fetchedAt: string;
  /** Approximate total member count reported by the invite endpoint. */
  memberCount: number;
  /** Approximate online member count reported by the invite endpoint. */
  onlineCount: number;
}

export const DISCORD_STATS: DiscordStats = statsJson;

/**
 * JST calendar date (`YYYY-MM-DD`) shown next to the published counts.
 *
 * The community operates in JST (the timekeeper starts at 21:00 JST),
 * so the date is formatted in Asia/Tokyo rather than the build
 * machine's timezone. Static export renders this once at build time,
 * which matches the snapshot semantics: the displayed date is the date
 * the committed value was fetched.
 */
export const DISCORD_STATS_DATE = new Intl.DateTimeFormat("ja-JP", {
  timeZone: "Asia/Tokyo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
})
  .format(new Date(DISCORD_STATS.fetchedAt))
  .replaceAll("/", "-");
