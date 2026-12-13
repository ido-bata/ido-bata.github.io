/**
 * Client-side ask throttle for the Q&A UI (ADR-0005).
 *
 * ADR-0005 fixes the authoritative rate limit at the future edge
 * endpoint (10 req / 10 min / IP, 429 + retry guidance). The static
 * interim mode has no server, so the UI enforces the same limit
 * client-side: a sliding window over asks, not persisted anywhere
 * (no retention — closing the tab resets it, deliberately).
 */

export interface RateLimiterOptions {
  /** Maximum asks allowed inside the sliding window. */
  readonly limit: number;
  /** Sliding window length in milliseconds. */
  readonly windowMs: number;
  /** Injectable monotonic clock in milliseconds (for tests). */
  readonly now?: () => number;
}

export interface RateLimitAttempt {
  readonly allowed: boolean;
  /** Seconds until the oldest ask leaves the window (when blocked). */
  readonly retryAfterSeconds: number;
  /** Asks still available in the current window (when allowed). */
  readonly remaining: number;
}

/** ADR-0005 server contract, mirrored client-side: 10 asks / 10 min. */
export const QA_RATE_LIMIT = 10;
export const QA_RATE_WINDOW_MS = 10 * 60 * 1000;

export class SlidingWindowRateLimiter {
  private readonly limit: number;
  private readonly windowMs: number;
  private readonly now: () => number;
  private readonly timestamps: number[] = [];

  constructor(options: RateLimiterOptions) {
    this.limit = options.limit;
    this.windowMs = options.windowMs;
    this.now = options.now ?? (() => Date.now());
  }

  tryAcquire(): RateLimitAttempt {
    const current = this.now();
    while (this.timestamps.length > 0 && current - this.timestamps[0] >= this.windowMs) {
      this.timestamps.shift();
    }
    if (this.timestamps.length >= this.limit) {
      const oldest = this.timestamps[0];
      const retryAfterMs = Math.max(0, this.windowMs - (current - oldest));
      return {
        allowed: false,
        retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
        remaining: 0,
      };
    }
    this.timestamps.push(current);
    return {
      allowed: true,
      retryAfterSeconds: 0,
      remaining: this.limit - this.timestamps.length,
    };
  }
}
