/**
 * Test fixtures for the events feature (Issue #32).
 *
 * These records are FICTIONAL and exist only for unit tests. They must
 * never be copied into `src/content/events.ts` — that file carries real,
 * verifiable event records only. Slugs are prefixed with `fixture-` and
 * all URLs point at `example.com` so they can never be mistaken for (or
 * leak as) publishable data.
 */

import type { EventRecord } from "@/content/events";

export const eventsFixture: readonly EventRecord[] = [
  {
    slug: "fixture-meetup-01",
    title: "(fixture) 第1回 idobata もくもく会",
    date: "2025-10-04",
    summary:
      "テスト用の架空イベントです。実在の記録ではありません。スライドと録画の両方を持つケース。",
    tags: ["もくもく会", "fixture"],
    slideUrl: "https://speakerdeck.example.com/ido-bata/fixture-meetup-01",
    recordingUrl: "https://www.youtube.example.com/watch?v=fixture-meetup-01",
  },
  {
    slug: "fixture-lt-night-02",
    title: "(fixture) 第2回 idobata LTナイト",
    date: "2025-11-15",
    summary: "テスト用の架空イベントです。実在の記録ではありません。録画のみを持つケース。",
    tags: ["LT会"],
    recordingUrl: "https://www.youtube.example.com/watch?v=fixture-lt-night-02",
  },
  {
    slug: "fixture-hands-on-03",
    title: "(fixture) 第3回 idobata ハンズオン",
    date: "2025-12-20",
    summary:
      "テスト用の架空イベントです。実在の記録ではありません。スライドのみを持ち、タグは未設定のケース。",
    slideUrl: "https://speakerdeck.example.com/ido-bata/fixture-hands-on-03",
  },
  {
    slug: "fixture-reading-04",
    title: "(fixture) 第4回 idobata 輪読会",
    date: "2026-01-17",
    summary:
      "テスト用の架空イベントです。実在の記録ではありません。スライドも録画も未公開のケース。",
    tags: ["輪読会"],
  },
];
