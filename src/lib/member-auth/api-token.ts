/**
 * Page-side holder for the BFF's short-lived API token (ADR-0004, amended /
 * issue #33).
 *
 * Transport decision: in production the site origin and the BFF origin are
 * cross-site, so third-party cookies must NOT be load-bearing (Safari ITP
 * blocks them; Chrome is phasing them out). The BFF therefore hands the
 * page a SHORT-LIVED opaque API token (`mapi_…`, minutes, revocable
 * server-side with the session) via the session endpoint; API calls then
 * use `Authorization: Bearer …`.
 *
 * Storage rules:
 * - sessionStorage (per-tab, gone when the tab closes) under its OWN key —
 *   the cached `MemberSessionView` must never carry a token (see
 *   `session-store.ts`).
 * - Malformed values are ignored, never logged. The token is a credential:
 *   no diagnostic output ever includes it.
 */

import type { SessionStorageLike } from "./session-store";

export const MEMBER_API_TOKEN_STORAGE_KEY = "ido-bata.member-api-token.v1";

/** BFF-minted API tokens are `mapi_` + hex (see server/src/lib/random.ts). */
export function isMemberApiTokenShape(raw: unknown): raw is string {
  return typeof raw === "string" && /^mapi_[0-9a-f]{64}$/.test(raw);
}

function defaultStorage(): SessionStorageLike | undefined {
  try {
    if (typeof window === "undefined") return undefined;
    return window.sessionStorage;
  } catch {
    return undefined;
  }
}

/** Read the stored API token; malformed values are dropped. */
export function loadStoredApiToken(storage?: SessionStorageLike): string | undefined {
  const target = storage ?? defaultStorage();
  if (!target) return undefined;
  let raw: string | null;
  try {
    raw = target.getItem(MEMBER_API_TOKEN_STORAGE_KEY);
  } catch {
    return undefined;
  }
  if (!isMemberApiTokenShape(raw)) {
    if (raw !== null) clearStoredApiToken(target);
    return undefined;
  }
  return raw;
}

/** Persist the latest API token (best-effort; no-op without storage). */
export function saveApiToken(token: string, storage?: SessionStorageLike): void {
  const target = storage ?? defaultStorage();
  if (!target || !isMemberApiTokenShape(token)) return;
  try {
    target.setItem(MEMBER_API_TOKEN_STORAGE_KEY, token);
  } catch {
    // Quota / privacy errors: caching is best-effort by contract.
  }
}

/** Drop the stored API token (sign-out, 401, malformed value). */
export function clearStoredApiToken(storage?: SessionStorageLike): void {
  const target = storage ?? defaultStorage();
  if (!target) return;
  try {
    target.removeItem(MEMBER_API_TOKEN_STORAGE_KEY);
  } catch {
    // Best-effort by contract.
  }
}
