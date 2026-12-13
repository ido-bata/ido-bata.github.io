/**
 * Integration tests for the Q&A endpoint (issue #57, ADR-0005).
 *
 * All requests run in-process via Hono's `app.request()` — zero external
 * network. The LLM provider is a stub; the extractive path additionally
 * proves it answers with global `fetch` replaced by a throwing spy.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { parseQaIndex } from "../../src/lib/qa/index-loader";
import type { QaIndex } from "../../src/lib/qa/types";
import { createQaApp, type QaAppDeps } from "../src/qa/app";
import {
  QaProviderError,
  QaProviderTimeoutError,
  type QaGenerationContext,
  type QaGenerationProvider,
  type QaProviderResult,
} from "../src/qa/provider";
import fixtureJson from "../fixtures/qa-index.json";

const fixture: QaIndex = parseQaIndex(fixtureJson);
const SITE_ORIGIN = "http://localhost:3000";

function baseDeps(overrides: Partial<QaAppDeps> = {}): QaAppDeps {
  return {
    loadIndex: () => Promise.resolve(fixture),
    provider: new StubProvider({ summary: "要約", citedUrls: [] }),
    allowedOrigins: [SITE_ORIGIN],
    ...overrides,
  };
}

async function post(
  app: ReturnType<typeof createQaApp>,
  body: string,
  headers: Record<string, string> = {},
): Promise<Response> {
  return await app.request("http://qa.local/qa", {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body,
  });
}

function postQuery(
  app: ReturnType<typeof createQaApp>,
  query: unknown,
  headers: Record<string, string> = {},
): Promise<Response> {
  return post(app, JSON.stringify({ query }), headers);
}

class StubProvider implements QaGenerationProvider {
  readonly kind = "llm" as const;
  calls = 0;
  constructor(private readonly result: QaProviderResult | Error) {}
  generate(): Promise<QaProviderResult> {
    this.calls += 1;
    if (this.result instanceof Error) return Promise.reject(this.result);
    return Promise.resolve(this.result);
  }
}

/** A provider that never resolves until its signal is aborted. */
class StallingProvider implements QaGenerationProvider {
  readonly kind = "llm" as const;
  generate(context: QaGenerationContext): Promise<QaProviderResult> {
    return new Promise((_resolve, reject) => {
      context.signal.addEventListener("abort", () => reject(new QaProviderTimeoutError()), {
        once: true,
      });
    });
  }
}

describe("QA endpoint: contract", () => {
  it("answers a matching query with verified sources", async () => {
    const app = createQaApp(baseDeps());
    const res = await postQuery(app, "参加費や料金はかかりますか");
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    const body = (await res.json()) as {
      status: string;
      summary: string;
      sources: { url: string; title: string; snippet: string }[];
    };
    expect(body.status).toBe("answer");
    expect(body.summary.length).toBeGreaterThan(0);
    expect(body.sources.length).toBeGreaterThan(0);
    for (const source of body.sources) {
      expect(source.url).toMatch(/^\//u);
      expect(fixture.chunks.some((chunk) => chunk.url === source.url)).toBe(true);
      expect(source.title.length).toBeGreaterThan(0);
      expect(source.snippet.length).toBeGreaterThan(0);
    }
    const top = body.sources[0];
    expect(top.url).toBe("/faq/");
    expect(top.title).toBe("よくある質問");
    expect(top.snippet).toContain("無料");
  });

  it("ranks a Discord question to the FAQ Discord chunk", async () => {
    const app = createQaApp(baseDeps());
    const res = await postQuery(app, "Discord サーバーにはどうやって参加しますか");
    const body = (await res.json()) as { status: string; sources: { url: string }[] };
    expect(body.status).toBe("answer");
    expect(body.sources[0]?.url).toBe("/faq/");
    expect(body.sources.some((source) => source.url === "/faq/")).toBe(true);
  });

  it("returns 200 no-result with empty sources for unmatched queries", async () => {
    const app = createQaApp(baseDeps());
    for (const query of ["xyzzyqwerty", "nonexistent-topic-xyz"]) {
      const res = await postQuery(app, query);
      expect(res.status).toBe(200);
      const body = (await res.json()) as { status: string; summary: string; sources: string[] };
      expect(body.status).toBe("no-result");
      expect(body.summary).toContain("見つかりませんでした");
      expect(body.sources).toEqual([]);
    }
  });

  it("exposes a health endpoint without touching the provider", async () => {
    const provider = new StubProvider({ summary: "x", citedUrls: [] });
    const app = createQaApp(baseDeps({ provider }));
    const res = await app.request("http://qa.local/health");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, provider: "llm" });
    expect(provider.calls).toBe(0);
  });

  it("answers 404 for GET on the endpoint path", async () => {
    const app = createQaApp(baseDeps());
    const res = await app.request("http://qa.local/qa");
    expect(res.status).toBe(404);
  });
});

