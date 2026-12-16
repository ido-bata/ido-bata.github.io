import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import Home from "./page";
import { DISCORD_INVITE } from "@/lib/env";
import { IDOBATA_TIME } from "@/content/activities";
import { PROJECTS } from "@/content/projects";
import { getNewsSortedByDateDesc } from "@/content/news";
import { getPublishedPosts } from "@/content/posts";

describe("Home page", () => {
  afterEach(cleanup);

  it("renders the second-pass structure: hero + 今のサーバー panel → 制作ツール → 参加", () => {
    render(<Home />);

    expect(screen.getByRole("heading", { level: 1, name: "いど端" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "今のサーバー" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "制作ツール" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "参加" })).toBeTruthy();
    // 活動 lives inside the panel as a linked row (no own group label).
    const activity = screen
      .getAllByRole("link")
      .find((element) => element.getAttribute("href") === IDOBATA_TIME.path);
    expect(activity?.textContent).toContain(IDOBATA_TIME.name);
  });

  it("keeps DOM order = the mobile priority: hero → 制作ツール → 参加 → 今のサーバー", () => {
    // Third-pass audit finding 4: no CSS `order` reordering — the tab
    // and reading order on mobile must equal the visual order, and on
    // desktop the panel is placed beside the hero by grid placement.
    render(<Home />);

    const main = screen.getByRole("main");
    const topChild = (element: HTMLElement): HTMLElement => {
      let node = element;
      while (node.parentElement && node.parentElement !== main) {
        node = node.parentElement;
      }
      return node;
    };

    const nodes = [
      screen.getByRole("heading", { level: 1, name: "いど端" }),
      screen.getByRole("heading", { level: 2, name: "制作ツール" }),
      screen.getByRole("heading", { level: 2, name: "参加" }),
      screen.getByRole("heading", { level: 2, name: "今のサーバー" }),
    ].map((heading) => topChild(heading));

    for (let i = 1; i < nodes.length; i += 1) {
      expect(
        nodes[i - 1].compareDocumentPosition(nodes[i]) & Node.DOCUMENT_POSITION_FOLLOWING,
        `top-level block ${i - 1} must precede ${i} in DOM order`,
      ).toBeTruthy();
    }
  });

  it("shows a merged chronological update list in the panel", () => {
    render(<Home />);

    // news + blog merged, newest first, three entries.
    const expected = [
      ...getNewsSortedByDateDesc().map((item) => ({
        date: item.date,
        title: item.title,
        href: "/news",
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
          element.getAttribute("href") === "/news" ||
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

  it("lists the representative tools (short functional label) and links the full list", () => {
    render(<Home />);

    const tools = PROJECTS.filter((project) => project.category === "tool");
    for (const project of tools) {
      const link = screen
        .getAllByRole("link")
        .find((element) => element.getAttribute("href") === `/projects/${project.slug}`);
      expect(link, `${project.slug} must be linked from the list`).toBeTruthy();
      expect(link?.textContent).toContain(project.name);
      expect(link?.textContent).toContain(project.listLabel);
      // The home page shows the short label, never the long summary.
      expect(link?.textContent).not.toContain(project.summary);
    }
    // Server infrastructure is not a tool on the home page.
    for (const project of PROJECTS.filter((p) => p.category === "community")) {
      expect(
        screen
          .getAllByRole("link")
          .some((element) => element.getAttribute("href") === `/projects/${project.slug}`),
      ).toBe(false);
    }
    // …and the way into the full list is one link.
    expect(screen.getByRole("link", { name: "すべてのプロジェクト" })).toBeTruthy();
  });

  it("keeps the recurring activity as one line linked to its page", () => {
    render(<Home />);

    const link = screen
      .getAllByRole("link")
      .find((element) => element.getAttribute("href") === IDOBATA_TIME.path);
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

  it("does not render a Discord preview or the channel category chips", () => {
    render(<Home />);

    // The Discord chat mockup is gone — its sample message must not remain.
    expect(screen.queryByText(/VSCodeのUXデザイン/)).toBeNull();
    // The 12 same-destination category chips are gone.
    expect(screen.queryByText("チャネルカテゴリ")).toBeNull();
  });

  it("renders the hero Discord CTA exactly when the invite is configured", () => {
    // Env-independent: the deploy workflow runs the unit suite with
    // NEXT_PUBLIC_DISCORD_INVITE set, CI without it. The page contract
    // is "CTA present iff DISCORD_INVITE is configured" — assert the
    // rendered output against the same resolved value the page uses.
    render(<Home />);

    const cta = screen.queryAllByRole("link", { name: /Discordに参加/ });
    if (DISCORD_INVITE) {
      expect(cta.length).toBeGreaterThanOrEqual(1);
      expect(cta[0].getAttribute("href")).toBe(DISCORD_INVITE);
    } else {
      expect(cta).toHaveLength(0);
    }
  });
});
