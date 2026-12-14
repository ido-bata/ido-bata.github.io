import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import ProjectPageEn, { generateStaticParams } from "./page";
import {
  PROJECT_CATEGORY_LABELS_EN,
  PROJECT_STATUS_TAG_LABELS_EN,
  getProjectCopyEn,
} from "@/content/i18n/projects.en";
import { PROJECTS } from "@/content/projects";

/**
 * English twin of `src/app/(site)/projects/[slug]/page.test.tsx`.
 * The en detail page renders the same §6.2 template with the
 * translated copy from `PROJECT_COPY_EN`, so these checks mirror the
 * ja contract with the English labels.
 */
describe("Project page (en)", () => {
  // globals: false in vitest.config.ts disables RTL's automatic
  // cleanup — without this, renders accumulate across the it.each
  // cases and duplicate-element queries fail.
  afterEach(cleanup);

  it("generates one static route for every registered project", () => {
    expect(generateStaticParams()).toEqual(PROJECTS.map(({ slug }) => ({ slug })));
  });

  it.each(PROJECTS)("renders $name with the English §6.2 template", async (project) => {
    render(await ProjectPageEn({ params: Promise.resolve({ slug: project.slug }) }));

    expect(screen.getByRole("heading", { level: 1, name: project.name })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "Overview" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "Usage & installation" })).toBeTruthy();
    expect(
      screen.getByRole("heading", { level: 2, name: "Current status & constraints" }),
    ).toBeTruthy();

    // Same merged meta line as the ja page, with the translated
    // category / status labels and audience copy.
    const copy = getProjectCopyEn(project);
    const metaLine = [
      PROJECT_CATEGORY_LABELS_EN[project.category],
      PROJECT_STATUS_TAG_LABELS_EN[project.statusTag],
      `For: ${copy.audience.join(", ")}`,
    ].join(" · ");
    expect(screen.getByText(metaLine)).toBeTruthy();

    for (const link of project.links) {
      const label = copy.linkLabels[link.href] ?? link.label;
      const anchors = screen.getAllByRole("link", { name: label });
      expect(anchors.some((anchor) => anchor.getAttribute("href") === link.href)).toBe(true);
    }
  });
});
