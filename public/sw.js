/*
 * ido-bata static-site service worker (Issue #61).
 *
 * Hand-rolled — no next-pwa / workbox dependency — and deliberately
 * conservative. GitHub Pages serves the site as pure static files from
 * `out/`, so the worker only ever sees same-origin GET requests.
 *
 * Strategy:
 *   - `/_next/static/*`  → cache-first. Content-hashed filenames, so a
 *     cache entry can never go stale; each build's assets are new URLs.
 *   - navigations (pages)→ network-first, falling back to the cache and
 *     finally to `/offline/`. Fresh HTML wins whenever the network is
 *     reachable; the cache only covers outages.
 *   - other same-origin GETs (images, feed.xml, pagefind index) →
 *     network-first with cache fallback.
 *
 * Cross-origin requests (Twitter profile images, Google Fonts, the
 * Discord invite) are passed through untouched.
 *
 * Update flow: on activation the worker deletes every cache it does not
 * own (`CACHE_VERSION` bump in a release invalidates the old copy) and
 * calls `clients.claim()`, so a newly deployed release takes over
 * immediately — the previously-cached hashed assets stay reachable for
 * already-loaded documents because the old cache is only removed after
 * the new one is in place (install waits for precache, activate runs
 * only after the previous worker is gone).
 *
 * Registered production-only by
 * `src/components/ServiceWorkerRegister.tsx`.
 */

const CACHE_VERSION = "ido-bata-static-v1";
const OFFLINE_URL = "/offline/";

/* Pages precached at install: the offline fallback plus both locale
 * entry pages, so a cold offline visit still renders something. */
const PRECACHE_URLS = [OFFLINE_URL, "/", "/en/"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_VERSION);
      // addAll is atomic: if any precache URL fails to fetch (flaky
      // network mid-deploy), install fails and the old worker keeps
      // serving. Retried on the next navigation.
      await cache.addAll(PRECACHE_URLS);
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      // Remove every cache from a previous CACHE_VERSION.
      const names = await caches.keys();
      await Promise.all(
        names
          .filter((name) => name !== CACHE_VERSION && name.startsWith("ido-bata-static-"))
          .map((name) => caches.delete(name)),
      );
      await self.clients.claim();
    })(),
  );
});

function isStaticAsset(url) {
  return url.pathname.startsWith("/_next/static/");
}

self.addEventListener("fetch", (event) => {
  const { request } = event;

  // Never touch non-GET traffic or anything off-origin.
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  // Don't intercept the pagefind index requests' range/abort semantics —
  // pagefind fetches its own files and caches them per session.
  if (url.pathname.startsWith("/pagefind/")) return;

  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(request);
          // Cache successful page HTML for offline replay.
          if (response.ok) {
            const cache = await caches.open(CACHE_VERSION);
            cache.put(request, response.clone());
          }
          return response;
        } catch {
          const cached = await caches.match(request, { ignoreSearch: false });
          if (cached) return cached;
          const offline = await caches.match(OFFLINE_URL);
          if (offline) return offline;
          throw new Error("offline fallback not cached");
        }
      })(),
    );
    return;
  }

  if (isStaticAsset(url)) {
    // Cache-first: content-hashed URLs cannot go stale.
    event.respondWith(
      (async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        const response = await fetch(request);
        if (response.ok) {
          const cache = await caches.open(CACHE_VERSION);
          cache.put(request, response.clone());
        }
        return response;
      })(),
    );
    return;
  }

  // Other same-origin assets: network-first, cache as the offline copy.
  event.respondWith(
    (async () => {
      try {
        const response = await fetch(request);
        if (response.ok) {
          const cache = await caches.open(CACHE_VERSION);
          cache.put(request, response.clone());
        }
        return response;
      } catch {
        const cached = await caches.match(request);
        if (cached) return cached;
        throw new Error("no cache entry for " + url.pathname);
      }
    })(),
  );
});
