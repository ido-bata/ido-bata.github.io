import { describe, expect, it } from "vitest";
import { FEATURED_PROJECTS, PROJECTS, getProject, getProjectPath } from "./projects";

describe("projects", () => {
  it("lists the active organization projects", () => {
    expect(PROJECTS.map((project) => project.slug)).toEqual([
      "layer-note",
      "server-bot",
      "ty-plus",
    ]);
  });

  it("provides a verified releases link for ty-plus", () => {
    expect(getProject("ty-plus")?.links.some((link) => link.kind === "releases")).toBe(true);
  });

  it("provides actionable links for LayerNote", () => {
    const layerNote = getProject("layer-note");
    expect(layerNote?.links.some((link) => link.kind === "repository")).toBe(true);
    // The repository has no releases/tags (verified 2026-12-12), so a
    // "releases" link would point at an empty page.
    expect(layerNote?.links.some((link) => link.kind === "releases")).toBe(false);
    expect(getProject("missing")).toBeUndefined();
  });

  it("derives routes and caps the home-page selection", () => {
    expect(new Set(PROJECTS.map(({ slug }) => slug)).size).toBe(PROJECTS.length);
    expect(PROJECTS.map(getProjectPath)).toEqual([
      "/projects/layer-note",
      "/projects/server-bot",
      "/projects/ty-plus",
    ]);
    expect(FEATURED_PROJECTS.length).toBeLessThanOrEqual(2);
  });
});
