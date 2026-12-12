/**
 * Refresh Discord server statistics for the public site (issue #145).
 *
 * Fetches the public, unauthenticated invite endpoint
 * (`GET /invites/{code}?with_counts=true`) and rewrites
 * `src/content/discord-stats.json` with the aggregate counts plus the
 * fetch timestamp.
 *
 * Boundary policy — this script may run unattended (scheduled CI)
 * only because it satisfies every clause of the spec §6.2 automation
 * boundary:
 *   1. unauthenticated public data only (no bot token, no per-member
 *      data — the widget endpoint's member list is never read);
 *   2. the fetch timestamp is stored next to the values;
 *   3. on any failure it leaves the existing file untouched and
 *      exits 0, so builds and scheduled runs never break and old
 *      values are never silently overwritten;
 *   4. the resulting change lands as a reviewable PR diff via
 *      `.github/workflows/discord-stats.yml`.
 *
 * Usage:
 *   bun run stats:fetch            (invites: DISCORD_STATS_INVITE_URL
 *                                   env override, else the committed
 *                                   default invite URL)
 *
 * The invite URL is public by design (it is the site's own CTA link),
 * so committing its default here leaks nothing.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(HERE, "..");
const TARGET = resolve(REPO_ROOT, "src/content/discord-stats.json");

const DEFAULT_INVITE_URL = "https://discord.gg/qmCGSBmc28";

interface DiscordStatsFile {
  fetchedAt: string;
  memberCount: number;
  onlineCount: number;
}

async function main(): Promise<void> {
  const inviteUrl = process.env.DISCORD_STATS_INVITE_URL || DEFAULT_INVITE_URL;
  const code = inviteUrl.split("/").pop() ?? "";

  try {
    const response = await fetch(
      `https://discord.com/api/v10/invites/${encodeURIComponent(code)}?with_counts=true`,
      { headers: { accept: "application/json" }, signal: AbortSignal.timeout(15_000) },
    );
    if (!response.ok) {
      throw new Error(`invite API returned HTTP ${response.status}`);
    }
    const payload = (await response.json()) as {
      guild?: { name?: string; id?: string };
      profile?: { member_count?: number; online_count?: number };
    };

    // Guard against a valid-looking response for the wrong server: the
    // invite code is the site's own CTA link, and its guild must be the
    // いど端 server before the counts are trusted.
    if (payload.guild?.name !== "いど端") {
      throw new Error(
        `invite ${code} resolved to guild '${payload.guild?.name ?? "unknown"}' (expected いど端) — refusing to record counts`,
      );
    }

    const memberCount = payload.profile?.member_count;
    const onlineCount = payload.profile?.online_count;
    if (typeof memberCount !== "number" || typeof onlineCount !== "number") {
      throw new Error("invite API response did not include profile counts");
    }

    const current = JSON.parse(readFileSync(TARGET, "utf8")) as DiscordStatsFile;
    const next: DiscordStatsFile = {
      fetchedAt: new Date().toISOString(),
      memberCount,
      onlineCount,
    };

    const countsChanged =
      current.memberCount !== next.memberCount || current.onlineCount !== next.onlineCount;

    // fetchedAt means "the moment the committed values were last verified
    // against the live endpoint" — so a successful fetch always refreshes
    // it, even when the counts themselves are unchanged. The workflow
    // commit message distinguishes the two outcomes.
    if (!countsChanged && current.fetchedAt === next.fetchedAt) {
      console.log(
        `[stats:fetch] unchanged within the same minute (member ${memberCount} / online ${onlineCount}) — file left untouched`,
      );
      return;
    }

    writeFileSync(TARGET, `${JSON.stringify(next, null, 2)}\n`);
    if (countsChanged) {
      console.log(
        `[stats:fetch] updated: member ${current.memberCount} -> ${memberCount}, online ${current.onlineCount} -> ${onlineCount} (fetchedAt ${next.fetchedAt})`,
      );
    } else {
      console.log(
        `[stats:fetch] counts unchanged (member ${memberCount} / online ${onlineCount}) — verification date refreshed to ${next.fetchedAt}`,
      );
    }
  } catch (error) {
    // Boundary clause 3: never break the caller, never clobber the old
    // values. A stale dated value beats a missing one; the workflow
    // will simply keep the previous commit until a fetch succeeds.
    console.warn(
      `[stats:fetch] fetch failed — keeping existing ${TARGET}:`,
      error instanceof Error ? error.message : error,
    );
  }
}

await main();
