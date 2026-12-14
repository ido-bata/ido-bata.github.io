import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import TopPageEn from "./page";
import AboutPageEn from "./about/page";
import ProjectsPageEn from "./projects/page";
import FaqPageEn from "./faq/page";
import EventsPageEn from "./events/page";
import BlogPageEn from "./blog/page";
import ContactPageEn from "./contact/page";
import ChannelsPageEn from "./channels/page";
import RulesPageEn from "./community/rules/page";
import WelcomePageEn from "./welcome/page";
import IdobataTimePageEn from "./activities/idobata-time/page";
import MembersPageEn from "./members/page";
import ShowcasePageEn from "./showcase/page";
import BotPageEn from "./bot/page";
import NewsPageEn from "./news/page";
import SearchPageEn from "./search/page";
import ProjectDetailPageEn from "./projects/[slug]/page";
import * as ProjectDetailRouteModule from "./projects/[slug]/page";
import { PROJECTS } from "@/content/projects";

/**
 * Render-level checks for the English tree (Issue #23).
 *
 * Importing + rendering every en page module asserts route existence:
 * a page file that fails to compile or render breaks these tests. Deep
 * content assertions (administrator card, hero copy) live in the
 * ja-page tests where the copy is canonical; here we check the English
 * chrome renders with the right headings and labels.
 */
describe("English tree pages (route existence, Issue #23)", () => {
  // globals: false in vitest.config.ts disables RTL's automatic
  // cleanup, so each test tears down its own render.
  afterEach(cleanup);

  it("renders the en top page", () => {
    render(<TopPageEn />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("ido-bata");
  });

  it("renders the en about page", () => {
    render(<AboutPageEn />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("About ido-bata");
    // The administrator is a shared fact, not translated copy.
    expect(screen.getAllByRole("heading", { level: 2, name: "samuido" })[0]).toBeTruthy();
  });

  it("renders the en projects list with English category labels", () => {
    render(<ProjectsPageEn />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Projects");
    // Every project card renders (category chips appear on cards too).
    expect(screen.getAllByText("Creator tools").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("ty-plus")[0]).toBeTruthy();
  });

  it("renders the en FAQ page", () => {
    render(<FaqPageEn />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      "Frequently asked questions",
    );
    expect(screen.getByText("Who can join?")).toBeTruthy();
  });

  it("renders the en events page with the honest empty state", () => {
    render(<EventsPageEn />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      "Events and study-session log",
    );
    expect(screen.getByText("No event records have been published yet.")).toBeTruthy();
  });

  it("renders the en blog list and states that posts are Japanese", () => {
    render(<BlogPageEn />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Blog");
    expect(screen.getByText(/written in Japanese/i)).toBeTruthy();
  });

  it("renders the en contact page", () => {
    render(<ContactPageEn />);
    expect(screen.getAllByText("Discord server").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("GitHub Issues").length).toBeGreaterThanOrEqual(1);
  });

  it("renders the en channels page with translated categories and verbatim names", () => {
    render(<ChannelsPageEn />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Channels");
    // Categories are translated; channel names stay verbatim.
    expect(screen.getAllByText("Getting started")[0]).toBeTruthy();
    expect(screen.getAllByText("ようこそ")[0]).toBeTruthy();
  });

  it("renders the en rules page", () => {
    render(<RulesPageEn />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Server rules / guidelines");
    expect(screen.getByText("Recommended behaviour")).toBeTruthy();
  });

  it("exports a detail route for every project slug", () => {
    // generateStaticParams mirrors the ja detail route (same slugs).
    const { generateStaticParams, dynamicParams } = ProjectDetailRouteModule;
    expect(generateStaticParams().map(({ slug }) => slug)).toEqual(
      PROJECTS.map(({ slug }) => slug),
    );
    expect(dynamicParams).toBe(false);
    expect(typeof ProjectDetailPageEn).toBe("function");
  });
});

describe("newly covered en pages (Issue #23)", () => {
  afterEach(cleanup);

  it("renders the en welcome page with the start guide", () => {
    render(<WelcomePageEn />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Joining ido-bata");
    expect(screen.getByText("Once you have joined")).toBeTruthy();
    // Categories use the same English labels as the en channels page.
    expect(screen.getAllByText("Topics")[0]).toBeTruthy();
    // Related links point at the en twins.
    const channelLink = screen
      .getAllByRole("link")
      .find((anchor) => anchor.getAttribute("href") === "/en/channels");
    expect(channelLink).toBeTruthy();
  });

  it("renders the en idobata-time page with the shared schedule", () => {
    render(<IdobataTimePageEn />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("いど端 底力 タイム");
    expect(screen.getByText("How the session runs")).toBeTruthy();
    expect(screen.getByText("Work 1")).toBeTruthy();
    // Two break phases share the translated label.
    expect(screen.getAllByText("Break").length).toBe(2);
  });

  it("renders the en members page with the honest opt-in empty state", () => {
    render(<MembersPageEn />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Members");
    expect(screen.getByText(/No members have consented to be listed yet/)).toBeTruthy();
    expect(screen.getByText("If you would like to be listed")).toBeTruthy();
  });

  it("renders the en showcase page with the submission contract", () => {
    render(<ShowcasePageEn />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Showcase");
    expect(screen.getByText(/No works with the author's permission/)).toBeTruthy();
    // One submission block: the Issue-form link (plus Discord when invited).
    expect(
      screen.getAllByRole("link", { name: /Work listing request/ }).length,
    ).toBeGreaterThanOrEqual(1);
  });

  it("renders the en bot page with the translated bot copy", () => {
    render(<BotPageEn />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Bot");
    expect(screen.getByRole("heading", { level: 2, name: "ido-bata-server-bot" })).toBeTruthy();
    expect(screen.getByText("What it can do")).toBeTruthy();
  });

  it("renders the en news page with entries verbatim and a language note", () => {
    render(<NewsPageEn />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("News");
    // Entries are shown as published (Japanese), never paraphrased.
    expect(screen.getByText(/Announcements are currently written in Japanese/)).toBeTruthy();
  });

  it("renders the en search page with English labels around the shared widget", () => {
    render(<SearchPageEn />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Site search");
    const input = screen.getByRole("searchbox");
    expect(input.getAttribute("placeholder")).toBe("Search the site");
    expect(input.getAttribute("aria-label")).toBe("Site search");
  });
});
