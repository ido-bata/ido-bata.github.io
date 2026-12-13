import { expect, test } from "@playwright/test";

/**
 * i18n mechanism checks (Issue #23) against the static export.
 *
 * Japanese is the canonical locale at bare paths; English lives under
 * /en/. These tests assert the delivery contract of the mechanism:
 * html lang correctness, locale entry pages, and the switcher routing.
 */

test("renders the Japanese top page at the bare path with lang=ja", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "ja");
  await expect(page).toHaveTitle(/ido-bata/);
  // Japanese chrome is untouched.
  await expect(page.getByRole("link", { name: "初めての方へ" }).first()).toBeVisible();
});

test("renders the English top page at /en/ with lang=en", async ({ page }) => {
  await page.goto("/en/");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  // English chrome: header nav translated.
  await expect(page.getByRole("link", { name: "Projects" }).first()).toBeVisible();
  // Hero states the community identity in English.
  await expect(page.getByRole("heading", { level: 1, name: "ido-bata" })).toBeVisible();
});

test("language switcher routes between the two locale entry pages", async ({ page }) => {
  await page.goto("/");
  // The top page HAS an en twin (/en/), so the accessible name is the
  // "view this page in English" variant of the switcher contract.
  await page.getByRole("link", { name: "このページを英語で表示する" }).click();
  await expect(page).toHaveURL(/\/en\/$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");

  await page.getByRole("link", { name: "View this page in Japanese" }).click();
  await expect(page).toHaveURL(/:\/\/[^/]+\/$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "ja");
});

test("English top page declares its ja counterpart via hreflang", async ({ page }) => {
  await page.goto("/en/");
  const hreflang = await page
    .locator('link[rel="alternate"][hreflang="ja"]')
    .first()
    .getAttribute("href");
  expect(hreflang).toBe("https://ido-bata.github.io/");
});
