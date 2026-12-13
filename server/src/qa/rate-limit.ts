/**
 * Server-side rate limiting for the Q&A endpoint (issue #57, ADR-0005).
 *
 * ADR-0005 fixes the limit at 10 req / 10 min / client. The per-client
 * sliding window itself is the SAME implementation the site UI mirrors
 * (`src/lib/qa/rate-limit.ts`, imported, not reimplemented); this module
 * only adds the per-client-key registry.
 *
 * IMPORTANT LIMITATION (Workers): this registry keeps per-key windows in
 * module-scope memory. On Cloudflare Workers each isolate has its own
 * memory, so the limit is per-isolate and best-effort — isolates reset on
 * deploy/eviction and do not share state. It is sufficient to blunt
 * casual abuse, NOT a durable quota. A durable limiter (Durable Objects
 * counter or Workers KV with TTL) is an operator decision and a deploy
 * step; see docs/adr/0005-site-qa-bot.md.
 */

import {
  QA_RATE_LIMIT,
  QA_RATE_WINDOW_MS,
  SlidingWindowRateLimiter,
  type RateLimitAttempt,
} from "../../../src/lib/qa/rate-limit";

export interface ServerRateLimiterOptions {
  readonly limit?: number;
  readonly windowMs?: number;
  /** Injectable monotonic clock in milliseconds (tests). */
  readonly now?: () => number;
  /**
   * Upper bound on tracked client keys. The registry is in-memory and
   * best-effort; when the bound is hit it is reset wholesale rather than
   * growing without limit.
   */
  readonly maxKeys?: number;
}

export class PerKeySlidingWindowRateLimiter {
  private readonly limit: number;
  private readonly windowMs: number;
  private readonly now: () => number;
  private readonly maxKeys: number;
  private readonly windows = new Map<string, SlidingWindowRateLimiter>();

  constructor(options: ServerRateLimiterOptions = {}) {
    this.limit = options.limit ?? QA_RATE_LIMIT;
    this.windowMs = options.windowMs ?? QA_RATE_WINDOW_MS;
    this.now = options.now ?? (() => Date.now());
    this.maxKeys = options.maxKeys ?? 10_000;
  }

  tryAcquire(key: string): RateLimitAttempt {
    let window = this.windows.get(key);
    if (window === undefined) {
      if (this.windows.size >= this.maxKeys) {
        // Best-effort guard against unbounded memory growth; a durable
        // limiter (Durable Objects / KV) removes this caveat entirely.
        this.windows.clear();
      }
      window = new SlidingWindowRateLimiter({
        limit: this.limit,
        windowMs: this.windowMs,
        now: this.now,
      });
      this.windows.set(key, window);
    }
    return window.tryAcquire();
  }
}

/**
 * Client key for rate limiting. On Cloudflare Workers
 * `cf-connecting-ip` is set by the edge; locally the forwarded header or
 * a shared fallback key is used (tests / curl have no IP headers).
 */
export function clientKeyFromHeaders(headers: Headers): string {
  const cf = headers.get("cf-connecting-ip");
  if (cf !== null && cf.trim().length > 0) return cf.trim();
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded !== null) {
    const first = forwarded.split(",")[0]?.trim();
    if (first !== undefined && first.length > 0) return first;
  }
  return "unknown";
}
