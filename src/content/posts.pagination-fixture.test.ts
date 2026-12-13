import { describe, expect, it, vi } from "vitest";
import { getAllPosts, paginatePosts } from "./posts";

/**
 * Fixture Markdown posts read through a mocked `node:fs` (Issue #13).
 *
 * They never touch `src/content/posts/` — the real directory keeps only
 * genuine content — while proving the full read -> parse -> sort ->
 * paginate pipeline with more posts than one page holds.
 */
const FIXTURE_POST_FILES = vi.hoisted(() => ({
  "2027-01-01-fixture-a.md":
    "---\ntitle: フィクスチャ A\ndate: 2027-01-01\ntags: [テスト]\nsummary: フィクスチャ投稿 A\n---\n\n本文 A\n",
  "2027-01-02-fixture-b.md": "---\ntitle: フィクスチャ B\ndate: 2027-01-02\n---\n\n本文 B\n",
  "2027-01-03-fixture-c.md": "---\ntitle: フィクスチャ C\ndate: 2027-01-03\n---\n\n本文 C\n",
  "2027-01-04-fixture-d.md": "---\ntitle: フィクスチャ D\ndate: 2027-01-04\n---\n\n本文 D\n",
  "2027-01-05-fixture-e.md": "---\ntitle: フィクスチャ E\ndate: 2027-01-05\n---\n\n本文 E\n",
  "2027-01-06-fixture-f.md": "---\ntitle: フィクスチャ F\ndate: 2027-01-06\n---\n\n本文 F\n",
  "2027-01-07-fixture-draft.md":
    "---\ntitle: 下書きフィクスチャ\ndate: 2027-01-07\ndraft: true\n---\n\n下書き本文\n",
}));

vi.mock("node:fs", () => ({
  default: {
    readdirSync: vi.fn(() => Object.keys(FIXTURE_POST_FILES)),
    readFileSync: vi.fn((filePath: unknown) => {
      const fileName = String(filePath).split(/[\\/]/).pop() ?? "";
      const raw = FIXTURE_POST_FILES[fileName as keyof typeof FIXTURE_POST_FILES];
      if (raw === undefined) {
        throw new Error(`Unexpected readFileSync target in fixture test: ${String(filePath)}`);
      }
      return raw;
    }),
  },
}));

describe("posts pipeline with pagination fixtures", () => {
  it("reads the fixture directory into sorted posts, drafts excluded", () => {
    const posts = getAllPosts();

    expect(posts.map((post) => post.slug)).toEqual([
      "2027-01-06-fixture-f",
      "2027-01-05-fixture-e",
      "2027-01-04-fixture-d",
      "2027-01-03-fixture-c",
      "2027-01-02-fixture-b",
      "2027-01-01-fixture-a",
    ]);
  });

  it("produces multiple pages from the fixture posts", () => {
    const posts = getAllPosts();

    // 6 published fixtures, 2 per page -> 3 pages (the draft never counts).
    const page1 = paginatePosts(posts, 1, 2);
    const page2 = paginatePosts(posts, 2, 2);
    const page3 = paginatePosts(posts, 3, 2);

    expect(page1.totalPages).toBe(3);
    expect(page1.items.map((post) => post.slug)).toEqual([
      "2027-01-06-fixture-f",
      "2027-01-05-fixture-e",
    ]);
    expect(page2.items.map((post) => post.slug)).toEqual([
      "2027-01-04-fixture-d",
      "2027-01-03-fixture-c",
    ]);
    expect(page3.items.map((post) => post.slug)).toEqual([
      "2027-01-02-fixture-b",
      "2027-01-01-fixture-a",
    ]);
  });

  it("never drops or duplicates a fixture across pages", () => {
    const posts = getAllPosts();
    const { totalPages } = paginatePosts(posts, 1, 4);

    const concatenated = Array.from({ length: totalPages }, (_, index) =>
      paginatePosts(posts, index + 1, 4),
    ).flatMap((result) => result.items);

    expect(concatenated).toEqual(posts);
  });
});
