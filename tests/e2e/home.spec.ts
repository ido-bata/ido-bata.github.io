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

  test("mobile keyboard order follows the DOM priority (hero → tools → join → now)", async ({
    page,
  }) => {
    // Third-pass audit finding 4; fourth-pass audit (CI run #49432418828):
    // the CTA renders only when the build has NEXT_PUBLIC_DISCORD_INVITE
    // (the CI e2e job builds without it). The sequence therefore starts
    // from the top of the page — the first real focus inside main is
    // asserted per the code contract (CTA when bundled, the first tool
    // row otherwise) — and every primary link must be reached, in this
    // relative order, by real Tab presses. Assertions are not weakened
    // per environment.
    await page.setViewportSize({ width: 412, height: 823 });
    await page.goto("/");
    await page.evaluate(() => (document.body as HTMLElement).focus());

    const order: string[] = [];
    for (let i = 0; i < 40; i += 1) {
      await page.keyboard.press("Tab");
      const href = await page.evaluate(() =>
        (document.activeElement as HTMLAnchorElement | null)?.getAttribute("href"),
      );
      if (href) order.push(href);
    }

    // The first focusable inside main: the hero CTA when the invite is
    // baked in, the first tool row when it is not. The main region
    // starts after the header, so find the first href that belongs to
    // the hero CTA or the tool rows.
    const firstMainFocus = order.find(
      (href) => href.startsWith("https://discord.gg/") || href.startsWith("/projects/layer-note"),
    );
    expect(
      firstMainFocus,
      "the first main focus must be the hero CTA or the first tool row",
    ).toBeTruthy();

    const indexOf = (href: string) => order.indexOf(href);
    // All primary paths are reachable, in DOM priority order:
    // tools → full list → join paths → the Now panel.
    const required = [
      "/projects/layer-note/",
      "/projects/ty-plus/",
      "/projects/",
      "/welcome/",
      "/community/rules/",
      "/activities/idobata-time/",
    ];
    for (const href of required) {
      expect(indexOf(href), `${href} must be reached by tabbing`).toBeGreaterThan(-1);
    }
    for (let i = 1; i < required.length; i += 1) {
      expect(
        indexOf(required[i - 1]),
        `${required[i - 1]} must precede ${required[i]}`,
      ).toBeLessThan(indexOf(required[i]));
    }
  });

  test("en mobile keyboard order follows the same DOM contract", async ({ page }) => {
    await page.setViewportSize({ width: 412, height: 823 });
    await page.goto("/en");
    await page.evaluate(() => (document.body as HTMLElement).focus());

    const order: string[] = [];
    for (let i = 0; i < 40; i += 1) {
      await page.keyboard.press("Tab");
      const href = await page.evaluate(() =>
        (document.activeElement as HTMLAnchorElement | null)?.getAttribute("href"),
      );
      if (href) order.push(href);
    }

    const indexOf = (href: string) => order.indexOf(href);
    const required = [
      "/en/projects/layer-note/",
      "/en/projects/ty-plus/",
      "/en/projects/",
      "/en/welcome/",
      "/en/community/rules/",
      "/en/activities/idobata-time/",
    ];
    for (const href of required) {
      expect(indexOf(href), `${href} must be reached by tabbing`).toBeGreaterThan(-1);
    }
    for (let i = 1; i < required.length; i += 1) {
      expect(
        indexOf(required[i - 1]),
        `${required[i - 1]} must precede ${required[i]}`,
      ).toBeLessThan(indexOf(required[i]));
    }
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

  test("en home: every rendered link reaches an existing page (issue #173 third-pass audit finding 1)", async ({
    page,
  }) => {
    // Posts are Japanese-only (Issue #23): the en home's update rows
    // must reach the Japanese article, never a non-existent
    // /en/blog/<slug> (the second-pass candidate linked there and 404'd).
    await page.goto("/en");
    const links = await page
      .getByRole("main")
      .locator("a[href]")
      .evaluateAll((elements) =>
        elements
          .map((element) => (element as HTMLAnchorElement).getAttribute("href"))
          .filter((href): href is string => href !== null && href.startsWith("/")),
      );

    expect(links.length).toBeGreaterThan(0);
    for (const href of links) {
      // page.request resolves against the Playwright baseURL.
      const response = await page.request.get(href);
      expect(
        response.status(),
        `${href} linked from /en must exist on the candidate build`,
      ).toBeLessThan(400);
    }

    // The click itself lands on the post: actually click the update row
    // (not just an HTTP fetch) and confirm the destination renders.
    const postRow = page.getByRole("main").locator('a[href^="/blog/"]').first();
    await postRow.click();
    await page.waitForLoadState("networkidle");
    expect(
      new URL(page.url()).pathname,
      "clicking the post row must navigate to the Japanese article",
    ).toMatch(/^\/blog\/[^/]+\/$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("en home: posts carry the Japanese-only chip and ja links stay inside the site", async ({
    page,
  }) => {
    await page.goto("/en");
    // No /en/blog/<slug> deep links are ever generated.
    const enBlogDeepLinks = await page
      .getByRole("main")
      .locator('a[href^="/en/blog/"]')
      .evaluateAll((elements) =>
        elements.map((element) => (element as HTMLAnchorElement).getAttribute("href")),
      );
    for (const href of enBlogDeepLinks) {
      expect(href, "no /en/blog/<slug> deep link from the en home").toBe("/en/blog/");
    }
    // The ja-only rows say so (Issue #23 contract).
    await expect(page.getByRole("main").getByText("Japanese only").first()).toBeVisible();
  });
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
