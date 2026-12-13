import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { EventCard } from "./EventCard";
import { EventMaterialLinks } from "./EventMaterialLinks";
import { eventsFixture } from "../../tests/fixtures/events";

// vitest runs with `globals: false`, so RTL's automatic cleanup is off.
afterEach(cleanup);

describe("EventCard (fixture data, Issue #32)", () => {
  it("renders every fixture event's title, date and summary", () => {
    for (const event of eventsFixture) {
      render(<EventCard event={event} />);

      expect(screen.getByRole("heading", { name: event.title })).toBeTruthy();
      expect(screen.getByText(event.summary)).toBeTruthy();
      // The card links to the (statically exported) detail route.
      // Same no-trailing-slash convention as `getProjectPath`.
      const link = screen
        .getAllByRole("link")
        .find((anchor) => anchor.getAttribute("href") === `/events/${event.slug}`);
      expect(link, `${event.slug} must link to its detail page`).toBeTruthy();
    }
  });

  it("renders slide and recording links with safe external link attributes", () => {
    const [withBoth] = eventsFixture;
    render(<EventCard event={withBoth} />);

    for (const url of [withBoth.slideUrl, withBoth.recordingUrl] as string[]) {
      const link = screen
        .getAllByRole("link")
        .find((anchor) => anchor.getAttribute("href") === url);
      expect(link, `${url} must be linked`).toBeTruthy();
      expect(link?.getAttribute("target")).toBe("_blank");
      expect(link?.getAttribute("rel")).toBe("noopener noreferrer");
    }
  });

  it("omits material links when the record carries none", () => {
    const withoutMaterials = eventsFixture.find((event) => !event.slideUrl && !event.recordingUrl);
    expect(withoutMaterials, "fixture set must include a no-materials case").toBeTruthy();

    render(<EventMaterialLinks event={withoutMaterials!} />);
    expect(screen.queryByRole("list")).toBeNull();
  });
});
