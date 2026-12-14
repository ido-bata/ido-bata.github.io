import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import EnglishTopPage from "./page";
import { IDOBATA_TIME } from "@/content/activities";
import { PROJECTS } from "@/content/projects";
import { getProjectCopyEn } from "@/content/i18n/projects.en";
import { getNewsSortedByDateDesc } from "@/content/news";
import { getPublishedPosts } from "@/content/posts";

/**
 * The en top page mirrors the Japanese second-pass structure: hero +
 * "now" panel in the first viewport, then representative projects and
 * the join links.
 */
describe("English top page", () => {
  afterEach(cleanup);

  it("renders the second-pass structure: hero + Now panel → Projects → Join", () => {
    render(<EnglishTopPage />);

    expect(screen.getByRole("heading", { level: 1, name: "ido-bata" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "Now" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "Projects" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "Join" })).toBeTruthy();
    // Activity lives inside the panel as a linked row (no own group label).
    const activity = screen
      .getAllByRole("link")
      .find((element) => element.getAttribute("href") === IDOBATA_TIME.path);
    expect(activity?.textContent).toContain(IDOBATA_TIME.name);
  });

  it("shows a merged chronological update list in the panel", () => {
    render(<EnglishTopPage />);

    const expected = [
      ...getNewsSortedByDateDesc().map((item) => ({
        date: item.date,
        title: item.title,
        href: "/en/news",
      })),
      ...getPublishedPosts().map((post) => ({
        date: post.date,
        title: post.title,
        href: `/en/blog/${post.slug}`,
      })),
    ]
      .sort((a, b) => (a.date < b.date ? 1 : -1))
      .slice(0, 3);

    const panelRows = screen
      .getAllByRole("link")
      .filter(
        (element) =>
          element.getAttribute("href") === "/en/news" ||
          element.getAttribute("href")?.startsWith("/en/blog/"),
      );
    expect(panelRows).toHaveLength(3);
    for (const item of expected) {
      expect(
        panelRows.find((element) => element.textContent?.includes(item.title)),
        `${item.title} must be in the merged chronological list`,
      ).toBeTruthy();
    }
  });

  it("lists the representative tools (short functional label) and links the full list", () => {
    render(<EnglishTopPage />);

    const tools = PROJECTS.filter((project) => project.category === "tool");
    for (const project of tools) {
      const link = screen
        .getAllByRole("link")
        .find((element) => element.getAttribute("href") === `/en/projects/${project.slug}`);
      expect(link, `${project.slug} must be linked from the list`).toBeTruthy();
      expect(link?.textContent).toContain(project.name);
      expect(link?.textContent).toContain(getProjectCopyEn(project).listLabel);
    }
    expect(screen.getByRole("link", { name: "All projects" })).toBeTruthy();
  });

  it("links the activity line to its page", () => {
    render(<EnglishTopPage />);

    const activityLink = screen
      .getAllByRole("link")
      .find((element) => element.getAttribute("href") === IDOBATA_TIME.path);
    expect(activityLink).toBeTruthy();
    expect(activityLink?.textContent).toContain(IDOBATA_TIME.name);
  });

  it("links the newcomer guide and rules pages", () => {
    render(<EnglishTopPage />);

    expect(screen.getByRole("link", { name: "New here" }).getAttribute("href")).toBe("/en/welcome");
    expect(screen.getByRole("link", { name: "Server rules" }).getAttribute("href")).toBe(
      "/en/community/rules",
    );
  });

  it("hides the Discord CTA when NEXT_PUBLIC_DISCORD_INVITE is unset", () => {
    render(<EnglishTopPage />);

    const cta = screen.queryAllByRole("link", { name: /Discord サーバに参加/ });
    expect(cta).toHaveLength(0);
  });
});
