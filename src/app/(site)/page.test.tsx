import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import Home from "./page";
import { FEATURED_PROJECTS } from "@/content/projects";

describe("Home page", () => {
  it("renders site navigation before newcomer guidance", () => {
    render(<Home />);

    expect(screen.getByRole("heading", { level: 1, name: /いど端/ })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "使えるもの" })).toBeTruthy();
    // The featured row is curation-driven (HOMEPAGE_FEATURED_PROJECT_SLUGS),
    // so assert that exactly the curated projects appear — not a fixed
    // pair of names.
    for (const project of FEATURED_PROJECTS) {
      expect(
        screen.getByRole("link", { name: new RegExp(project.name) }).getAttribute("href"),
      ).toBe(`/projects/${project.slug}`);
    }
    expect(screen.getAllByRole("link", { name: /いど端 底力 タイム/ }).length).toBeGreaterThan(0);
    expect(
      screen.getByRole("link", { name: "すべてのプロジェクトを見る" }).getAttribute("href"),
    ).toBe("/projects");
    // CommunityVisual now also renders "samuido" as a chat author,
    // so the administrator name appears twice on the page — once in
    // the activity mockup, once in the People & source card. Check
    // presence rather than uniqueness.
    expect(screen.getAllByText("samuido").length).toBeGreaterThan(0);
    expect(screen.getByRole("link", { name: /GitHubリポジトリ/ })).toBeTruthy();

    expect(screen.getByRole("heading", { level: 2, name: "チャネルから探す" })).toBeTruthy();

    // The "Reference" section uses h3 for each reference card
    // (News / Welcome / Guide) — they sit one level below the
    // page-opening section h2s, so they read as siblings of the
    // wider section band rather than parallel sections.
    expect(screen.getByRole("heading", { level: 3, name: /最新の動き/ })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 3, name: /ルール・ガイドライン/ })).toBeTruthy();

    const labels = ["初めての方へ", "すべてのチャネルを見る"];
    for (const label of labels) {
      const matches = screen.getAllByRole("link", { name: new RegExp(label) });
      expect(matches.length).toBeGreaterThanOrEqual(1);
    }
  });

  it("hides the Discord CTA when NEXT_PUBLIC_DISCORD_INVITE is unset", () => {
    render(<Home />);
    // env is not set in the unit-test environment, so no Discord CTA
    // pointing at an external invite URL should appear inside <main>.
    const ctaButtons = screen.queryAllByRole("link", {
      name: /Discord サーバに参加/,
    });
    expect(ctaButtons).toHaveLength(0);
  });
});
