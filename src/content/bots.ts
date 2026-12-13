/**
 * Discord bot guide data (single source of truth).
 *
 * The `/bot` page only imports from this file.
 *
 * REAL BOTS ONLY (spec `docs/spec/site-expansion-0-6-0.md` §B2,
 * issue #47): a bot is listed here only when its features can be
 * verified from a primary source (repository README, docs). Bots the
 * community "probably uses" are never invented.
 *
 * Facts below are sourced from the `ido-bata-server-bot` repository
 * README via `gh api repos/ido-bata/ido-bata-server-bot/readme`,
 * fetched 2026-12-13:
 *   - Discord server bot, local-development-first with a future
 *     hosted deployment.
 *   - Timekeeper: starts every day at 21:00 JST, joins the configured
 *     voice channel, plays an audio clip at each phase start and one
 *     minute before each phase ends, sends a text message at phase
 *     start.
 *   - Reaction roles: rules watch a message and add/remove a role on
 *     emoji reactions.
 *   - Consent registry: manages its own consent message with scope
 *     reactions (activity / presence / profile / message history).
 *
 * INVITE LINK: the README does not document a public invite URL (it
 * only says to invite with minimal permissions rather than
 * `permissions=8`), so `inviteUrl` is intentionally omitted and the
 * page links to the repository instead. Add an `inviteUrl` only when
 * the repository itself documents one.
 */

export type BotGuide = {
  /** Bot display name. */
  name: string;
  /** One-paragraph description (Japanese). */
  description: string;
  /** Verified features (Japanese bullets). */
  features: readonly string[];
  /** Recommended use within the community (Japanese). */
  recommendedUse: string;
  /** Source repository (absolute https URL). */
  repositoryUrl: string;
  /**
   * Public invite URL. Present ONLY when documented upstream — never
   * constructed from a client ID guess.
   */
  inviteUrl?: string;
};

export const BOTS: readonly BotGuide[] = [
  {
    name: "ido-bata-server-bot",
    description:
      "いど端のDiscord運営を支えるBotです。毎日の作業時間「いど端 底力 タイム」の進行役を務めています。",
    features: [
      "毎日21:00（JST）に底力タイムを開始し、作業と休憩の切り替わりを音声とテキストで知らせる",
      "ボイスチャンネルで参加者の音声を扱い、各フェーズの開始1分前に合図を流す",
      "リアクションロール：メッセージへの絵文字リアクションでロールを付与・解除する",
      "同意レジストリ：データ利用の同意メッセージを管理し、リアクションで同意範囲を記録する",
    ],
    recommendedUse:
      "底力タイムへの毎日の参加。作業開始・休憩・再開の合図はBotが自動で知らせるので、作業に集中したまま取り組めます。",
    repositoryUrl: "https://github.com/ido-bata/ido-bata-server-bot",
  },
];
