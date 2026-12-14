/**
 * Discord Webhook 経由で GitHub Release の告知を送信する (issue #54)。
 *
 * 背景 GitHub 側の制約: built-in GITHUB_TOKEN で作成した GitHub Release は、
 * GitHub が recursive workflow trigger とみなしてブロックするため、
 * `on: release: published` の workflow (.github/workflows/discord-announce.yml)
 * は起動しない。そこで publish-release.yml が Release 作成後にこの script を
 * 直接呼んで告知する。discord-announce.yml (人手で Release を作った場合の
 * `release: published` トリガと、再告知用の workflow_dispatch) からも
 * 同一実装を呼ぶことで、payload の生成 logic を 1 箇所にまとめる。
 *
 * 安全境界:
 * - Webhook URL は環境変数 DISCORD_WEBHOOK_URL からのみ読む。実 URL を
 *   このファイル・リポジトリのどこにも commit しない
 * - secret が未設定の場合は workflow を失敗させず notice を出して
 *   exit 0 で skip する (Pages deploy 等の既存経路に影響しない)
 * - 外部への通信は Discord Webhook への POST 1 回のみ。payload に個人
 *   データは含まない (Release の tag / name / URL / notes の要約のみ)
 *
 * 使い方 (workflow から):
 *   DISCORD_WEBHOOK_URL=... \
 *   DISCORD_RELEASE_TAG=v0.6.0 \
 *   DISCORD_RELEASE_NAME="..." \      # 省略可 (無ければ tag を使用)
 *   DISCORD_RELEASE_URL="..." \       # 省略可 (無ければ tag から導出)
 *   DISCORD_RELEASE_NOTES="..." \     # 省略可 (無ければ空扱い)
 *   DISCORD_RELEASE_NOTES_FILE=... \  # 省略可 (NOTES の代わりに file から読む)
 *   bun scripts/notify-discord-release.ts
 */

/** Discord embed description の安全側上限 (API 上限 4096 の更に手前)。 */
export const MAX_NOTES_LENGTH = 1000;

export interface ReleaseAnnouncement {
  webhookUrl: string;
  tag: string;
  name?: string;
  url?: string;
  notes?: string;
}

/** Discord embed の description を壊れない形に整える (fence 剥がし + 切り詰め)。 */
export function normalizeNotes(notes: string | undefined): string {
  const stripped = (notes ?? "").replace(/```/g, "").trim();
  if (stripped.length === 0) {
    return "(リリースノートは空です)";
  }
  if (stripped.length <= MAX_NOTES_LENGTH) {
    return stripped;
  }
  // surrogate pair を壊さないよう code point 単位で切り詰める。
  return `${Array.from(stripped).slice(0, MAX_NOTES_LENGTH).join("")}…`;
}

/** Discord Webhook payload を構築する (送信はしない)。 */
export function buildDiscordPayload(announcement: ReleaseAnnouncement): {
  username: string;
  embeds: Array<{ title: string; url: string; description: string }>;
} {
  const repository = process.env.GITHUB_REPOSITORY ?? "ido-bata/ido-bata.github.io";
  return {
    username: "ido-bata releases",
    embeds: [
      {
        title: `${announcement.name || announcement.tag} を公開しました`,
        url:
          announcement.url || `https://github.com/${repository}/releases/tag/${announcement.tag}`,
        description: normalizeNotes(announcement.notes),
      },
    ],
  };
}

/** Webhook へ POST する。成功は 200 / 204 のみ許容する。 */
export async function sendDiscordReleaseAnnouncement(
  announcement: ReleaseAnnouncement,
): Promise<void> {
  const payload = buildDiscordPayload(announcement);
  const response = await fetch(announcement.webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(15_000),
  });
  if (response.status !== 200 && response.status !== 204) {
    throw new Error(`Discord webhook returned HTTP ${response.status}`);
  }
}

async function main(): Promise<void> {
  const webhookUrl = process.env.DISCORD_WEBHOOK_URL;
  const tag = process.env.DISCORD_RELEASE_TAG;

  if (!webhookUrl) {
    console.log(
      "::notice::DISCORD_WEBHOOK_URL が未設定のため Discord への告知を skip しました。Repository Settings → Secrets and variables → Actions に登録すると有効になります。",
    );
    return;
  }
  if (!tag) {
    throw new Error("DISCORD_RELEASE_TAG が未設定です (設定ミス)");
  }

  let notes = process.env.DISCORD_RELEASE_NOTES ?? "";
  const notesFile = process.env.DISCORD_RELEASE_NOTES_FILE;
  if (notesFile) {
    notes = (await import("node:fs")).readFileSync(notesFile, "utf-8");
  }

  await sendDiscordReleaseAnnouncement({
    webhookUrl,
    tag,
    name: process.env.DISCORD_RELEASE_NAME || undefined,
    url: process.env.DISCORD_RELEASE_URL || undefined,
    notes,
  });
  console.log(`::notice::Discord へ ${tag} の告知を送信しました。`);
}

// bun run で直接実行されたときのみ送信する (test / module import では何もしない)。
if (import.meta.main) {
  await main();
}
