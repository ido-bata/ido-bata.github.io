import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Footer } from "./Footer";

describe("Footer (issue #173 redesign)", () => {
  it("stays an auxiliary band: brand, auxiliary links, external identity, copyright", () => {
    render(<Footer />);

    expect(screen.getByRole("navigation", { name: "サイト案内" })).toBeTruthy();
    // Auxiliary links — horizontal row, no sitemap.
    expect(screen.getByRole("link", { name: "規約" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "FAQ" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "お問い合わせ" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "検索" })).toBeTruthy();
    // External identity.
    expect(screen.getByRole("link", { name: "GitHub ↗" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "X ↗" })).toBeTruthy();
    expect(screen.getByText(/© \d{4} ido-bata/)).toBeTruthy();
  });

  it("no longer duplicates the sitemap, philosophy, or administrator block (issue #173)", () => {
    const { container: scope } = render(<Footer />);

    // The philosophy block is canonical on /about; the administrator
    // block too. The 13-link Explore list was replaced by the header
    // menu. None of them belong in the footer.
    expect(screen.queryByText("理念")).toBeNull();
    expect(screen.queryByText("実利")).toBeNull();
    expect(screen.queryByText("管理者")).toBeNull();
    // Footer link count stays small (brand + auxiliary + external).
    const footer = scope.querySelector("footer")!;
    expect(footer.querySelectorAll("a").length).toBeLessThanOrEqual(8);
  });
});
