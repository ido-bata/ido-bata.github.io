import { describe, expect, it } from "vitest";
import { QA_RATE_LIMIT, QA_RATE_WINDOW_MS, SlidingWindowRateLimiter } from "./rate-limit";

describe("SlidingWindowRateLimiter", () => {
  function makeLimiter(now: { value: number }) {
    return new SlidingWindowRateLimiter({
      limit: 3,
      windowMs: 600,
      now: () => now.value,
    });
  }

  it("allows up to the limit and then blocks", () => {
    const clock = { value: 0 };
    const limiter = makeLimiter(clock);
    expect(limiter.tryAcquire().allowed).toBe(true);
    expect(limiter.tryAcquire().allowed).toBe(true);
    expect(limiter.tryAcquire().allowed).toBe(true);
    const blocked = limiter.tryAcquire();
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("reports remaining capacity", () => {
    const clock = { value: 0 };
    const limiter = makeLimiter(clock);
    expect(limiter.tryAcquire().remaining).toBe(2);
    expect(limiter.tryAcquire().remaining).toBe(1);
    expect(limiter.tryAcquire().remaining).toBe(0);
  });

  it("re-opens the window as old asks slide out", () => {
    const clock = { value: 0 };
    const limiter = makeLimiter(clock);
    limiter.tryAcquire();
    limiter.tryAcquire();
    limiter.tryAcquire();
    expect(limiter.tryAcquire().allowed).toBe(false);

    clock.value = 599; // first ask still inside the window
    expect(limiter.tryAcquire().allowed).toBe(false);

    clock.value = 600; // first ask has slid out exactly now
    const attempt = limiter.tryAcquire();
    expect(attempt.allowed).toBe(true);
    expect(attempt.remaining).toBe(2);
  });

  it("rounds retry-after up to whole seconds", () => {
    const clock = { value: 0 };
    const limiter = makeLimiter(clock);
    limiter.tryAcquire();
    limiter.tryAcquire();
    limiter.tryAcquire();
    clock.value = 123; // 477 ms remaining
    expect(limiter.tryAcquire().retryAfterSeconds).toBe(1);
  });

  it("matches the ADR-0005 limit: 10 asks per 10 minutes", () => {
    expect(QA_RATE_LIMIT).toBe(10);
    expect(QA_RATE_WINDOW_MS).toBe(10 * 60 * 1000);
  });
});
