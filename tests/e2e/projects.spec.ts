import { test, expect } from "@playwright/test";
import { PROJECTS, getProjectPath } from "../../src/content/projects";

/**
 * Contract tests for the project area of the static export (#161,
 * spec §A docs/spec/site-expansion-0-6-0.md): every project in the
 * catalog must be reachable from the /projects list and every detail
 * page must render.
 *
 * The route list is imported from the content module itself, so a new
 * project entry automatically extends this spec. Parity between the
 * catalog and the build's generateStaticParams is additionally
 * enforced by the unit tests in src/content/projects.test.ts.
 */
test.describe("Projects (static export)", () => {
  test("/projects lists every project with a working link", async ({ page }) => {
    const response = await page.goto("/projects");
    expect(response?.status() ?? 0).toBeLessThan(400);

    for (const project of PROJECTS) {
      // next.config.ts sets `trailingSlash: true`, so the exported
      // hrefs carry a trailing slash.
      const link = page.locator(`a[href="${getProjectPath(project)}/"]`);
      await expect(link, `${project.slug} must be linked from the list`).toHaveCount(1);
    }
  });

  for (const project of PROJECTS) {
    test(`renders ${getProjectPath(project)}`, async ({ page }) => {
      const response = await page.goto(getProjectPath(project));
      expect(response?.status() ?? 0).toBeLessThan(400);
      await expect(page.getByRole("heading", { level: 1, name: project.name })).toBeVisible();

      // Every detail page carries the redesign-spec sections (#173 §6.2).
      await expect(page.getByRole("heading", { name: "概要" })).toBeVisible();
      await expect(page.getByRole("heading", { name: "使い方・導入" })).toBeVisible();
    });
  }
});
