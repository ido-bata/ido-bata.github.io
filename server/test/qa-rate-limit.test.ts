/**
 * Unit tests for the server-side rate limiter registry (issue #57,
 * ADR-0005: 10 req / 10 min / client). The sliding window itself is the
 * site's own `SlidingWindowRateLimiter`; this suite covers the per-key
 * registry and the injected clock.
 */

import { describe, expect, it } from "vitest";

import { PerKeySlidingWindowRateLimiter, clientKeyFromHeaders } from "../src/qa/rate-limit";

describe("PerKeySlidingWindowRateLimiter", () => {
  it("allows 10 requests per window and then blocks", () => {
    const now = 0;
    const limiter = new PerKeySlidingWindowRateLimiter({ now: () => now });
    for (let i = 0; i < 10; i += 1) {
      expect(limiter.tryAcquire("client-a").allowed).toBe(true);
    }
    const blocked = limiter.tryAcquire("client-a");
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBe(600);
  });

  it("slides the window with the injected clock", () => {
    let now = 0;
    const limiter = new PerKeySlidingWindowRateLimiter({ now: () => now });
    for (let i = 0; i < 10; i += 1) limiter.tryAcquire("client-a");
    expect(limiter.tryAcquire("client-a").allowed).toBe(false);

    now = 599_999;
    expect(limiter.tryAcquire("client-a").allowed).toBe(false);
    now = 600_000;
    expect(limiter.tryAcquire("client-a").allowed).toBe(true);
  });

  it("keeps windows per client key", () => {
    const limiter = new PerKeySlidingWindowRateLimiter({ now: () => 0 });
    for (let i = 0; i < 10; i += 1) limiter.tryAcquire("a");
    expect(limiter.tryAcquire("a").allowed).toBe(false);
    expect(limiter.tryAcquire("b").allowed).toBe(true);
  });

  it("resets wholesale when the key cap is hit (best-effort memory guard)", () => {
    const limiter = new PerKeySlidingWindowRateLimiter({ now: () => 0, maxKeys: 2 });
    for (let i = 0; i < 10; i += 1) limiter.tryAcquire("a");
    limiter.tryAcquire("b");
    // Third key evicts the whole in-memory registry (documented
    // best-effort behavior of the in-process limiter).
    expect(limiter.tryAcquire("c").allowed).toBe(true);
    expect(limiter.tryAcquire("a").allowed).toBe(true);
  });
});

describe("clientKeyFromHeaders", () => {
  it("prefers cf-connecting-ip (Workers edge)", () => {
    const headers = new Headers({
      "cf-connecting-ip": "203.0.113.7",
      "x-forwarded-for": "10.0.0.1, 10.0.0.2",
    });
    expect(clientKeyFromHeaders(headers)).toBe("203.0.113.7");
  });

  it("falls back to the first forwarded hop", () => {
    expect(clientKeyFromHeaders(new Headers({ "x-forwarded-for": "10.0.0.1, 10.0.0.2" }))).toBe(
      "10.0.0.1",
    );
  });

  it("falls back to a shared key when no IP headers exist", () => {
    expect(clientKeyFromHeaders(new Headers())).toBe("unknown");
  });
});
