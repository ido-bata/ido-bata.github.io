import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import Home from "./page";
import { IDOBATA_TIME } from "@/content/activities";
import { PROJECTS } from "@/content/projects";
import { getNewsSortedByDateDesc } from "@/content/news";
import { getPublishedPosts } from "@/content/posts";

describe("Home page", () => {
  afterEach(cleanup);

  it("renders the spec §5 structure: hero → 最新情報 → 制作ツール → 活動 → 参加", () => {
    render(<Home />);

    expect(screen.getByRole("heading", { level: 1, name: "いど端" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "最新情報" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "制作ツール" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "活動" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "参加" })).toBeTruthy();
  });

  it("shows the 3 latest news items and the 2 latest blog posts as list rows", () => {
    render(<Home />);

    const news = getNewsSortedByDateDesc().slice(0, 3);
    // Spec asks for the 3 latest; the data currently holds 2 entries.
    expect(news.length).toBeLessThanOrEqual(3);
    expect(news.length).toBeGreaterThan(0);
    for (const item of news) {
      expect(screen.getByText(item.title)).toBeTruthy();
    }

    const posts = getPublishedPosts().slice(0, 2);
    for (const post of posts) {
      expect(screen.getByText(post.title)).toBeTruthy();
    }
  });

  it("links every project to its detail page", () => {
    render(<Home />);

    for (const project of PROJECTS) {
      const link = screen
        .getAllByRole("link")
        .find((element) => element.getAttribute("href") === `/projects/${project.slug}`);
      // The visible name + one-line summary + status word.
      expect(link?.textContent).toContain(project.name);
      expect(link?.textContent).toContain(project.summary);
    }
  });

  it("keeps the recurring activity as one line linked to its page", () => {
    render(<Home />);

    // The activity name is also a channel-category chip label, so match
    // on the href rather than the accessible name.
    const link = screen
      .getAllByRole("link")
      .find((element) => element.getAttribute("href") === "/activities/idobata-time");
    expect(link).toBeTruthy();
    expect(link?.textContent).toContain(IDOBATA_TIME.name);
    expect(link?.textContent).toContain(IDOBATA_TIME.time);
  });

  it("renders the newcomer guide and rules links in the 参加 section", () => {
    render(<Home />);

    expect(screen.getByRole("link", { name: "初めての方へ" }).getAttribute("href")).toBe(
      "/welcome",
    );
    expect(screen.getByRole("link", { name: "ルール・ガイドライン" }).getAttribute("href")).toBe(
      "/community/rules",
    );
  });

  it("does not render the removed sections (運営とサイト / 参考ページ) or a Discord preview", () => {
    render(<Home />);

    expect(screen.queryByRole("heading", { name: "運営とサイト" })).toBeNull();
    expect(screen.queryByRole("heading", { name: "参考ページ" })).toBeNull();
    // The Discord chat mockup is gone — its sample message must not remain.
    expect(screen.queryByText(/VSCodeのUXデザイン/)).toBeNull();
    // The administrator profile block only lived in the 運営とサイト section.
    expect(screen.queryByText("サーバー管理者 / ido-bata organizer")).toBeNull();
  });

  it("hides the Discord CTA when NEXT_PUBLIC_DISCORD_INVITE is unset", () => {
    render(<Home />);

    const cta = screen.queryAllByRole("link", { name: /Discord サーバに参加/ });
    expect(cta).toHaveLength(0);
  });
});
