import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import BlogListPage, { generateStaticParams, generateMetadata } from "./page";

/**
 * Route-level pagination test for `/blog/page/<n>` (Issue #13).
 *
 * `node:fs` is mocked so the fixture Markdown posts below stand in for
 * `src/content/posts/` — the real directory keeps only genuine content.
 * `@/content/posts` is partially mocked to lower `POSTS_PER_PAGE` to 3,
 * so the 6 published fixtures span 3 list pages while the route itself
 * (generateStaticParams / generateMetadata / the page component) runs
 * exactly the code the build runs.
 */
const FIXTURE_POST_FILES = vi.hoisted(() => ({
  "2027-01-01-fixture-a.md":
    "---\ntitle: フィクスチャ A\ndate: 2027-01-01\nsummary: フィクスチャ投稿 A\n---\n\n本文 A\n",
  "2027-01-02-fixture-b.md": "---\ntitle: フィクスチャ B\ndate: 2027-01-02\n---\n\n本文 B\n",
  "2027-01-03-fixture-c.md": "---\ntitle: フィクスチャ C\ndate: 2027-01-03\n---\n\n本文 C\n",
  "2027-01-04-fixture-d.md": "---\ntitle: フィクスチャ D\ndate: 2027-01-04\n---\n\n本文 D\n",
  "2027-01-05-fixture-e.md": "---\ntitle: フィクスチャ E\ndate: 2027-01-05\n---\n\n本文 E\n",
  "2027-01-06-fixture-f.md": "---\ntitle: フィクスチャ F\ndate: 2027-01-06\n---\n\n本文 F\n",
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

// Route math: 6 published fixtures / 3 per page = 2 extra list pages.
vi.mock("@/content/posts", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/content/posts")>();
  return { ...actual, POSTS_PER_PAGE: 3 };
});

describe("/blog/page/[page] with fixture posts", () => {
  beforeEach(() => {
    cleanup();
  });

  it("generates static params only for pages 2..N (page 1 stays canonical at /blog/)", () => {
    // 6 published fixtures / 3 per page = 2 pages -> only page 2 here.
    expect(generateStaticParams()).toEqual([{ page: "2" }]);
  });

  it("titles paginated pages for the browser tab / social preview", async () => {
    await expect(
      generateMetadata({ params: Promise.resolve({ page: "2" }) }),
    ).resolves.toMatchObject({ title: "ブログ - 2ページ目" });
  });

  it("renders the last page with the remaining fixture posts and a working prev link", async () => {
    render(await BlogListPage({ params: Promise.resolve({ page: "2" }) }));

    expect(screen.getByText("2 / 2 ページ").getAttribute("aria-current")).toBe("page");
    // Page 1 is the canonical /blog/ (next/link strips the trailing slash
    // in the rendered attribute); there is no next page, so only a
    // disabled placeholder remains.
    expect(screen.getByRole("link", { name: "前のページ" }).getAttribute("href")).toBe("/blog");
    expect(screen.queryByRole("link", { name: "次のページ" })).toBeNull();

    // Page 2 holds posts 4..6 of the fixture list (newest first).
    expect(screen.getByRole("link", { name: "フィクスチャ C" })).not.toBeNull();
    expect(screen.getByRole("link", { name: "フィクスチャ B" })).not.toBeNull();
    expect(screen.getByRole("link", { name: "フィクスチャ A" })).not.toBeNull();
    expect(screen.queryByRole("link", { name: "フィクスチャ F" })).toBeNull();
  });

  it("404s pages beyond the last page instead of clamping", async () => {
    await expect(BlogListPage({ params: Promise.resolve({ page: "99" }) })).rejects.toThrow();
  });

  it("404s malformed page params", async () => {
    await expect(BlogListPage({ params: Promise.resolve({ page: "0" }) })).rejects.toThrow();
  });
});
