import { test, expect } from "@playwright/test";

/**
 * Smoke test for the static export of the landing page.
 *
 * Locally, just run:
 *   bun run build
 *   bun run test:e2e
 *
 * Playwright's `webServer` config (see playwright.config.ts) serves
 * `./out` on `PLAYWRIGHT_PORT` via `python3 -m http.server` for us,
 * so no manual static-server step is needed.
 *
 * To point at an already-running preview / deployed build instead:
 *   PLAYWRIGHT_BASE_URL=https://ido-bata.github.io bun run test:e2e
 *
 * The home page (`src/app/page.tsx`) is the directory for activities,
 * projects, and server information. These assertions cover those primary
 * routes in the static export.
 */
test.describe("Home page (static export)", () => {
  test("renders the utility-first navigator landing", async ({ page }) => {
    const response = await page.goto("/");
    expect(response, "expected a navigation response").not.toBeNull();
    expect(response?.status() ?? 0).toBeLessThan(400);

    await expect(page.getByRole("heading", { level: 1, name: /いど端/ })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "使えるもの" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "チャネルから探す" })).toBeVisible();
    await expect(page.getByRole("link", { name: "About", exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "FAQ", exact: true })).toBeVisible();
  });

  for (const entry of [
    { href: "/activities/idobata-time", heading: "いど端 底力 タイム" },
    { href: "/projects/layer-note", heading: "LayerNote" },
    { href: "/projects/server-bot", heading: "ido-bata-server-bot" },
  ]) {
    test(`renders ${entry.href}`, async ({ page }) => {
      const response = await page.goto(entry.href);
      expect(response?.status() ?? 0).toBeLessThan(400);
      await expect(page.getByRole("heading", { level: 1, name: entry.heading })).toBeVisible();
    });
  }
});

/**
 * CommunityVisual responsive layout (#105).
 *
 * The Discord-window mockup folds into a horizontal channel strip on
 * base and keeps the 3/9 two-rail split from `md`. Pixel snapshots are
 * not used (font rendering differs across runner environments); the
 * functional invariant is that the mockup never widens the document
 * beyond the viewport at any of the reference widths.
 */
test.describe("CommunityVisual responsive layout (#105)", () => {
  for (const width of [375, 768, 1024, 1280, 1440]) {
    test(`no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      const visual = page.getByLabel("いど端の活動イメージ");
      await expect(visual).toBeVisible();

      // The active channel and its category context stay readable in
      // the folded strip and the two-rail layout alike.
      await expect(visual.getByText("ひとりごと").first()).toBeVisible();

      const overflowPx = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflowPx, `horizontal overflow at ${width}px viewport`).toBeLessThanOrEqual(0);
    });
  }
});