describe("QA endpoint: input validation", () => {
  const app = createQaApp(baseDeps());

  it.each([
    ["non-JSON body", "not json"],
    ["non-object body", JSON.stringify("query")],
    ["missing query", JSON.stringify({})],
    ["non-string query", JSON.stringify({ query: 42 })],
    ["empty query", JSON.stringify({ query: "   " })],
    ["over-length query", JSON.stringify({ query: "あ".repeat(501) })],
  ])("rejects %s with 400 invalid-query", async (_name, body) => {
    const res = await post(app, body);
    expect(res.status).toBe(400);
    const body2 = (await res.json()) as { error: { code: string } };
    expect(body2.error.code).toBe("invalid-query");
  });
});

describe("QA endpoint: citation verification", () => {
  it("strips off-index and external URLs nominated by the provider", async () => {
    const provider = new StubProvider({
      summary: "要約",
      citedUrls: ["/faq/", "https://evil.example/x", "/evil/", "//evil.example/x", "/FAQ/"],
    });
    const app = createQaApp(baseDeps({ provider }));
    const res = await postQuery(app, "参加費");
    const body = (await res.json()) as { sources: { url: string }[] };
    const urls = body.sources.map((source) => source.url);
    expect(urls).toEqual(["/faq/"]);
  });

  it("rebuilds title and snippet from the index, never from the provider", async () => {
    const provider = new StubProvider({
      summary: "要約",
      citedUrls: ["/rules/"],
    });
    const app = createQaApp(baseDeps({ provider }));
    const res = await postQuery(app, "ライセンス");
    const body = (await res.json()) as {
      sources: { url: string; title: string; snippet: string }[];
    };
    expect(body.sources[0]?.title).toBe("コミュニティルール");
    expect(body.sources[0]?.snippet).toContain("CC BY 4.0");
  });

  it("falls back to the retrieved chunks when every citation fails verification", async () => {
    const provider = new StubProvider({
      summary: "要約",
      citedUrls: ["https://evil.example/only"],
    });
    const app = createQaApp(baseDeps({ provider }));
    const res = await postQuery(app, "参加費はかかりますか");
    const body = (await res.json()) as { sources: { url: string }[] };
    expect(body.sources.length).toBeGreaterThan(0);
    for (const source of body.sources) {
      expect(fixture.chunks.some((chunk) => chunk.url === source.url)).toBe(true);
    }
  });
});

describe("QA endpoint: provider failures", () => {
  it("maps a provider error to 502 without leaking details", async () => {
    const provider = new StubProvider(new QaProviderError("secret detail abc"));
    const app = createQaApp(baseDeps({ provider }));
    const res = await postQuery(app, "参加費");
    expect(res.status).toBe(502);
    const body = (await res.json()) as { error: { code: string; message: string } };
    expect(body.error.code).toBe("provider-error");
    expect(body.error.message).not.toContain("secret detail abc");
  });

  it("maps a provider timeout to 504", async () => {
    const app = createQaApp(
      baseDeps({ provider: new StallingProvider(), limits: { providerTimeoutMs: 30 } }),
    );
    const res = await postQuery(app, "参加費");
    expect(res.status).toBe(504);
    const body = (await res.json()) as { error: { code: string } };
    expect(body.error.code).toBe("provider-timeout");
  });

  it("maps a missing index to 503 and does not cache the failure", async () => {
    let calls = 0;
    const app = createQaApp(
      baseDeps({
        loadIndex: () => {
          calls += 1;
          return Promise.reject(new Error("index gone"));
        },
      }),
    );
    for (let i = 0; i < 2; i += 1) {
      const res = await postQuery(app, "参加費");
      expect(res.status).toBe(503);
      const body = (await res.json()) as { error: { code: string } };
      expect(body.error.code).toBe("index-unavailable");
    }
    expect(calls).toBe(2);
  });

  it("is disabled (503) when no index loader is wired", async () => {
    const app = createQaApp({ provider: new StubProvider({ summary: "x", citedUrls: [] }) });
    const res = await postQuery(app, "参加費");
    expect(res.status).toBe(503);
  });

  it("maps unexpected internal errors to 500 without details", async () => {
    const provider: QaGenerationProvider = {
      kind: "llm",
      generate: () => Promise.reject(new TypeError("boom /etc/passwd")),
    };
    const app = createQaApp(baseDeps({ provider }));
    const res = await postQuery(app, "参加費");
    expect(res.status).toBe(500);
    const body = (await res.json()) as { error: { code: string; message: string } };
    expect(body.error.code).toBe("internal");
    expect(body.error.message).not.toContain("passwd");
  });
});

