import { describe, expect, it } from "vitest";
import { EVENTS, getEventBySlug, getEventsSortedByDateDesc } from "./events";

describe("events", () => {
  it("ships empty — no real event has been recorded, so none may be fabricated", () => {
    // Issue #32: real-event evidence was checked (org repos, issue #32,
    // site specs — verified 2026-12-13) and none exists. The list must stay
    // empty until a real record is appended; this test fails if someone
    // seeds a fabricated event.
    expect(EVENTS).toEqual([]);
    expect(getEventsSortedByDateDesc()).toEqual([]);
    expect(getEventBySlug("anything")).toBeUndefined();
  });

  it("does not expose the internal array through its accessors", () => {
    // The sort helper returns a copy, so future callers can't mutate
    // the canonical data by accident.
    expect(getEventsSortedByDateDesc()).not.toBe(EVENTS);
  });
});
