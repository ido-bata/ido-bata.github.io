/**
 * Client-side cache of the `MemberSessionView` (ADR-0004 / issue #33).
 *
 * This is NOT the credential store: the BFF session credential is an
 * HttpOnly cookie on the BFF origin and is invisible to this code (see
 * `types.ts`). What is cached here is only the non-secret session view
 * (opaque subject, display name, expiry) so the member UI can render a
 * greeting without waiting for a BFF round-trip, plus the expiry used by
 * the refresh logic.
 *
 * Rules pinned by tests:
 * - sessionStorage (not localStorage): per-tab, cleared when the tab
 *   closes, and never shared across origins.
 * - Expired entries are treated as "no session" and actively removed.
 * - Malformed / non-conforming payloads are treated as "no session" and
 *   cleared — never partially surfaced, never logged.
 * - No sensitive logging: nothing in this module logs stored values; the
 *   only diagnostic helper (`sessionLogMeta`) reports presence/expiry
 *   with all human-readable fields redacted.
 */

import {
  MEMBER_SESSION_STORAGE_KEY,
  isSessionExpired,
  parseMemberSessionView,
  type MemberSessionView,
} from "./types";

/** Minimal Storage-like surface, injectable so tests can use fixtures. */
export type SessionStorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;

type WindowWithStorage = {
  sessionStorage?: SessionStorageLike | undefined;
};

function defaultStorage(): SessionStorageLike | undefined {
  try {
    if (typeof window === "undefined") return undefined;
    return (window as WindowWithStorage).sessionStorage;
  } catch {
    // Storage access can throw (privacy settings, disabled cookies, etc.);
    // a storage-less context is a supported case: no cached session.
    return undefined;
  }
}

/**
 * Read the cached session view. Returns `undefined` when absent, expired,
 * malformed, or when storage is unavailable. Expired / malformed entries
 * are removed as a side effect so stale state cannot linger.
 */
export function loadStoredSession(storage?: SessionStorageLike): MemberSessionView | undefined {
  const target = storage ?? defaultStorage();
  if (!target) return undefined;
  let raw: string | null;
  try {
    raw = target.getItem(MEMBER_SESSION_STORAGE_KEY);
  } catch {
    return undefined;
  }
  if (typeof raw !== "string" || raw.length === 0) return undefined;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    // Malformed JSON: clear and report "no session". The raw string is
    // deliberately NOT included in any diagnostic output.
    clearStoredSession(target);
    return undefined;
  }
  const session = parseMemberSessionView(parsed);
  if (!session) {
    // Non-conforming shape: clear and report "no session".
    clearStoredSession(target);
    return undefined;
  }
  if (isSessionExpired(session)) {
    clearStoredSession(target);
    return undefined;
  }
  return session;
}

/**
 * Cache a session view. Drops unknown fields via `parseMemberSessionView`,
 * so a token or any extra field passed in by a caller is never persisted.
 * A no-op when storage is unavailable.
 */
export function saveSession(session: MemberSessionView, storage?: SessionStorageLike): void {
  const target = storage ?? defaultStorage();
  if (!target) return;
  const normalized = parseMemberSessionView(session);
  if (!normalized) return;
  try {
    target.setItem(MEMBER_SESSION_STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // Quota / privacy errors: caching is best-effort by contract.
  }
}

/** Remove the cached session view (sign-out or refresh path). */
export function clearStoredSession(storage?: SessionStorageLike): void {
  const target = storage ?? defaultStorage();
  if (!target) return;
  try {
    target.removeItem(MEMBER_SESSION_STORAGE_KEY);
  } catch {
    // Best-effort by contract.
  }
}

/**
 * Log-safe metadata for a session: human-readable fields (subject,
 * displayName) are always redacted; only presence and expiry survive.
 * Use this anywhere the session state has to appear in a diagnostic.
 */
export function sessionLogMeta(
  session: MemberSessionView | undefined,
  now: number = Date.now(),
): { present: boolean; expired: boolean; expiresAt: number | null } {
  if (!session) return { present: false, expired: false, expiresAt: null };
  return { present: true, expired: isSessionExpired(session, now), expiresAt: session.expiresAt };
}
