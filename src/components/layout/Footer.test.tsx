import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Footer } from "./Footer";

describe("Footer", () => {
  it("keeps site, contribution, and administrator routes together", () => {
    render(<Footer />);

    expect(screen.getByRole("navigation", { name: "サイト案内" })).toBeTruthy();
    expect(screen.getByRole("navigation", { name: "サイトへの参加" })).toBeTruthy();
    expect(screen.getByText("samuido")).toBeTruthy();
    expect(screen.getByRole("link", { name: /GitHubリポジトリ/ })).toBeTruthy();
    expect(screen.getByRole("link", { name: /@361do_sleep/ })).toBeTruthy();
  });

  it("carries the three philosophy principles on every page (Issue #62)", () => {
    render(<Footer />);

    expect(screen.getAllByText("理念").length).toBeGreaterThan(0);
    for (const term of ["実利", "情報共有主体", "自由参加・自由脱退"]) {
      expect(screen.getAllByText(term).length).toBeGreaterThan(0);
    }
  });
});
