import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import EnglishTopPage from "./page";
import { DISCORD_INVITE } from "@/lib/env";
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
    // Activity lives inside the panel as a linked row to the /en page.
    const activity = screen
      .getAllByRole("link")
      .find((element) => element.getAttribute("href") === "/en/activities/idobata-time");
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
        href: `/blog/${post.slug}`,
      })),
    ]
      .sort((a, b) => (a.date < b.date ? 1 : -1))
      .slice(0, 3);

    const panelRows = screen
      .getAllByRole("link")
      .filter(
        (element) =>
          element.getAttribute("href") === "/en/news" ||
          element.getAttribute("href")?.startsWith("/blog/"),
      );
    expect(panelRows).toHaveLength(3);
    for (const item of expected) {
      expect(
        panelRows.find((element) => element.textContent?.includes(item.title)),
        `${item.title} must be in the merged chronological list`,
      ).toBeTruthy();
    }
  });

  it("links Japanese-only posts to the Japanese article with the contract chip (audit finding 1)", () => {
    render(<EnglishTopPage />);

    // Posts have no English editions — never a /en/blog/<slug> deep link.
    for (const href of screen.getAllByRole("link").map((element) => element.getAttribute("href"))) {
      if (href?.startsWith("/en/blog/")) {
        expect(href, "only the /en/blog list, never a deep link").toBe("/en/blog/");
      }
    }
    for (const post of getPublishedPosts()
      .filter((post) =>
        [
          ...getNewsSortedByDateDesc().map((item) => item.date),
          ...getPublishedPosts().map((item) => item.date),
        ]
          .sort((a, b) => (a < b ? 1 : -1))
          .slice(0, 3)
          .includes(post.date),
      )
      .slice(0, 3)) {
      const row = screen
        .getAllByRole("link")
        .find((element) => element.getAttribute("href") === `/blog/${post.slug}`);
      expect(row?.textContent).toContain("Japanese only");
    }
    // The activity links the existing /en page, not the bare ja path.
    const activity = screen
      .getAllByRole("link")
      .find((element) => element.getAttribute("href")?.startsWith("/en/activities"));
    expect(activity).toBeTruthy();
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
      .find((element) => element.getAttribute("href") === "/en/activities/idobata-time");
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

  it("renders the hero Discord CTA exactly when the invite is configured", () => {
    // Env-independent: assert the rendered output against the same
    // resolved value the page uses (deploy sets the variable, CI does not).
    render(<EnglishTopPage />);

    const cta = screen.queryAllByRole("link", { name: /Join Discord/ });
    if (DISCORD_INVITE) {
      expect(cta.length).toBeGreaterThanOrEqual(1);
      expect(cta[0].getAttribute("href")).toBe(DISCORD_INVITE);
    } else {
      expect(cta).toHaveLength(0);
    }
  });
});
