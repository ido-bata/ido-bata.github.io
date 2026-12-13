/**
 * Tests for the analytics client component (Issue #55, ADR-0006).
 *
 * These pin the two properties the ADR guarantees:
 *
 *   1. Unconfigured builds are fully inert — nothing is rendered, no
 *      request is sent, no script tag is emitted.
 *   2. Configured builds send exactly one Plausible-compatible page-view
 *      payload per route change (and deduplicate same-pathname re-renders).
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { Analytics } from "./Analytics";

// `usePathname` needs the Next.js App Router runtime, which vitest does
// not provide. The mock is backed by a mutable variable so tests can
// simulate client-side route changes via `rerender`.
const routeState = { pathname: "/" };

vi.mock("next/navigation", () => ({
  usePathname: () => routeState.pathname,
}));

const ENDPOINT = "https://plausible.example/api/event";
const SITE_ID = "ido-bata.github.io";

const fetchMock = vi.fn((url: string, init?: RequestInit) =>
  Promise.resolve({ ok: true, status: 202, url, init }),
);

async function flush() {
  // Let the fire-and-forget fetch promise settle.
  await Promise.resolve();
  await Promise.resolve();
}

describe("Analytics", () => {
  beforeEach(() => {
    delete process.env.NEXT_PUBLIC_ANALYTICS_ENDPOINT;
    delete process.env.NEXT_PUBLIC_ANALYTICS_SITE_ID;
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockClear();
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("is fully inert when unconfigured: renders nothing, sends nothing", () => {
    // NODE_ENV=production + no NEXT_PUBLIC_ANALYTICS_* vars = a production
    // build that was never configured. This must stay silent.
    vi.stubEnv("NODE_ENV", "production");

    const { container } = render(<Analytics />);

    expect(container.childElementCount).toBe(0);
    expect(fetchMock).not.toHaveBeenCalled();
    // No script tag / beacon element of any kind was emitted.
    expect(
      document.querySelectorAll("script[src], img[loading=lazy][src*=analytics]"),
    ).toHaveLength(0);
  });

  it("is inert in development even when configured (dev never sends)", () => {
    vi.stubEnv("NEXT_PUBLIC_ANALYTICS_ENDPOINT", ENDPOINT);
    vi.stubEnv("NEXT_PUBLIC_ANALYTICS_SITE_ID", SITE_ID);
    // NODE_ENV stays "test" here, which stands in for `next dev`.

    render(<Analytics />);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("sends a Plausible-compatible page-view payload when configured", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_ANALYTICS_ENDPOINT", ENDPOINT);
    vi.stubEnv("NEXT_PUBLIC_ANALYTICS_SITE_ID", SITE_ID);
    routeState.pathname = "/about";

    render(<Analytics />);
    await flush();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(ENDPOINT);
    expect(init).toBeDefined();
    expect(init!.method).toBe("POST");
    expect(init!.headers).toEqual({ "Content-Type": "text/plain" });
    expect(init!.credentials).toBe("omit");

    const payload = JSON.parse(init!.body as string);
    expect(payload).toEqual({
      name: "pageview",
      domain: SITE_ID,
      url: `${window.location.origin}/about`,
      screen_width: window.innerWidth,
      // The first page view of a session has no in-site referrer.
    });
    expect(payload.referrer).toBeUndefined();
  });

  it("sends a new payload with the previous page as referrer on route change", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_ANALYTICS_ENDPOINT", ENDPOINT);
    vi.stubEnv("NEXT_PUBLIC_ANALYTICS_SITE_ID", SITE_ID);

    routeState.pathname = "/about";
    const { rerender } = render(<Analytics />);
    await flush();
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // Simulate an App Router client-side navigation.
    routeState.pathname = "/blog/hello-post";
    rerender(<Analytics />);
    await flush();

    expect(fetchMock).toHaveBeenCalledTimes(2);
    const secondPayload = JSON.parse(fetchMock.mock.calls[1]![1]!.body as string);
    const firstPayload = JSON.parse(fetchMock.mock.calls[0]![1]!.body as string);
    expect(secondPayload.url).toBe(`${window.location.origin}/blog/hello-post`);
    expect(secondPayload.referrer).toBe(firstPayload.url);
  });

  it("does not resend for the same pathname (strict-mode / re-render dedupe)", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_ANALYTICS_ENDPOINT", ENDPOINT);
    vi.stubEnv("NEXT_PUBLIC_ANALYTICS_SITE_ID", SITE_ID);
    routeState.pathname = "/faq";

    const { rerender } = render(<Analytics />);
    await flush();
    rerender(<Analytics />);
    rerender(<Analytics />);
    await flush();

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("never breaks the page when the endpoint fails", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_ANALYTICS_ENDPOINT", ENDPOINT);
    vi.stubEnv("NEXT_PUBLIC_ANALYTICS_SITE_ID", SITE_ID);
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    fetchMock.mockRejectedValueOnce(new Error("blocked"));

    routeState.pathname = "/faq";
    const { rerender } = render(<Analytics />);
    await flush();

    // A failed request must not prevent later route changes from being
    // reported, and must not throw.
    expect(() => rerender(<Analytics />)).not.toThrow();
    await flush();
    expect(warnSpy).toHaveBeenCalled();
    warnSpy.mockRestore();
  });

  it("is inert with an invalid endpoint URL instead of posting somewhere unexpected", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_ANALYTICS_ENDPOINT", "not-a-valid-url");
    vi.stubEnv("NEXT_PUBLIC_ANALYTICS_SITE_ID", SITE_ID);
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

    render(<Analytics />);
    await flush();

    expect(fetchMock).not.toHaveBeenCalled();
    expect(warnSpy).toHaveBeenCalled();
    warnSpy.mockRestore();
  });
});
