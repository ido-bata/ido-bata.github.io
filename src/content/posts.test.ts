import { describe, expect, it } from "vitest";
import {
  getAllPosts,
  getPostBySlug,
  getPublishedPosts,
  getRelatedPosts,
  paginatePosts,
} from "./posts";

describe("posts", () => {
  it("loads the seeded v0.5.0 release post with its frontmatter", () => {
    const post = getPostBySlug("2026-12-12-v0-5-0-release");

    expect(post).toBeDefined();
    expect(post?.title).toContain("v0.5.0");
    expect(post?.date).toBe("2026-12-12");
    expect(post?.tags).toContain("リリース");
    expect(post?.summary.length).toBeGreaterThan(0);
    expect(post?.draft).toBe(false);
  });

  it("renders Markdown bodies to HTML through the remark pipeline", () => {
    const post = getPostBySlug("2026-12-12-v0-5-0-release");

    expect(post?.html).toContain("<p>");
    // Markdown links survive the pipeline (remark-html default sanitization
    // keeps http(s) links).
    expect(post?.html).toContain(
      '<a href="https://github.com/ido-bata/ido-bata.github.io/releases/tag/v0.5.0"',
    );
  });

  it("sorts published posts newest first", () => {
    const posts = getPublishedPosts();
    const dates = posts.map((post) => post.date);

    expect(dates).toEqual([...dates].sort((a, b) => b.localeCompare(a)));
    expect(posts.length).toBeGreaterThan(0);
  });

  it("excludes draft: true posts from published lists and slugs", () => {
    const draft = getPostBySlug("2026-12-13-wip-draft", { includeDrafts: true });
    expect(draft?.draft).toBe(true);

    // The draft never reaches the published surface used by pages / RSS.
    expect(getPublishedPosts().some((post) => post.draft)).toBe(false);
    expect(getPostBySlug("2026-12-13-wip-draft")).toBeUndefined();
    expect(getPublishedPosts().map((post) => post.slug)).not.toContain("2026-12-13-wip-draft");
  });

  it("returns related posts only when tags actually overlap", () => {
    const seed = getPostBySlug("2026-12-12-v0-5-0-release");
    expect(seed).toBeDefined();
    if (!seed) return;

    // With a single published post there is nothing to relate to yet;
    // the helper must return an empty (not fabricated) list.
    expect(getRelatedPosts(seed)).toEqual([]);
  });

  it("keeps every slug unique and URL-safe", () => {
    const posts = getAllPosts({ includeDrafts: true });
    const slugs = posts.map((post) => post.slug);

    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) {
      expect(slug).toMatch(/^[a-z0-9][a-z0-9-]*$/);
    }
  });

  it("paginates the published list without dropping or duplicating posts", () => {
    const posts = getPublishedPosts();

    const page1 = paginatePosts(posts, 1, 1);
    expect(page1).toEqual({ items: [posts[0]], page: 1, totalPages: posts.length });

    // Out-of-range pages clamp to the nearest valid page.
    expect(paginatePosts(posts, 99, 1).page).toBe(posts.length);
    expect(paginatePosts(posts, 0, 1).page).toBe(1);

    // Pages partition the list: concatenating every page reproduces the input.
    const { totalPages } = paginatePosts(posts, 1, 2);
    const concatenated = Array.from({ length: totalPages }, (_, index) =>
      paginatePosts(posts, index + 1, 2),
    ).flatMap((result) => result.items);
    expect(concatenated).toEqual(posts);
  });
});
