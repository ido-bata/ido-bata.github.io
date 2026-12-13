import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import EventPage, { generateStaticParams, generateMetadata } from "./page";
import type { EventRecord } from "@/content/events";
import { eventsFixture } from "../../../../../tests/fixtures/events";

/**
 * The detail page resolves records through `getEventBySlug` / `EVENTS` of
 * `@/content/events`. The mock keeps the real module shape but serves a
 * mutable backing array so both the populated (fixture) and empty paths
 * are testable. The fixture lives in `tests/fixtures/events.ts` and never
 * ships as real site content.
 */
const state = vi.hoisted(() => ({ events: [] as EventRecord[] }));

vi.mock("@/content/events", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/content/events")>();
  return {
    ...actual,
    EVENTS: state.events,
    getEventBySlug: (slug: string) => state.events.find((event) => event.slug === slug),
    getEventsSortedByDateDesc: () =>
      [...state.events].sort((a, b) => b.date.localeCompare(a.date)),
  };
});

describe("Event detail page (Issue #32)", () => {
  // vitest runs with `globals: false`, so RTL's automatic cleanup is off.
  afterEach(cleanup);

  describe("with fixture records", () => {
    beforeEach(() => {
      state.events.length = 0;
      state.events.push(...eventsFixture);
    });

    it("generates one static route per fixture record (export-compatible)", () => {
      expect(generateStaticParams()).toEqual(eventsFixture.map(({ slug }) => ({ slug })));
    });

    it.each(eventsFixture)("renders $slug from the fixture set", async (event) => {
      render(await EventPage({ params: Promise.resolve({ slug: event.slug }) }));

      expect(screen.getByRole("heading", { level: 1, name: event.title })).toBeTruthy();
      expect(screen.getByText(event.summary)).toBeTruthy();
      expect(screen.getByText("イベント")).toBeTruthy(); // breadcrumb step
    });

    it("renders material links with safe external link attributes", async () => {
      const [withBoth] = eventsFixture;
      render(await EventPage({ params: Promise.resolve({ slug: withBoth.slug }) }));

      for (const url of [withBoth.slideUrl, withBoth.recordingUrl] as string[]) {
        const link = screen
          .getAllByRole("link")
          .find((anchor) => anchor.getAttribute("href") === url);
        expect(link, `${url} must be linked`).toBeTruthy();
        expect(link?.getAttribute("target")).toBe("_blank");
        expect(link?.getAttribute("rel")).toBe("noopener noreferrer");
      }
    });

    it("renders the no-materials note when the record carries neither URL", async () => {
      const withoutMaterials = eventsFixture.find(
        (event) => !event.slideUrl && !event.recordingUrl,
      );
      expect(withoutMaterials).toBeTruthy();

      render(await EventPage({ params: Promise.resolve({ slug: withoutMaterials!.slug }) }));
      expect(
        screen.getByText("このイベントの資料・録画はまだ公開されていません。"),
      ).toBeTruthy();
    });

    it("derives metadata title / description from the record", async () => {
      const [first] = eventsFixture;
      const metadata = await generateMetadata({
        params: Promise.resolve({ slug: first.slug }),
      });

      expect(metadata.title).toBe(first.title);
      expect(metadata.description).toBe(first.summary);
    });
  });

  describe("with no records (current real state)", () => {
    beforeEach(() => {
      state.events.length = 0;
    });

    it("generates zero static routes, so the export builds with an empty registry", () => {
      expect(generateStaticParams()).toEqual([]);
    });

    it("404s for any slug via notFound()", async () => {
      await expect(EventPage({ params: Promise.resolve({ slug: "anything" }) })).rejects.toThrow();
    });
  });
});
