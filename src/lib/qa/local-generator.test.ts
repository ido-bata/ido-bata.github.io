import { describe, expect, it } from "vitest";
import { LocalRetrievalAnswerGenerator, cachedIndexLoader } from "./local-generator";
import { QaIndexError, type QaIndex } from "./types";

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
      id: "/about/#0",
      url: "/about/",
      title: "このサイトについて | ido-bata",
      heading: "このサイトについて",
      text: "ido-bataは制作や開発を進めたい人が集まるDiscordコミュニティです。",
    },
  ],
};

function makeGenerator(): LocalRetrievalAnswerGenerator {
  return new LocalRetrievalAnswerGenerator({ loadIndex: async () => FIXTURE_INDEX });
}

describe("LocalRetrievalAnswerGenerator", () => {
  it("is always configured (depends on nothing external)", () => {
    expect(makeGenerator().isConfigured()).toBe(true);
  });

  it("answers with citations whose URLs are always site-internal", async () => {
    const answer = await makeGenerator().generate("参加方法は？");
    expect(answer.status).toBe("answer");
    expect(answer.mode).toBe("local-retrieval");
    expect(answer.sources.length).toBeGreaterThan(0);
    for (const source of answer.sources) {
      expect(source.url.startsWith("/")).toBe(true);
      expect(source.title.length).toBeGreaterThan(0);
      expect(source.snippet.length).toBeGreaterThan(0);
    }
    expect(answer.sources.some((source) => source.url === "/faq/")).toBe(true);
  });

  it("the summary is extractive text from the top source, not generated prose", async () => {
    const answer = await makeGenerator().generate("参加方法は？");
    const topSource = answer.sources[0];
    const topChunk = FIXTURE_INDEX.chunks.find((chunk) => chunk.url === topSource.url);
    expect(answer.summary.length).toBeGreaterThan(0);
    expect(topChunk?.text).toContain(answer.summary.replace(/…$/, "").slice(0, 40));
  });

  it("returns a no-result answer (not an error) when nothing matches", async () => {
    const answer = await makeGenerator().generate("量子コンピュータの誤り訂正");
    expect(answer.status).toBe("no-result");
    expect(answer.sources).toEqual([]);
    expect(answer.summary.length).toBeGreaterThan(0);
  });

  it("propagates index loading failures as QaIndexError", async () => {
    const failing = new LocalRetrievalAnswerGenerator({
      loadIndex: async () => {
        throw new QaIndexError("boom");
      },
    });
    await expect(failing.generate("参加")).rejects.toThrow(QaIndexError);
  });
});

describe("cachedIndexLoader", () => {
  it("loads the index once and reuses it across asks", async () => {
    let loadCount = 0;
    const load = cachedIndexLoader(async () => {
      loadCount += 1;
      return FIXTURE_INDEX;
    });
    await load();
    await load();
    expect(loadCount).toBe(1);
  });

  it("does not cache failures, so a later redeploy can recover", async () => {
    let shouldFail = true;
    const load = cachedIndexLoader(async () => {
      if (shouldFail) throw new Error("transient");
      return FIXTURE_INDEX;
    });
    await expect(load()).rejects.toThrow(QaIndexError);
    shouldFail = false;
    await expect(load()).resolves.toBeDefined();
  });
});
