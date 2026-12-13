import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QaBot } from "./QaBot";
import { SlidingWindowRateLimiter } from "@/lib/qa/rate-limit";
import type { AnswerGenerator, QaAnswer, QaIndex } from "@/lib/qa/types";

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
  ],
};

const FIXTURE_ANSWER: QaAnswer = {
  query: "参加方法は？",
  status: "answer",
  summary: "ido-bataへの参加はDiscordサーバーへの参加から始まります。",
  sources: [
    { url: "/faq/", title: "よくある質問", heading: "参加方法", snippet: "ido-bataへの参加は…" },
  ],
  mode: "local-retrieval",
};

function makeGenerator(answer: Partial<QaAnswer> = {}): AnswerGenerator {
  const base: QaAnswer = { ...FIXTURE_ANSWER, ...answer };
  return {
    mode: "local-retrieval",
    isConfigured: () => true,
    generate: vi.fn(async () => base),
  };
}

async function ask(query: string) {
  const input = screen.getByLabelText("質問を入力");
  fireEvent.change(input, { target: { value: query } });
  fireEvent.click(screen.getByRole("button", { name: "質問する" }));
}

describe("QaBot", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("shows the idle guidance with no external transmission claim", () => {
    render(<QaBot generator={makeGenerator()} />);
    expect(screen.getByText(/入力内容はどこにも送信されません/)).toBeTruthy();
  });

  it("renders an answer with site-internal source citations", async () => {
    render(<QaBot generator={makeGenerator()} />);
    await ask("参加方法は？");
    await waitFor(() => expect(screen.getByText(FIXTURE_ANSWER.summary)).toBeTruthy());
    const citation = screen.getByRole("link", { name: /よくある質問 — 参加方法/ });
    expect(citation.getAttribute("href")).toBe("/faq/");
  });

  it("renders the no-result state without citations", async () => {
    render(
      <QaBot
        generator={makeGenerator({
          status: "no-result",
          summary: "関連する情報が見つかりませんでした。",
          sources: [],
        })}
      />,
    );
    await ask("存在しない話題");
    await waitFor(() =>
      expect(screen.getByText("関連する情報が見つかりませんでした。")).toBeTruthy(),
    );
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("renders the error state when the generator throws", async () => {
    const failing: AnswerGenerator = {
      mode: "local-retrieval",
      isConfigured: () => true,
      generate: async () => {
        throw new Error("boom");
      },
    };
    render(<QaBot generator={failing} />);
    await ask("参加方法は？");
    await waitFor(() => expect(screen.getByText(/エラーが発生しました/)).toBeTruthy());
  });

  it("renders a distinct error when the index fails to load (QaIndexError)", async () => {
    const failing: AnswerGenerator = {
      mode: "local-retrieval",
      isConfigured: () => true,
      generate: async () => {
        throw new (await import("@/lib/qa/types")).QaIndexError("index missing");
      },
    };
    render(<QaBot generator={failing} />);
    await ask("参加方法は？");
    await waitFor(() =>
      expect(screen.getByText(/Q&Aインデックスを読み込めませんでした/)).toBeTruthy(),
    );
  });

  it("throttles asks: an exhausted limiter blocks the ask and never calls the generator", async () => {
    const generate = vi.fn();
    const generator: AnswerGenerator = {
      mode: "local-retrieval",
      isConfigured: () => true,
      generate,
    };
    const exhausted = new SlidingWindowRateLimiter({ limit: 1, windowMs: 60_000, now: () => 0 });
    exhausted.tryAcquire(); // consume the single allowed ask

    render(<QaBot generator={generator} rateLimiter={exhausted} />);
    await ask("参加方法は？");
    await waitFor(() => expect(screen.getByText(/しばらく待ってから/)).toBeTruthy());
    expect(generate).not.toHaveBeenCalled();
  });

  it("ignores whitespace-only submissions", () => {
    const generate = vi.fn(async () => FIXTURE_ANSWER);
    const generator: AnswerGenerator = {
      mode: "local-retrieval",
      isConfigured: () => true,
      generate,
    };
    render(<QaBot generator={generator} />);
    const submit = screen.getByRole("button", { name: "質問する" }) as HTMLButtonElement;
    expect(submit.disabled).toBe(true);
    expect(generate).not.toHaveBeenCalled();
  });

  describe("inert default (no external transmission)", () => {
    const realFetch = globalThis.fetch;

    beforeEach(() => {
      // `NEXT_PUBLIC_QA_ENDPOINT` is unset in the test env, so the
      // default generator is the local retrieval one. The only fetch it
      // may ever perform is the same-origin index asset.
      globalThis.fetch = vi.fn(async (input: RequestInfo | URL) => {
        const url =
          typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
        if (url === "/qa-index.json") {
          return new Response(JSON.stringify(FIXTURE_INDEX), { status: 200 });
        }
        throw new Error(`unexpected fetch: ${url}`);
      });
    });

    afterEach(() => {
      globalThis.fetch = realFetch;
    });

    it("asks a question end-to-end using only the same-origin index asset", async () => {
      render(<QaBot />);
      await ask("参加方法は？");
      await waitFor(() =>
        expect(screen.getAllByText(/Discordサーバーへの参加から始まります/).length).toBeGreaterThan(
          0,
        ),
      );

      const fetchMock = globalThis.fetch as unknown as ReturnType<typeof vi.fn>;
      for (const call of fetchMock.mock.calls) {
        const url = String(call[0]);
        expect(url.startsWith("/")).toBe(true);
      }

      // No third-party script was injected either.
      for (const script of document.querySelectorAll("script[src]")) {
        expect(script.getAttribute("src")).toMatch(/^\//);
      }
    });
  });
});
