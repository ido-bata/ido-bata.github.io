import { test, expect } from "@playwright/test";

/**
 * E2E for the /search page (Pagefind retrieval, Issue #44 / #57 interim).
 *
 * Verifies the retrieval contract recorded in ADR-0005 (interim decision):
 * the build-time Pagefind index covers public docs / blog content and the
 * search UI returns hits for real content queries, entirely client-side.
 *
 * Locally, run against the current static export:
 *   bun run search:index   # (postbuild normally does this)
 *   bunx playwright test tests/e2e/search.spec.ts
 *
 * The webServer config (playwright.config.ts) serves ./out via
 * `python3 -m http.server`, so no manual static-server step is needed.
 */
test.describe("Search page (Pagefind retrieval)", () => {
  test("searches public project content and navigates to the hit", async ({ page }) => {
    await page.goto("/search/");

    // The index loads asynchronously; the input is disabled until ready.
    const input = page.getByRole("searchbox", { name: "サイト内検索" });
    await expect(input).toBeEnabled({ timeout: 15_000 });

    // Query for content that only exists on a public project page.
    await input.fill("LayerNote");

    const results = page.getByRole("status").last();
    await expect(results).toContainText("件の結果", { timeout: 10_000 });

    const hit = page.getByRole("link", { name: /LayerNote/ }).first();
    await expect(hit).toBeVisible();
    await expect(hit).toHaveAttribute("href", /\/projects\/layer-note\//);
  });

  test("indexes blog post content", async ({ page }) => {
    await page.goto("/search/");

    const input = page.getByRole("searchbox", { name: "サイト内検索" });
    await expect(input).toBeEnabled({ timeout: 15_000 });

    // Query for a term that only appears in a blog post body.
    await input.fill("リリース");

    await expect(page.getByRole("status").last()).toContainText("件の結果", { timeout: 10_000 });
    const hit = page
      .getByRole("link")
      .filter({ hasText: /v0\.5\.0|リリース/ })
      .first();
    await expect(hit).toBeVisible();
    await expect(hit).toHaveAttribute("href", /\/blog\//);
  });

  test("renders only on-site links for any query (no external / script results)", async ({
    page,
  }) => {
    await page.goto("/search/");

    const input = page.getByRole("searchbox", { name: "サイト内検索" });
    await expect(input).toBeEnabled({ timeout: 15_000 });

    // Pagefind does word-splitting / stemming, so even a gibberish query
    // can match real words ("term" etc.). The contract under test is that
    // whatever is returned stays within the public site: a result count
    // is shown and every rendered link is an internal href.
    await input.fill("xyzzy-nonexistent-term-12345");

    await expect(page.getByRole("status").last()).toContainText("件の結果", { timeout: 10_000 });
    // Scope to the search results region — footer link lists are also
    // <ul><a> structures and must not leak into this assertion.
    const links = page.getByRole("region", { name: "検索フォーム" }).locator("ul a[href]");
    const count = await links.count();
    for (let i = 0; i < count; i++) {
      await expect(links.nth(i)).toHaveAttribute("href", /^\//);
    }
  });
});
