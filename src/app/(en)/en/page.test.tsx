import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import EnglishTopPage from "./page";
import { IDOBATA_TIME } from "@/content/activities";
import { PROJECTS } from "@/content/projects";
import { PROJECT_STATUS_TAG_LABELS_EN } from "@/content/i18n/projects.en";
import { getNewsSortedByDateDesc } from "@/content/news";
import { getPublishedPosts } from "@/content/posts";
import { CHANNEL_CATEGORY_LABELS_EN } from "@/content/i18n/channels.en";

/**
 * The en top page must mirror the Japanese top page's spec §5 structure
 * section-for-section (same src/components/home/ components), with the
 * copy coming from this page and the existing en content modules.
 */
describe("English top page", () => {
  afterEach(cleanup);

  it("renders the spec §5 structure: hero → latest → projects → activities → join", () => {
    render(<EnglishTopPage />);

    expect(screen.getByRole("heading", { level: 1, name: "ido-bata" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "Latest" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "Projects" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "Activities" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "Join" })).toBeTruthy();
  });

  it("shows the 3 latest news items and the 2 latest posts verbatim, with a language note", () => {
    render(<EnglishTopPage />);

    for (const item of getNewsSortedByDateDesc().slice(0, 3)) {
      expect(screen.getByText(item.title)).toBeTruthy();
    }
    for (const post of getPublishedPosts().slice(0, 2)) {
      expect(screen.getByText(post.title)).toBeTruthy();
    }
    expect(screen.getByText(/written in Japanese/)).toBeTruthy();
  });

  it("links every project to its en detail page", () => {
    render(<EnglishTopPage />);

    for (const project of PROJECTS) {
      const link = screen
        .getAllByRole("link")
        .find((element) => element.getAttribute("href") === `/en/projects/${project.slug}`);
      // The visible name + English one-line summary + status word.
      expect(link?.textContent).toContain(project.name);
      expect(link?.textContent).toContain(PROJECT_STATUS_TAG_LABELS_EN[project.statusTag]);
    }
  });

  it("links the activity line and renders channel category chips", () => {
    render(<EnglishTopPage />);

    // The activity name is also a channel-category chip label, so match
    // on the href rather than the accessible name.
    const activityLink = screen
      .getAllByRole("link")
      .find((element) => element.getAttribute("href") === "/en/activities/idobata-time");
    expect(activityLink).toBeTruthy();
    expect(activityLink?.textContent).toContain(IDOBATA_TIME.name);

    const chipLabels = Object.values(CHANNEL_CATEGORY_LABELS_EN);
    for (const label of chipLabels) {
      expect(screen.getByRole("link", { name: label }).getAttribute("href")).toBe("/en/channels");
    }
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
