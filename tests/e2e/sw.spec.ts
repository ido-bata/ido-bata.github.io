import { expect, test } from "@playwright/test";

/**
 * Service worker checks (Issue #61) against the static export.
 *
 * The worker is hand-rolled (`public/sw.js`): cache-first for
 * `/_next/static/*`, network-first for navigations with the `/offline/`
 * fallback. Playwright serves `./out` over http://localhost — a secure
 * context — so `navigator.serviceWorker` is available exactly as on
 * GitHub Pages (which serves over HTTPS).
 */

test("registers the service worker and reaches the active state", async ({ page }) => {
  await page.goto("/");
  await expect
    .poll(async () =>
      page.evaluate(async () => {
        const registration = await navigator.serviceWorker.ready;
        return Boolean(registration.active);
      }),
    )
    .toBe(true);
});

test("serves a cached page while offline (network-first fallback)", async ({ page, context }) => {
  // First visit: the worker installs on load; the second navigation is
  // controlled by it and writes the page HTML into the cache.
  await page.goto("/");
  await expect
    .poll(async () =>
      page.evaluate(async () => Boolean(await navigator.serviceWorker.getRegistration("/"))),
    )
    .toBe(true);
  await page.goto("/about/");

  await context.setOffline(true);
  await page.goto("/about/");
  await expect(page.locator("html")).toHaveAttribute("lang", "ja");
  await expect(page.locator("h1").first()).toBeVisible();
});

test("serves the offline fallback page for uncached routes while offline", async ({
  page,
  context,
}) => {
  await page.goto("/");
  await expect
    .poll(async () =>
      page.evaluate(async () => Boolean(await navigator.serviceWorker.getRegistration("/"))),
    )
    .toBe(true);

  await context.setOffline(true);
  await page.goto("/this-page-does-not-exist/");
  await expect(page.getByRole("heading", { name: "オフラインです" })).toBeVisible();
});
