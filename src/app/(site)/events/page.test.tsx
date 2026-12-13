import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import EventsPage from "./page";
import type { EventRecord } from "@/content/events";
import { eventsFixture } from "../../../../tests/fixtures/events";

/**
 * The list page reads `EVENTS` through the helpers of `@/content/events`.
 * The mock keeps the real module shape but serves a mutable backing array
 * so both the populated (fixture) and empty paths are testable. The
 * fixture lives in `tests/fixtures/events.ts` and never ships as real
 * site content.
 */
const state = vi.hoisted(() => ({ events: [] as EventRecord[] }));

vi.mock("@/content/events", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/content/events")>();
  return {
    ...actual,
    EVENTS: state.events,
    getEventBySlug: (slug: string) => state.events.find((event) => event.slug === slug),
    getEventsSortedByDateDesc: () => [...state.events].sort((a, b) => b.date.localeCompare(a.date)),
  };
});

describe("Events page (Issue #32)", () => {
  // vitest runs with `globals: false`, so RTL's automatic cleanup is off.
  afterEach(cleanup);

  describe("with fixture records", () => {
    beforeEach(() => {
      state.events.length = 0;
      state.events.push(...eventsFixture);
    });

    it("renders one card per record, newest first", () => {
      render(<EventsPage />);

      const list = screen.getByRole("region", { name: "イベント一覧" });
      const cards = within(list).getAllByRole("article");

      expect(cards).toHaveLength(eventsFixture.length);
      const dates = cards.map((card) => card.querySelector("time")?.getAttribute("dateTime"));
      expect(dates).toEqual([...dates].sort().reverse());
    });

    it("renders slide / recording links as safe external links", () => {
      render(<EventsPage />);

      for (const url of [
        "https://speakerdeck.example.com/ido-bata/fixture-meetup-01",
        "https://www.youtube.example.com/watch?v=fixture-lt-night-02",
      ]) {
        const link = screen
          .getAllByRole("link")
          .find((anchor) => anchor.getAttribute("href") === url);
        expect(link, `${url} must be linked`).toBeTruthy();
        expect(link?.getAttribute("target")).toBe("_blank");
        expect(link?.getAttribute("rel")).toBe("noopener noreferrer");
      }
    });
  });

  describe("with no records (current real state)", () => {
    beforeEach(() => {
      state.events.length = 0;
    });

    it("keeps the honest empty state", () => {
      render(<EventsPage />);

      expect(screen.getByText("まだ掲載できるイベントの記録はありません。")).toBeTruthy();
      expect(screen.queryByRole("list", { name: "イベント一覧" })).toBeNull();
    });
  });
});
