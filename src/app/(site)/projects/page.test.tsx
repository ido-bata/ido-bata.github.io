import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import ProjectsPage from "./page";
import { PROJECTS, getProjectPath } from "@/content/projects";

describe("Projects page", () => {
  it("renders every project from the content registry", () => {
    render(<ProjectsPage />);

    for (const project of PROJECTS) {
      // Match by href: card copy can mention another project's name,
      // so name-based queries would be ambiguous.
      const link = screen
        .getAllByRole("link")
        .find((anchor) => anchor.getAttribute("href") === getProjectPath(project));
      expect(link, `${project.slug} must be linked from the list`).toBeTruthy();
    }
  });
});
