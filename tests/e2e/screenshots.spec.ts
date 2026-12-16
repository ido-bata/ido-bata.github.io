/**
 * Route screenshot capture for the v0.7.0 redesign evidence (issue #173).
 *
 * Usage: bunx playwright test tests/e2e/screenshots.spec.ts
 *   env SCREENSHOT_DIR   output directory (default .screenshots/<phase>)
 *   env SCREENSHOT_ROUTES  newline-separated route list (default: all)
 *
 * Captures, per route and viewport (desktop 1440x900, mobile 412x823):
 *   - <route>.<viewport>.<theme>.full.jpg   (full page)
 *   - <route>.<viewport>.<theme>.first.jpg  (first viewport)
 * Light and dark themes are both captured (dark via emulated
 * prefers-color-scheme; the site also persists an explicit choice in
 * localStorage, which is left untouched).
 */
import { expect, test } from "@playwright/test";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const OUT = process.env.SCREENSHOT_DIR ?? ".screenshots/before";
const ROUTES = (process.env.SCREENSHOT_ROUTES ?? "").split("\n").filter(Boolean);

const VIEWPORTS: Array<[string, { width: number; height: number }]> = [
  ["desktop", { width: 1440, height: 900 }],
  ["mobile", { width: 412, height: 823 }],
];

const THEMES: Array<["light" | "dark", "light" | "dark"]> = [
  ["light", "light"],
  ["dark", "dark"],
];

for (const route of ROUTES) {
  for (const [vpName, viewport] of VIEWPORTS) {
    test.describe(() => {
      test.use({ viewport });
      for (const [themeName, scheme] of THEMES) {
        test(`capture ${route} [${vpName}/${themeName}]`, async ({ page }) => {
          const slug =
            route === "/" ? "home" : route.replaceAll("/", " ").trim().replaceAll(" ", "-");
          const dir = path.join(OUT, vpName, themeName);
          mkdirSync(dir, { recursive: true });

          await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
          const response = await page.goto(route, { waitUntil: "networkidle" });
          await page.waitForTimeout(400);

          // A capture is only evidence of a working page if the route
          // actually rendered: HTTP success + main and footer present
          // (issue #173 third-pass audit finding 2). An intentional 404
          // must never be filed as route evidence — it is a defect.
          const status = response?.status() ?? 0;
          const presence = await page.evaluate(() => ({
            hasMain: Boolean(document.querySelector("main")),
            hasFooter: Boolean(document.querySelector("footer")),
          }));
          expect(
            status,
            `${route} [${vpName}/${themeName}] must respond with HTTP < 400 to be route evidence`,
          ).toBeLessThan(400);
          expect(presence.hasMain, `${route} must render a main landmark`).toBe(true);
          expect(presence.hasFooter, `${route} must render the shared footer`).toBe(true);

          await page.screenshot({
            path: path.join(dir, `${slug}.full.jpg`),
            fullPage: true,
            quality: 80,
            type: "jpeg",
          });
          await page.screenshot({
            path: path.join(dir, `${slug}.first.jpg`),
            quality: 90,
            type: "jpeg",
          });

          // page metrics for the IA comparison (scroll length, footer share)
          const metrics = await page.evaluate(() => {
            const doc = document.documentElement;
            const footer = document.querySelector("footer");
            const main = document.querySelector("main");
            return {
              pageHeight: doc.scrollHeight,
              viewportHeight: window.innerHeight,
              footerHeight: footer ? Math.round(footer.getBoundingClientRect().height) : 0,
              mainHeight: main ? Math.round(main.getBoundingClientRect().height) : 0,
              footerLinks: footer ? footer.querySelectorAll("a").length : 0,
            };
          });
          test.info().annotations.push({
            type: "metrics",
            description: JSON.stringify({ route, vp: vpName, theme: themeName, ...metrics }),
          });

          // Persist metrics durably (one JSON object per capture) so the
          // IA comparison in docs/spec survives beyond test annotations.
          const metricsPath = path.join(OUT, "metrics.json");
          const all: Record<string, unknown> = existsSync(metricsPath)
            ? JSON.parse(readFileSync(metricsPath, "utf8"))
            : {};
          all[`${slug}.${vpName}.${themeName}`] = { route, ...metrics };
          writeFileSync(metricsPath, JSON.stringify(all, null, 2));
        });
      }
    });
  }
}
