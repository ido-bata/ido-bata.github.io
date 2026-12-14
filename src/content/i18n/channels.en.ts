/**
 * English translations for the /channels page (Issue #23).
 *
 * Channel *names* are the on-server Discord strings and stay verbatim —
 * translating them would break the correspondence with the actual
 * server sidebar. Only the category display names and the per-channel
 * topic descriptions are translated here.
 *
 * Descriptions are keyed by `` `${category}::${name}` `` because the
 * same display name exists in several categories (`アナウンス` /
 * `テキスト` / `フォーラム` in both いど端LT会 and LayerNote).
 * The completeness test (`translations.test.ts`) fails if a channel
 * with a Japanese topic has no translation, or if a translation is
 * invented for a channel whose Discord topic is empty.
 */

import { CHANNELS, CHANNEL_CATEGORIES, type Channel, type ChannelCategory } from "../channels";

/** Display name of each channel category, in English. */
export const CHANNEL_CATEGORY_LABELS_EN: Readonly<Record<ChannelCategory, string>> = {
  ご案内: "Getting started",
  話題: "Topics",
  PDCA: "PDCA",
  共有: "Sharing",
  参考: "Reference",
  雑: "Casual",
  "いど端 底力 タイム": "Idobata focus time",
  作業: "Work",
  いど端LT会: "Idobata LT meetup",
  LayerNote: "LayerNote",
  要望: "Requests",
  Legacy: "Legacy",
};

/** Discord channel kind label, in English (same keys as CHANNEL_TYPE_LABELS). */
export const CHANNEL_TYPE_LABELS_EN: Readonly<Record<Channel["type"], string>> = {
  text: "Text",
  announcement: "Announcement",
  forum: "Forum",
  voice: "Voice",
  stage: "Stage",
};

/** English translation of each channel topic, keyed by `${category}::${name}`. */
export const CHANNEL_DESCRIPTIONS_EN: Readonly<Record<string, string>> = {
  // ───── ご案内 ─────
  "ご案内::この鯖について": "About this Discord server",
  // ───── 話題 ─────
  "話題::映像・アニメーション": "Video production and animation.",
  "話題::プログラミング": "General programming questions and information exchange.",
  "話題::Web開発・UI": "Web development and UI.",
  "話題::ツール開発": "Plugins, extensions and production-support tooling.",
  "話題::ゲーム・インタラクション": "Games and interactive expression.",
  "話題::デザイン・イラスト": "Design, illustration and other still-image work.",
  "話題::音楽・DTM": "Music production and DTM.",
  "話題::AI": "AI technology, services and use in production work.",
  "話題::技術・工学": "Science, machinery and engineering.",
  "話題::文化・社会": "Culture and society.",
  "話題::専門交錯（１）": "Topics that span several specialities.",
  "話題::専門交錯（２）": "Topics that are hard to pin to one field.",
  "話題::いろいろ": "Anything that does not fit the existing topic channels.",
  // ───── PDCA ─────
  "PDCA::Plan-計画": "Declare what you want to do and your goals.",
  "PDCA::Do-実行": "Share what you tried and how your work is progressing.",
  "PDCA::Check-評価": "Show your work and get feedback.",
  "PDCA::Action-改善": "Say what you will fix next based on the feedback.",
  "PDCA::転送-補足": "Collect supplements and feedback for the work under review.",
  // ───── 共有 ─────
  "共有::素材・配布": "Share and distribute assets for production work.",
  "共有::拡張機能・ツール": "Share useful extensions and tools.",
  "共有::チートシート": "Share reference material you keep at hand.",
  "共有::チュートリアル": "Share step-by-step guides and learning material.",
  "共有::ブログ・本": "Share articles and books.",
  "共有::宣伝・拡散希望": "Announce work or tools you have published.",
  "共有::募集・告知": "Recruit collaborators and announce events.",
  "共有::その他": "Information that fits none of the sharing channels.",
  // ───── 参考 ─────
  "参考::参考-映像": "Reference work for video production.",
  "参考::参考-技術": "Technically useful work and reference material.",
  "参考::参考-表現": "Reference material for expression and direction.",
  "参考::参考-Web": "Reference websites and web expression.",
  "参考::参考-楽曲": "Reference for music production.",
  "参考::参考-その他": "Reference material that is hard to classify.",
  // ───── 雑 ─────
  "雑::雑談": "Conversation without a fixed topic.",
  "雑::wip": "Share works in progress and progress updates.",
  "雑::ひとりごと": "Notes to yourself while working.",
  "雑::世迷言": "Loose thoughts and miscellaneous talk.",
  // ───── いど端 底力 タイム ─────
  "いど端 底力 タイム::いど底-アナウンス": "Announcements from Idobata focus time.",
  "いど端 底力 タイム::いど底-フォーラム": "Share what you worked on and the results.",
  "いど端 底力 タイム::いど底-ステージ": "The stage used during focus time.",
  // ───── 作業 ─────
  "作業::聞き専": "Text channel for listening in during work sessions.",
  "作業::作業 (修羅場)": "Voice channel for focused work with conversation.",
  "作業::作業 (雑)": "Voice channel for work with casual chat.",
  "作業::作業（無言）": "Voice channel for working quietly, side by side.",
  // ───── いど端LT会 ─────
  "いど端LT会::アナウンス": "LT meetup announcements.",
  "いど端LT会::テキスト": "Text channel for the LT meetup.",
  "いど端LT会::ボイスチャンネル": "Voice channel for LT meetup talks and viewing.",
  // ───── LayerNote ─────
  "LayerNote::アナウンス": "Announcements from the LayerNote project.",
  "LayerNote::テキスト": "Development conversation for LayerNote.",
  "LayerNote::質問": "Questions about LayerNote.",
  "LayerNote::フォーラム": "LayerNote topics, one thread per item.",
  // ───── 要望 ─────
  "要望::弊鯖": "Requests and improvement ideas for the server.",
  "要望::メンバー": "Requests and questions about members.",
};

/** English topic of a channel, or `""` when the channel has no topic. */
export function channelDescriptionEn(channel: Channel): string {
  return CHANNEL_DESCRIPTIONS_EN[`${channel.category}::${channel.name}`] ?? "";
}

/** Sanity check used by the unit tests (throws on any drift). */
export function assertChannelTranslationsComplete(): void {
  for (const category of CHANNEL_CATEGORIES) {
    if (!CHANNEL_CATEGORY_LABELS_EN[category]) {
      throw new Error(`Missing English category label: ${category}`);
    }
  }
  for (const channel of CHANNELS) {
    const en = channelDescriptionEn(channel);
    // A ja description always has an en translation; an empty ja
    // description must stay empty in English too (no invented copy).
    if (channel.description && !en) {
      throw new Error(
        `Missing English description for channel: ${channel.category}::${channel.name}`,
      );
    }
    if (!channel.description && en) {
      throw new Error(
        `English description invented for untitled channel: ${channel.category}::${channel.name}`,
      );
    }
  }
}
