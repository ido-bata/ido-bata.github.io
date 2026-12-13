import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import BlogPage from "./page";

describe("Blog list page", () => {
  it("renders the published posts with date, tags and detail links", () => {
    render(<BlogPage />);

    // Seeded v0.5.0 release post (real facts from docs/CHANGELOG.md [0.5.0]).
    // next/link normalizes the trailing slash in the rendered attribute.
    const link = screen.getByRole("link", { name: /v0\.5\.0 をリリースしました/ });
    expect(link.getAttribute("href")).toBe("/blog/2026-12-12-v0-5-0-release");

    // Drafts never reach the list.
    expect(screen.queryByText(/執筆中/)).toBeNull();

    // RSS discovery from the list page.
    expect(screen.getByRole("link", { name: "RSSフィード" }).getAttribute("href")).toBe(
      "/feed.xml",
    );
  });

  it("renders no pager while every published post fits on one page", () => {
    // Real content: one published post (well under POSTS_PER_PAGE = 10),
    // so BlogPager returns null instead of an empty pager (Issue #13).
    render(<BlogPage />);

    expect(screen.queryByRole("navigation", { name: "ブログ一覧のページ送り" })).toBeNull();
  });
});
