/**
 * Tests for the session-view cache (ADR-0004 / issue #33): expiry removal,
 * malformed-payload handling, storage-unavailability, and the "no sensitive
 * logging" rule (nothing human-readable may ever leave the store in a
 * diagnostic).
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { MEMBER_SESSION_STORAGE_KEY } from "./types";
import {
  clearStoredSession,
  loadStoredSession,
  saveSession,
  sessionLogMeta,
  type SessionStorageLike,
} from "./session-store";

/** In-memory Storage fixture (tests only — no real localStorage here). */
function storageFixture(): SessionStorageLike & { dump(): Map<string, string> } {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
    removeItem: (key) => {
      map.delete(key);
    },
    dump: () => map,
  };
}

const FUTURE = Date.now() + 3_600_000;
const PAST = Date.now() - 60_000;

const SESSION = { subject: "member-1", displayName: "Member Fixture", expiresAt: FUTURE };

describe("session store", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("round-trips a saved session view", () => {
    const storage = storageFixture();
    saveSession(SESSION, storage);
    expect(loadStoredSession(storage)).toEqual(SESSION);
  });

  it("treats an expired entry as no session and removes it", () => {
    const storage = storageFixture();
    saveSession({ ...SESSION, expiresAt: PAST }, storage);
    vi.advanceTimersByTime(1_000);
    expect(loadStoredSession(storage)).toBeUndefined();
    expect(storage.dump().has(MEMBER_SESSION_STORAGE_KEY)).toBe(false);
  });

  it("expires entries lazily as time passes", () => {
    const storage = storageFixture();
    saveSession(SESSION, storage);
    expect(loadStoredSession(storage)).toEqual(SESSION);
    vi.setSystemTime(FUTURE + 1);
    expect(loadStoredSession(storage)).toBeUndefined();
  });

  it("clears malformed JSON instead of surfacing or logging it", () => {
    const storage = storageFixture();
    storage.setItem(MEMBER_SESSION_STORAGE_KEY, "{not json");
    expect(loadStoredSession(storage)).toBeUndefined();
    expect(storage.dump().has(MEMBER_SESSION_STORAGE_KEY)).toBe(false);
  });

  it("clears entries that do not match the session contract", () => {
    const storage = storageFixture();
    storage.setItem(MEMBER_SESSION_STORAGE_KEY, JSON.stringify({ token: "x" }));
    expect(loadStoredSession(storage)).toBeUndefined();
    expect(storage.dump().has(MEMBER_SESSION_STORAGE_KEY)).toBe(false);
  });

  it("never persists extra fields such as tokens", () => {
    const storage = storageFixture();
    saveSession({ ...SESSION, accessToken: "secret-access-token" } as never, storage);
    const stored = storage.dump().get(MEMBER_SESSION_STORAGE_KEY) ?? "";
    expect(stored).not.toContain("secret-access-token");
    expect(JSON.parse(stored)).toEqual(SESSION);
  });

  it("reports absence with storage unavailable", () => {
    expect(loadStoredSession(undefined)).toBeUndefined();
    expect(saveSession(SESSION, undefined)).toBeUndefined(); // no-op, no throw
    expect(clearStoredSession(undefined)).toBeUndefined(); // no-op, no throw
  });

  it("swallows storage failures (privacy-quota contexts)", () => {
    const throwing: SessionStorageLike = {
      getItem: () => {
        throw new Error("denied");
      },
      setItem: () => {
        throw new Error("denied");
      },
      removeItem: () => {
        throw new Error("denied");
      },
    };
    expect(loadStoredSession(throwing)).toBeUndefined();
    expect(() => saveSession(SESSION, throwing)).not.toThrow();
    expect(() => clearStoredSession(throwing)).not.toThrow();
  });

  it("removes the entry on explicit sign-out", () => {
    const storage = storageFixture();
    saveSession(SESSION, storage);
    clearStoredSession(storage);
    expect(storage.dump().has(MEMBER_SESSION_STORAGE_KEY)).toBe(false);
  });

  describe("sessionLogMeta (no sensitive logging)", () => {
    it("redacts all human-readable fields", () => {
      const session = { ...SESSION };
      const meta = sessionLogMeta(session);
      expect(meta).toEqual({ present: true, expired: false, expiresAt: FUTURE });
      expect(JSON.stringify(meta)).not.toContain("Member Fixture");
      expect(JSON.stringify(meta)).not.toContain("member-1");
    });

    it("reports no session without one", () => {
      expect(sessionLogMeta(undefined)).toEqual({
        present: false,
        expired: false,
        expiresAt: null,
      });
    });

    it("marks expired sessions as expired", () => {
      expect(sessionLogMeta({ ...SESSION, expiresAt: PAST }, PAST + 1)).toEqual({
        present: true,
        expired: true,
        expiresAt: PAST,
      });
    });
  });
});