describe("QA endpoint: rate limit", () => {
  it("answers 429 with Retry-After after 10 requests and recovers after the window", async () => {
    let now = 1_000_000;
    const app = createQaApp(baseDeps({ now: () => now }));
    for (let i = 0; i < 10; i += 1) {
      const res = await postQuery(app, "参加費");
      expect(res.status).not.toBe(429);
    }
    const limited = await postQuery(app, "参加費");
    expect(limited.status).toBe(429);
    const retryAfter = Number(limited.headers.get("retry-after"));
    expect(retryAfter).toBeGreaterThan(0);
    expect(retryAfter).toBeLessThanOrEqual(600);

    // Still inside the window: blocked. Past the window: allowed again.
    now += 599_000;
    expect((await postQuery(app, "参加費")).status).toBe(429);
    now += 2_000;
    expect((await postQuery(app, "参加費")).status).toBe(200);
  });

  it("tracks clients independently", async () => {
    const app = createQaApp(baseDeps());
    for (let i = 0; i < 10; i += 1) {
      const res = await postQuery(app, "参加費", { "cf-connecting-ip": "1.1.1.1" });
      expect(res.status).not.toBe(429);
    }
    const other = await postQuery(app, "参加費", { "cf-connecting-ip": "2.2.2.2" });
    expect(other.status).toBe(200);
    const same = await postQuery(app, "参加費", { "cf-connecting-ip": "1.1.1.1" });
    expect(same.status).toBe(429);
  });
});

describe("QA endpoint: origin / CORS", () => {
  const app = createQaApp(baseDeps());

  it("echoes an allowlisted origin", async () => {
    const res = await postQuery(app, "参加費", { origin: SITE_ORIGIN });
    expect(res.status).toBe(200);
    expect(res.headers.get("access-control-allow-origin")).toBe(SITE_ORIGIN);
    expect(res.headers.get("vary")).toContain("Origin");
  });

  it("refuses a non-allowlisted origin with 403", async () => {
    const res = await postQuery(app, "参加費", { origin: "https://evil.example" });
    expect(res.status).toBe(403);
    expect(res.headers.get("access-control-allow-origin")).toBeNull();
  });

  it("answers preflights for allowlisted origins only", async () => {
    const ok = await app.request("http://qa.local/qa", {
      method: "OPTIONS",
      headers: { origin: SITE_ORIGIN, "access-control-request-method": "POST" },
    });
    expect(ok.status).toBe(204);
    expect(ok.headers.get("access-control-allow-methods")).toContain("POST");

    const bad = await app.request("http://qa.local/qa", {
      method: "OPTIONS",
      headers: { origin: "https://evil.example", "access-control-request-method": "POST" },
    });
    expect(bad.status).toBe(403);
  });

  it("serves origin-less clients (curl, server-to-server)", async () => {
    const res = await postQuery(app, "参加費");
    expect(res.status).toBe(200);
    expect(res.headers.get("access-control-allow-origin")).toBeNull();
  });
});

describe("QA endpoint: no request/response logging", () => {
  it("never writes to the console, not even the query text", async () => {
    const spies = (["log", "info", "warn", "error", "debug", "trace"] as const).map((method) =>
      vi.spyOn(console, method).mockImplementation(() => {}),
    );
    try {
      const okApp = createQaApp(baseDeps());
      await postQuery(okApp, "機密情報を含む質問テキスト secret-query-text");
      await postQuery(okApp, "not json body");
      const errApp = createQaApp(
        baseDeps({ provider: new StubProvider(new QaProviderError("provider down")) }),
      );
      await postQuery(errApp, "機密情報を含む質問テキスト secret-query-text");
      for (const spy of spies) {
        expect(spy.mock.calls).toEqual([]);
      }
    } finally {
      for (const spy of spies) spy.mockRestore();
    }
  });
});

describe("QA endpoint: extractive mode is offline", () => {
  beforeEach(() => {
    // Defensive: tests must never reach a real network.
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.reject(new Error("external network call attempted"))),
    );
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("answers with the extractive provider and zero external calls", async () => {
    const { ExtractiveProvider } = await import("../src/qa/extractive-provider");
    const app = createQaApp(baseDeps({ provider: new ExtractiveProvider() }));
    const res = await postQuery(app, "Discord に参加するには");
    expect(res.status).toBe(200);
    const body = (await res.json()) as { status: string; summary: string; sources: unknown[] };
    expect(body.status).toBe("answer");
    expect(body.sources.length).toBeGreaterThan(0);
    expect(vi.mocked(fetch)).not.toHaveBeenCalled();
  });
});
