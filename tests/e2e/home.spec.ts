import { test, expect } from "@playwright/test";

/**
 * Smoke test for the static export of the landing page (v0.7.0 redesign,
 * issue #173: task-first home).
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
 */
test.describe("Home page (static export)", () => {
  test("leads with the tasks: latest info, tools, activity, joining", async ({ page }) => {
    const response = await page.goto("/");
    expect(response, "expected a navigation response").not.toBeNull();
    expect(response?.status() ?? 0).toBeLessThan(400);

    await expect(page.getByRole("heading", { level: 1, name: /いど端/ })).toBeVisible();
    // Second pass: the first viewport is hero + 今のサーバー panel, then
    // the representative tools and the join links.
    await expect(page.getByRole("heading", { level: 2, name: "今のサーバー" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "制作ツール" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "参加" })).toBeVisible();
    await expect(page.getByRole("link", { name: "すべてのプロジェクト" })).toBeVisible();

    // The old Discord preview (2026-03-21 chat post as the centerpiece)
    // is gone from the redesigned home.
    await expect(page.getByLabel("いど端の活動イメージ")).toHaveCount(0);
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
 * Home responsive invariant (issue #173): the redesigned task-first
 * home must never widen the document beyond the viewport at any of the
 * reference widths.
 */
test.describe("Home responsive layout (#173)", () => {
  for (const width of [375, 768, 1024, 1280, 1440]) {
    test(`no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      const overflowPx = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflowPx, `horizontal overflow at ${width}px viewport`).toBeLessThanOrEqual(0);
    });
  }
});
