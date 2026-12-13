/**
 * Unit tests for the two generation providers: the extractive
 * (no-LLM) default and the Anthropic Messages API adapter.
 * The Anthropic adapter is exercised against an injected fetch only —
 * no external network anywhere in this file.
 */

import { describe, expect, it, vi } from "vitest";

import type { RetrievalHit } from "../../src/lib/qa/retrieval";
import { AnthropicProvider } from "../src/qa/anthropic-provider";
import { ExtractiveProvider } from "../src/qa/extractive-provider";

function hit(chunkId: string, url: string, text: string): RetrievalHit {
  return {
    chunk: { id: chunkId, url, title: `title ${chunkId}`, text },
    score: 1,
  };
}

const SIGNAL = new AbortController().signal;

describe("ExtractiveProvider", () => {
  it("composes the summary from top chunk text only", async () => {
    const provider = new ExtractiveProvider();
    const result = await provider.generate({
      query: "参加費",
      hits: [hit("a#1", "/a/", "これはAの本文です。"), hit("b#1", "/b/", "これはBの本文です。")],
      signal: SIGNAL,
    });
    expect(result.summary).toContain("これはAの本文です");
    expect(result.summary).toContain("これはBの本文です");
    expect(result.citedUrls).toEqual(["/a/", "/b/"]);
  });

  it("respects the maxChunks option", async () => {
    const provider = new ExtractiveProvider({ maxChunks: 1 });
    const result = await provider.generate({
      query: "q",
      hits: [hit("a#1", "/a/", "本文A"), hit("b#1", "/b/", "本文B")],
      signal: SIGNAL,
    });
    expect(result.summary).toContain("本文A");
    expect(result.summary).not.toContain("本文B");
  });

  it("ignores the abort signal when it never fires (plain success path)", async () => {
    const provider = new ExtractiveProvider();
    const result = await provider.generate({
      query: "q",
      hits: [hit("a#1", "/a/", "本文")],
      signal: SIGNAL,
    });
    expect(result.summary.length).toBeGreaterThan(0);
  });
});

describe("AnthropicProvider (injected fetch, no external network)", () => {
  const jsonResponse = (body: unknown, status = 200): Response =>
    new Response(JSON.stringify(body), { status });

  it("sends a Messages API request and parses the JSON answer", async () => {
    const fetchImpl = vi.fn(async () =>
      jsonResponse({
        content: [{ type: "text", text: '{"answer": "回答です", "sources": ["/faq/"]}' }],
      }),
    );
    const provider = new AnthropicProvider({ apiKey: "test-key", fetchImpl });
    const result = await provider.generate({
      query: "参加費",
      hits: [hit("faq#1", "/faq/", "参加費は無料です")],
      signal: SIGNAL,
    });
    expect(result.summary).toBe("回答です");
    expect(result.citedUrls).toEqual(["/faq/"]);

    expect(fetchImpl).toHaveBeenCalledTimes(1);
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.anthropic.com/v1/messages");
    expect(init.method).toBe("POST");
    const headers = init.headers as Record<string, string>;
    expect(headers["x-api-key"]).toBe("test-key");
    expect(headers["anthropic-version"]).toBe("2023-06-01");
    const body = JSON.parse(init.body as string) as { messages: unknown[]; system: string };
    expect(body.messages).toHaveLength(1);
    expect(body.system).toContain("公開");
  });

  it("maps non-2xx API responses to QaProviderError without leaking the key", async () => {
    const fetchImpl = vi.fn(async () => jsonResponse({}, 500));
    const provider = new AnthropicProvider({ apiKey: "secret-key", fetchImpl });
    await expect(provider.generate({ query: "q", hits: [], signal: SIGNAL })).rejects.toMatchObject(
      { name: "QaProviderError" },
    );
    // The error message must never contain the API key.
    await provider.generate({ query: "q", hits: [], signal: SIGNAL }).catch((error: Error) => {
      expect(error.message).not.toContain("secret-key");
    });
  });

  it("maps an aborted request to QaProviderTimeoutError", async () => {
    const controller = new AbortController();
    const fetchImpl = vi.fn(
      async () =>
        new Promise<Response>((_resolve, reject) => {
          controller.signal.addEventListener("abort", () => reject(new Error("aborted")), {
            once: true,
          });
        }),
    );
    const provider = new AnthropicProvider({ apiKey: "test-key", fetchImpl });
    const pending = provider.generate({ query: "q", hits: [], signal: controller.signal });
    controller.abort();
    await expect(pending).rejects.toMatchObject({ name: "QaProviderTimeoutError" });
  });

  it("rejects unparsable model output", async () => {
    const fetchImpl = vi.fn(async () =>
      jsonResponse({ content: [{ type: "text", text: "model said something odd" }] }),
    );
    const provider = new AnthropicProvider({ apiKey: "test-key", fetchImpl });
    await expect(provider.generate({ query: "q", hits: [], signal: SIGNAL })).rejects.toMatchObject(
      { name: "QaProviderError" },
    );
  });
});
