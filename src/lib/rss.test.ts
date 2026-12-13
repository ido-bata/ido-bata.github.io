import { describe, expect, it } from "vitest";
import { buildRssFeed, escapeXml, toRfc822Date, type FeedItem } from "./rss";

const CHANNEL = {
  title: "ido-bata ブログ",
  link: "https://ido-bata.github.io/",
  description: "いど端コミュニティの公式サイト ブログ。",
};

const ITEMS: FeedItem[] = [
  {
    title: "v0.5.0 をリリースしました — サイト全面更新",
    link: "https://ido-bata.github.io/blog/2026-12-12-v0-5-0-release/",
    date: "2026-12-12",
    description: "いど端公式サイト v0.5.0 をリリースしました。",
  },
];

describe("rss", () => {
  it("escapes XML special characters", () => {
    expect(escapeXml("a & b < c > d \"e\" 'f'")).toBe(
      "a &amp; b &lt; c &gt; d &quot;e&quot; &apos;f&apos;",
    );
    expect(escapeXml("<script>&</script>")).toBe("&lt;script&gt;&amp;&lt;/script&gt;");
  });

  it("formats RFC 822 pubDates in UTC regardless of the build machine timezone", () => {
    expect(toRfc822Date("2026-12-12")).toBe("Sat, 12 Dec 2026 00:00:00 GMT");
    expect(toRfc822Date("2026-12-13T02:16:53Z")).toBe("Sun, 13 Dec 2026 02:16:53 GMT");
  });

  it("builds an RSS 2.0 document with channel metadata and items", () => {
    const xml = buildRssFeed(CHANNEL, ITEMS);

    expect(xml).toContain('<?xml version="1.0" encoding="UTF-8"?>');
    expect(xml).toContain('<rss version="2.0">');
    expect(xml).toContain("<title>ido-bata ブログ</title>");
    expect(xml).toContain("<link>https://ido-bata.github.io/</link>");
    expect(xml).toContain("<item>");
    expect(xml).toContain(`<guid>${ITEMS[0].link}</guid>`);
    expect(xml).toContain("<pubDate>Sat, 12 Dec 2026 00:00:00 GMT</pubDate>");
  });

  it("escapes item content so markup in titles cannot break the document", () => {
    const xml = buildRssFeed(CHANNEL, [
      {
        title: 'a & "b"',
        link: "https://example.com/x?a=1&b=2",
        date: "2026-12-12",
        description: "<p>x</p>",
      },
    ]);

    expect(xml).toContain("<title>a &amp; &quot;b&quot;</title>");
    expect(xml).toContain("<link>https://example.com/x?a=1&amp;b=2</link>");
    expect(xml).toContain("<description>&lt;p&gt;x&lt;/p&gt;</description>");
  });

  it("omits lastBuildDate when there are no items", () => {
    const xml = buildRssFeed(CHANNEL, []);
    expect(xml).not.toContain("<lastBuildDate>");
  });

  it("produces well-formed XML (balanced tags, no stray special characters)", () => {
    const xml = buildRssFeed(CHANNEL, ITEMS);

    // Stack-based tag balance check: the generated document has no
    // self-closing / void elements, so every open tag must be closed.
    const tagPattern = /<\/?([A-Za-z][A-Za-z0-9]*)((?:\s+[A-Za-z-]+="[^"]*")*)\s*\/?>/g;
    const stack: string[] = [];
    let match: RegExpExecArray | null;
    while ((match = tagPattern.exec(xml)) !== null) {
      const [raw, name] = match;
      if (raw.startsWith("</")) {
        const open = stack.pop();
        expect(open, `closing </${name}> matched an open <${open ?? "none"}>`).toBe(name);
      } else if (!raw.endsWith("/>")) {
        stack.push(name);
      }
    }
    expect(stack).toEqual([]);

    // Raw unescaped <, > or & may only appear as tag markup — every text
    // node between tags must be free of them.
    const textNodes = xml.split(/<[^>]*>/).filter((text) => text.trim().length > 0);
    for (const text of textNodes) {
      expect(text).not.toMatch(/[<>]/);
      expect(text).not.toMatch(/&(?!amp;|lt;|gt;|quot;|apos;)/);
    }
  });
});
