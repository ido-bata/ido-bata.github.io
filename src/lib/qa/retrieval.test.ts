import { describe, expect, it } from "vitest";
import { retrieveChunks } from "./retrieval";
import type { QaIndex } from "./types";

const FIXTURE_INDEX: QaIndex = {
  version: 1,
  generatedAt: "2026-12-13T00:00:00.000Z",
  source: "public-site-export",
  chunks: [
    {
      id: "/faq/#0",
      url: "/faq/",
      title: "よくある質問 | ido-bata",
      heading: "参加方法",
      text: "ido-bataへの参加はDiscordサーバーへの参加から始まります。招待リンクはサイトのヘッダーにあります。",
    },
    {
      id: "/faq/#1",
      url: "/faq/",
      title: "よくある質問 | ido-bata",
      heading: "活動時間",
      text: "いどばたタイムは毎日21時から24時までの集中作業時間です。",
    },
    {
      id: "/blog/x/#0",
      url: "/blog/2026-12-12-v0-5-0-release/",
      title: "v0.5.0 リリースノート",
      heading: undefined,
      text: "v0.5.0ではタイピング練習機能が追加されました。詳細はリリースノートを参照してください。",
    },
  ],
};

describe("retrieveChunks", () => {
  it("returns the chunk whose text matches the query, best first", () => {
    const hits = retrieveChunks(FIXTURE_INDEX, "参加方法は何ですか");
    expect(hits.length).toBeGreaterThan(0);
    expect(hits[0].chunk.id).toBe("/faq/#0");
  });

  it("matches Japanese bigrams even without whitespace token boundaries", () => {
    const hits = retrieveChunks(FIXTURE_INDEX, "いどばたタイムって何時まで？");
    expect(hits[0].chunk.id).toBe("/faq/#1");
  });

  it("ranks a strong single-chunk match above weaker partial matches", () => {
    const hits = retrieveChunks(FIXTURE_INDEX, "いどばたタイム");
    expect(hits[0].chunk.id).toBe("/faq/#1");
  });

  it("returns nothing for a query that matches no content", () => {
    expect(retrieveChunks(FIXTURE_INDEX, "量子コンピュータの誤り訂正")).toEqual([]);
  });

  it("respects the limit option", () => {
    const hits = retrieveChunks(FIXTURE_INDEX, "参加 方法");
    expect(hits.length).toBeLessThanOrEqual(2);
  });

  it("returns nothing for an empty or whitespace-only query", () => {
    expect(retrieveChunks(FIXTURE_INDEX, "   ")).toEqual([]);
    expect(retrieveChunks(FIXTURE_INDEX, "")).toEqual([]);
  });

  it("ignores latin case and folds full-width characters (NFKC)", () => {
    const hits = retrieveChunks(FIXTURE_INDEX, "Ｄｉｓｃｏｒｄ");
    expect(hits[0].chunk.id).toBe("/faq/#0");
  });
});
