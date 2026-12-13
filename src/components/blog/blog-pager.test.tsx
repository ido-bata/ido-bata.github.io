import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { BlogPager, blogPageHref } from "./blog-pager";

// vitest.config.ts sets `globals: false`, so @testing-library/react
// cannot auto-register cleanup between tests.
afterEach(cleanup);

describe("blogPageHref", () => {
  it("maps page 1 to the canonical /blog/ and others to /blog/page/<n>/", () => {
    expect(blogPageHref(1)).toBe("/blog/");
    expect(blogPageHref(2)).toBe("/blog/page/2/");
    expect(blogPageHref(12)).toBe("/blog/page/12/");
  });
});

describe("BlogPager", () => {
  it("renders nothing on a single-page list (no empty pager)", () => {
    const { container } = render(<BlogPager page={1} totalPages={1} />);

    expect(container.innerHTML).toBe("");
    expect(screen.queryByRole("navigation")).toBeNull();
  });

  it("renders prev/next links and the page indicator in the middle of a list", () => {
    render(<BlogPager page={2} totalPages={3} />);

    const nav = screen.getByRole("navigation", { name: "ブログ一覧のページ送り" });

    const prev = screen.getByRole("link", { name: "前のページ" });
    // Page 1 is the canonical /blog/, not /blog/page/1/.
    expect(prev.getAttribute("href")).toBe("/blog");
    expect(prev.getAttribute("rel")).toBe("prev");

    const next = screen.getByRole("link", { name: "次のページ" });
    expect(next.getAttribute("href")).toBe("/blog/page/3");
    expect(next.getAttribute("rel")).toBe("next");

    const indicator = screen.getByText("2 / 3 ページ");
    expect(indicator.getAttribute("aria-current")).toBe("page");
    expect(nav.contains(indicator)).toBe(true);
  });

  it("hides the prev link on the first page of a multi-page list", () => {
    render(<BlogPager page={1} totalPages={2} />);

    expect(screen.queryByRole("link", { name: "前のページ" })).toBeNull();
    expect(screen.getByRole("link", { name: "次のページ" }).getAttribute("href")).toBe(
      "/blog/page/2",
    );
    expect(screen.getByText("1 / 2 ページ").getAttribute("aria-current")).toBe("page");
  });

  it("hides the next link on the last page of a multi-page list", () => {
    render(<BlogPager page={3} totalPages={3} />);

    expect(screen.getByRole("link", { name: "前のページ" }).getAttribute("href")).toBe(
      "/blog/page/2",
    );
    expect(screen.queryByRole("link", { name: "次のページ" })).toBeNull();
    expect(screen.getByText("3 / 3 ページ").getAttribute("aria-current")).toBe("page");
  });
});
