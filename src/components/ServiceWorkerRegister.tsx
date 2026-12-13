"use client";

import { useEffect } from "react";

/**
 * Production-only service worker registration (Issue #61).
 *
 * Rendered from both root layouts via `HtmlShell`; renders nothing.
 *
 * - Registration happens only in the production bundle: `next build`
   replaces `process.env.NODE_ENV` with `"production"` and the dev
 *   branch is eliminated, so `next dev` never touches a service worker.
 * - `/sw.js` is a hand-rolled conservative worker (see `public/sw.js`):
 *   cache-first for `/_next/static/*`, network-first for pages with the
 *   `/offline/` fallback. No third-party PWA dependency.
 * - Registration failure is swallowed: the worker is a progressive
 *   enhancement and an offline-capable site must not break the online
 *   one. A rejected `register()` (unsupported scope, storage disabled,
 *   GHPages edge cases) is non-fatal by design.
 */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;

    const register = () => {
      navigator.serviceWorker.register("/sw.js").catch((error: unknown) => {
        // Progressive enhancement — never break the page on SW failure.
        console.warn("[sw] registration failed", error);
      });
    };

    // Register after load so the worker's install/fetch never competes
    // with the initial page's own critical requests.
    if (document.readyState === "complete") {
      register();
    } else {
      window.addEventListener("load", register, { once: true });
      return () => window.removeEventListener("load", register);
    }
  }, []);

  return null;
}
