"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * Cookieless page-view analytics — inert unless configured (Issue #55).
 *
 * Contract (ADR-0006, refined):
 *
 *   - `NEXT_PUBLIC_ANALYTICS_ENDPOINT` — full URL of a Plausible-compatible
 *     events endpoint (e.g. `https://plausible.io/api/event` for Plausible
 *     Cloud, `https://<your-host>/api/event` for self-hosted Plausible CE).
 *   - `NEXT_PUBLIC_ANALYTICS_SITE_ID` — the site identifier registered in
 *     the analytics product (e.g. `ido-bata.github.io`).
 *
 * Both variables are read at build time (Next.js inlines `NEXT_PUBLIC_*`
 * into the client bundle). If either is unset or invalid the component
 * renders nothing, runs no effects, sends no requests, and emits no
 * script tag — activation is purely an operator decision made before the
 * build, following the privacy.md §5 procedure (advance disclosure →
 * approval → activation).
 *
 * Why direct Events API calls instead of a vendor `<script>` tag:
 *
 *   - No third-party JavaScript executes on visitor browsers: the only
 *     network traffic is the page-view POST itself. This is a strictly
 *     smaller privacy surface than the official script (no vendor-side
 *     code that could set storage or fingerprint).
 *   - Behaviour is fully under our control and unit-testable: the "emits
 *     nothing when unconfigured / sends a payload on route change"
 *     properties are proven in Analytics.test.tsx, instead of trusting a
 *     vendor bundle.
 *   - The payload schema is the documented, stable Plausible Events API
 *     (`POST /api/event`, body `{name, domain, url, referrer,
 *     screen_width}`), so any Plausible-compatible product (Cloud or
 *     self-hosted CE) works by changing the endpoint URL.
 *
 * Privacy properties (docs/privacy.md):
 *
 *   - No cookies, no Web Storage, no personal data: the payload contains
 *     only the page URL path, the site id, the referrer, and the viewport
 *     width — the exact set Plausible collects cookieless.
 *   - The previous page URL (referrer) is kept in a local variable only;
 *     nothing is persisted across full page loads.
 *   - Failures are swallowed (console.warn): analytics must never break
 *     the page, mirroring the ServiceWorkerRegister convention.
 *   - Dev servers (`next dev`) never send anything; only the production
 *     build carries the tracking code, so local development cannot
 *     pollute production statistics.
 */

/** Payload schema of the Plausible-compatible Events API. */
type PageviewPayload = {
  name: "pageview";
  domain: string;
  url: string;
  referrer?: string;
  screen_width: number;
};

type AnalyticsConfig = {
  endpoint: string;
  siteId: string;
};

/**
 * Read the build-time configuration. Both variables must be present and
 * the endpoint must be a well-formed http(s) URL; anything else degrades
 * to "unconfigured" (fully inert) with a console warning.
 *
 * `process.env.NEXT_PUBLIC_*` is read with literal dot access so Next.js
 * statically replaces it in the client bundle (dynamic access such as
 * `process.env[name]` would NOT be inlined and would leak `undefined`).
 */
function readConfig(): AnalyticsConfig | null {
  const endpoint = process.env.NEXT_PUBLIC_ANALYTICS_ENDPOINT;
  const siteId = process.env.NEXT_PUBLIC_ANALYTICS_SITE_ID;

  if (!endpoint || !siteId) return null;

  // Minimal shape validation: refuse non-http(s) or unparseable endpoints
  // so a misconfiguration degrades to inert rather than POSTing somewhere
  // unexpected.
  let parsed: URL;
  try {
    parsed = new URL(endpoint);
  } catch {
    console.warn(
      "[analytics] NEXT_PUBLIC_ANALYTICS_ENDPOINT is not a valid URL — analytics disabled.",
    );
    return null;
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    console.warn(
      "[analytics] NEXT_PUBLIC_ANALYTICS_ENDPOINT must be an http(s) URL — analytics disabled.",
    );
    return null;
  }

  return { endpoint, siteId };
}

export function Analytics() {
  const config = readConfig();
  const pathname = usePathname();
  // Last page view reported in this SPA session. Kept in a local ref:
  // it powers the dedupe check and in-session referrer attribution, and
  // is never persisted (no cookie / storage).
  const lastSentRef = useRef<{ pathname: string; url: string } | null>(null);

  useEffect(() => {
    // Dev guard: `next build` replaces NODE_ENV with "production" and this
    // branch is eliminated from the shipped bundle (same pattern as
    // ServiceWorkerRegister) — `next dev` never sends anything.
    if (process.env.NODE_ENV !== "production") return;
    if (!config || !pathname) return;

    // Dedupe: React strict mode double-invokes effects in dev, and the
    // App Router can re-render with the same pathname (e.g. search-param
    // or hash-only navigations). A page URL is reported at most once per
    // session.
    const current = lastSentRef.current;
    if (current && current.pathname === pathname) return;

    const url = `${window.location.origin}${pathname}`;
    const payload: PageviewPayload = {
      name: "pageview",
      domain: config.siteId,
      url,
      screen_width: window.innerWidth,
    };
    // Referrer attribution within the SPA session: the first page view of
    // a session has no in-site referrer; later route changes point at the
    // previous in-site page. In-memory only (see privacy notes).
    if (current) payload.referrer = current.url;
    lastSentRef.current = { pathname, url };

    // Content-Type "text/plain" keeps this a CORS-simple request (no
    // preflight), matching the official Plausible script's behaviour.
    window
      .fetch(config.endpoint, {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: JSON.stringify(payload),
        credentials: "omit",
        mode: "cors",
        cache: "no-store",
      })
      .catch((error: unknown) => {
        // Progressive enhancement — never break the page on analytics
        // failure (blocked endpoint, offline, ad blocker, ...).
        console.warn("[analytics] pageview request failed", error);
      });
    // `config` is build-time constant data; only pathname drives re-sends.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return null;
}
