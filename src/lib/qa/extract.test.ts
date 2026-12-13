import { describe, expect, it } from "vitest";
import { extractPageChunks, outPathToUrlPath } from "./extract";

describe("outPathToUrlPath", () => {
  it("maps index.html files to their directory URL with a trailing slash", () => {
    expect(outPathToUrlPath("about/index.html")).toBe("/about/");
    expect(outPathToUrlPath("faq/index.html")).toBe("/faq/");
  });

  it("keeps the root as /", () => {
    expect(outPathToUrlPath("index.html")).toBe("/");
  });
});

const PAGE_HTML = `<!DOCTYPE html>
<html lang="ja">
<head><title>よくある質問 | ido-bata</title></head>
<body>
<header data-pagefind-ignore>グローバルナビ 参加する このサイトについて</header>
<main id="main">
  <h1>よくある質問</h1>
  <h2>参加方法</h2>
  <p>ido-bataへの参加はDiscordサーバーへの参加から始まります。</p>
  <p>まずは招待リンクからサーバーに参加してください。</p>
  <h2>活動時間</h2>
  <p>いどばたタイムは毎日21時から24時までの集中作業時間です。</p>
</main>
<footer>© ido-bata</footer>
</body>
</html>`;

describe("extractPageChunks", () => {
  it("extracts main content blocks and drops site chrome", () => {
    const page = extractPageChunks(PAGE_HTML, "/faq/");
    expect(page.title).toBe("よくある質問 | ido-bata");
    const allText = page.chunks.map((chunk) => chunk.text).join(" ");
    expect(allText).toContain("ido-bataへの参加はDiscordサーバーへの参加から始まります");
    expect(allText).toContain("いどばたタイムは毎日21時から24時まで");
    // Site chrome (header/footer) must never enter the index.
    expect(allText).not.toContain("グローバルナビ");
    expect(allText).not.toContain("© ido-bata");
  });

  it("attaches the nearest preceding heading to each block", () => {
    const page = extractPageChunks(PAGE_HTML, "/faq/");
    const joinChunk = page.chunks.find((chunk) =>
      chunk.text.includes("Discordサーバーへの参加から始まります"),
    );
    expect(joinChunk?.heading).toBe("参加方法");
  });

  it("returns no chunks when the page has no <main>", () => {
    const page = extractPageChunks("<html><body><p>chrome only</p></body></html>", "/x/");
    expect(page.chunks).toEqual([]);
  });

  it("removes [data-pagefind-ignore] subtrees", () => {
    const html = `<html><body><main><div data-pagefind-ignore>内部向けメモ</div><p>公開テキスト</p></main></body></html>`;
    const page = extractPageChunks(html, "/x/");
    const allText = page.chunks.map((chunk) => chunk.text).join(" ");
    expect(allText).not.toContain("内部向けメモ");
    expect(allText).toContain("公開テキスト");
  });
});
