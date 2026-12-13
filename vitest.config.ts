import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    environment: "happy-dom",
    globals: false,
    setupFiles: ["./tests/unit/web-storage-globals.ts"],
    include: ["src/**/*.{test,spec}.{ts,tsx}", "server/**/*.test.ts"],
    exclude: ["node_modules/**", ".next/**", "out/**", "tests/e2e/**"],
    // server/ tests are pure Node (Hono app.request(), no DOM).
    environmentMatchGlobs: [["server/**", "node"]],
    css: false,
  },
});
