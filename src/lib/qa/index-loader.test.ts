import { afterEach, describe, expect, it, vi } from "vitest";
import { QaIndexError } from "./types";
import { parseQaIndex } from "./index-loader";
import { fetchQaIndex } from "./index-loader";

const valid = {
  version: 1,
  generatedAt: "2026-12-13T00:00:00.000Z",
  source: "public-site-export",
  chunks: [{ id: "/faq/#0", url: "/faq/", title: "FAQ", text: "回答テキスト" }],
};

describe("parseQaIndex", () => {
  it("accepts a well-formed index and keeps chunk fields", () => {
    const parsed = parseQaIndex(valid);
    expect(parsed.chunks).toHaveLength(1);
    expect(parsed.chunks[0].id).toBe("/faq/#0");
  });

  it("rejects non-object payloads", () => {
    expect(() => parseQaIndex("nope")).toThrow(QaIndexError);
    expect(() => parseQaIndex(null)).toThrow(QaIndexError);
  });

  it("rejects an unsupported version", () => {
    expect(() => parseQaIndex({ ...valid, version: 2 })).toThrow(QaIndexError);
  });

  it("rejects non-array chunks and malformed chunks", () => {
    expect(() => parseQaIndex({ ...valid, chunks: "nope" })).toThrow(QaIndexError);
    expect(() => parseQaIndex({ ...valid, chunks: [{ url: "/faq/" }] })).toThrow(QaIndexError);
    expect(() => parseQaIndex({ ...valid, chunks: [{ id: "x" }] })).toThrow(QaIndexError);
  });

  it("rejects chunks whose text is empty", () => {
    expect(() =>
      parseQaIndex({ ...valid, chunks: [{ id: "x", url: "/faq/", title: "t", text: "" }] }),
    ).toThrow(QaIndexError);
  });
});

describe("QaIndexError cause chaining", () => {
  it("preserves the underlying error", () => {
    const cause = new Error("root");
    const error = new QaIndexError("wrapped", cause);
    expect(error.cause).toBe(cause);
  });
});

describe("fetchQaIndex", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("refuses non-same-origin URLs without fetching", async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    await expect(fetchQaIndex("https://evil.example.com/qa-index.json")).rejects.toThrow(
      QaIndexError,
    );
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("surfaces HTTP failures as QaIndexError", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("not found", { status: 404 })),
    );
    await expect(fetchQaIndex("/qa-index.json")).rejects.toThrow(QaIndexError);
  });

  it("returns the parsed index for a same-origin asset", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify(valid), { status: 200 })),
    );
    const index = await fetchQaIndex("/qa-index.json");
    expect(index.chunks).toHaveLength(1);
  });
});
