import { describe, expect, it } from "vitest";
import { paginatePosts, POSTS_PER_PAGE, type Post } from "./posts";

/**
 * Pure pagination contract of `paginatePosts` (Issue #13), exercised on
 * in-memory {@link Post} fixtures — no filesystem involved.
 */
function fixturePost(slug: string, date: string): Post {
  return {
    slug,
    title: `fixture: ${slug}`,
    date,
    tags: [],
    summary: "",
    draft: false,
    html: `<p>${slug}</p>`,
  };
}

function fixturePosts(count: number): Post[] {
  return Array.from({ length: count }, (_, index) =>
    fixturePost(
      `fixture-${String(index + 1).padStart(2, "0")}`,
      `2027-01-${String(index + 1).padStart(2, "0")}`,
    ),
  );
}

describe("paginatePosts", () => {
  it("handles the empty list as a single, empty page", () => {
    expect(paginatePosts([], 1, 3)).toEqual({ items: [], page: 1, totalPages: 1 });
  });

  it("keeps fewer posts than the page size on one page", () => {
    const posts = fixturePosts(3);

    expect(paginatePosts(posts, 1, 10)).toEqual({ items: posts, page: 1, totalPages: 1 });
  });

  it("keeps exactly one page worth of posts on a single page (no pager)", () => {
    const posts = fixturePosts(POSTS_PER_PAGE);

    const result = paginatePosts(posts, 1, POSTS_PER_PAGE);
    expect(result.totalPages).toBe(1);
    expect(result.items).toEqual(posts);
  });

  it("splits page-size + 1 posts into two pages", () => {
    const posts = fixturePosts(POSTS_PER_PAGE + 1);

    const page1 = paginatePosts(posts, 1, POSTS_PER_PAGE);
    const page2 = paginatePosts(posts, 2, POSTS_PER_PAGE);

    expect(page1.totalPages).toBe(2);
    expect(page1.items).toHaveLength(POSTS_PER_PAGE);
    expect(page2.items).toEqual([posts[POSTS_PER_PAGE]]);
  });

  it("slices the middle of a multi-page list in order", () => {
    const posts = fixturePosts(12);

    const page1 = paginatePosts(posts, 1, 5);
    const page2 = paginatePosts(posts, 2, 5);
    const page3 = paginatePosts(posts, 3, 5);

    expect(page1.items.map((post) => post.slug)).toEqual([
      "fixture-01",
      "fixture-02",
      "fixture-03",
      "fixture-04",
      "fixture-05",
    ]);
    expect(page2.items.map((post) => post.slug)).toEqual([
      "fixture-06",
      "fixture-07",
      "fixture-08",
      "fixture-09",
      "fixture-10",
    ]);
    expect(page3.items.map((post) => post.slug)).toEqual(["fixture-11", "fixture-12"]);
  });

  it("clamps out-of-range pages instead of returning empty items", () => {
    const posts = fixturePosts(12);

    expect(paginatePosts(posts, 0, 5).page).toBe(1);
    expect(paginatePosts(posts, -3, 5).page).toBe(1);
    expect(paginatePosts(posts, 99, 5).page).toBe(3);
    expect(paginatePosts(posts, 99, 5).items).toEqual(paginatePosts(posts, 3, 5).items);
  });

  it("partitions the list: every page concatenated reproduces the input", () => {
    for (const perPage of [1, 3, 5, POSTS_PER_PAGE]) {
      const posts = fixturePosts(12);
      const { totalPages } = paginatePosts(posts, 1, perPage);

      const concatenated = Array.from({ length: totalPages }, (_, index) =>
        paginatePosts(posts, index + 1, perPage),
      ).flatMap((result) => result.items);

      expect(concatenated).toEqual(posts);
    }
  });
});
