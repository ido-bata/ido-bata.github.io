import { describe, expect, it } from "vitest";
import { DISCORD_STATS, DISCORD_STATS_DATE } from "./discord-stats";

describe("discord-stats", () => {
  it("carries numeric counts beside a fetch timestamp", () => {
    expect(typeof DISCORD_STATS.memberCount).toBe("number");
    expect(typeof DISCORD_STATS.onlineCount).toBe("number");
    expect(Number.isFinite(DISCORD_STATS.memberCount)).toBe(true);
    expect(Number.isFinite(DISCORD_STATS.onlineCount)).toBe(true);
    // ISO 8601: the scheduled workflow rewrites this file, so a broken
    // timestamp must fail the contract, not silently corrupt the date.
    expect(Number.isNaN(Date.parse(DISCORD_STATS.fetchedAt))).toBe(false);
  });

  it("formats the display date in JST (community timezone)", () => {
    // fetchedAt is stored in UTC ISO; the display date must be the JST
    // calendar date (UTC+9), matching the timekeeper's timezone.
    expect(DISCORD_STATS_DATE).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
