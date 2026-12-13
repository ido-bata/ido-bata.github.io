import { afterEach, describe, expect, it, vi } from "vitest";
import { QaIndexError, QaNotConfiguredError } from "./types";
import { RemoteLlmAdapter } from "./remote-llm-adapter";

const APPROVED_ENDPOINT = "https://qa.example.com/api/qa";

const APPROVED_RESPONSE = {
  status: "answer",
  summary: "参加はDiscordサーバーへの参加から始まります。",
  sources: [
    {
      url: "/faq/",
      title: "よくある質問",
      snippet: "参加はDiscordサーバーへの参加から始まります。",
    },
  ],
};

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "content-type": "application/json" },
  });
}

describe("RemoteLlmAdapter — inert-by-default contract", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("is unconfigured when the endpoint is unset and never touches the network", async () => {
    const fetchSpy = vi.fn();
    const adapter = new RemoteLlmAdapter({ endpoint: undefined, fetchImpl: fetchSpy });
    expect(adapter.isConfigured()).toBe(false);
    await expect(adapter.generate("参加方法は？")).rejects.toThrow(QaNotConfiguredError);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("makes no request before generate() is called (constructed ≠ active)", async () => {
    const fetchSpy = vi.fn();
    const adapter = new RemoteLlmAdapter({ endpoint: APPROVED_ENDPOINT, fetchImpl: fetchSpy });
    expect(adapter.isConfigured()).toBe(true);
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});

describe("RemoteLlmAdapter — configured behavior (future approved LLM mode)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("posts only the query to the approved endpoint and maps the response", async () => {
    const fetchSpy = vi.fn(async () => jsonResponse(APPROVED_RESPONSE));
    const adapter = new RemoteLlmAdapter({ endpoint: APPROVED_ENDPOINT, fetchImpl: fetchSpy });

    const answer = await adapter.generate("参加方法は？");
    expect(fetchSpy).toHaveBeenCalledOnce();
    const [url, init] = fetchSpy.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(APPROVED_ENDPOINT);
    expect(JSON.parse(String(init.body))).toEqual({ query: "参加方法は？" });
    expect(answer.mode).toBe("remote-llm");
    expect(answer.status).toBe("answer");
    expect(answer.sources[0].url).toBe("/faq/");
  });

  it("rejects sources pointing outside the site (no third-party citations)", async () => {
    const fetchSpy = vi.fn(async () =>
      jsonResponse({
        status: "answer",
        summary: "s",
        sources: [{ url: "https://evil.example.com/", title: "t", snippet: "s" }],
      }),
    );
    const adapter = new RemoteLlmAdapter({ endpoint: APPROVED_ENDPOINT, fetchImpl: fetchSpy });
    await expect(adapter.generate("q")).rejects.toThrow(QaIndexError);
  });

  it("surfaces HTTP and transport errors as QaIndexError", async () => {
    const failing = new RemoteLlmAdapter({
      endpoint: APPROVED_ENDPOINT,
      fetchImpl: async () => jsonResponse({}, 500),
    });
    await expect(failing.generate("q")).rejects.toThrow(QaIndexError);

    const throwing = new RemoteLlmAdapter({
      endpoint: APPROVED_ENDPOINT,
      fetchImpl: async () => {
        throw new Error("network down");
      },
    });
    await expect(throwing.generate("q")).rejects.toThrow(QaIndexError);
  });
});
