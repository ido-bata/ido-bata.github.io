/**
 * Tests for the page-side API token holder (ADR-0004 amended / issue #33).
 * The token is a short-lived opaque BFF credential; these tests pin the
 * storage rules: own sessionStorage key, shape-validated, never logged.
 */

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import {
  MEMBER_API_TOKEN_STORAGE_KEY,
  clearStoredApiToken,
  isMemberApiTokenShape,
  loadStoredApiToken,
  saveApiToken,
} from "./api-token";
import { MEMBER_SESSION_STORAGE_KEY } from "./types";

const TOKEN = `mapi_${"ab".repeat(32)}`;

beforeEach(() => {
  window.sessionStorage.clear();
});

afterEach(() => {
  window.sessionStorage.clear();
});

describe("isMemberApiTokenShape", () => {
  it("accepts mapi_-prefixed 128-bit hex values only", () => {
    expect(isMemberApiTokenShape(TOKEN)).toBe(true);
    expect(isMemberApiTokenShape(`mboot_${"ab".repeat(32)}`)).toBe(false);
    expect(isMemberApiTokenShape("mapi_short")).toBe(false);
    expect(isMemberApiTokenShape(undefined)).toBe(false);
    expect(isMemberApiTokenShape(123)).toBe(false);
  });
});

describe("save/load/clear round-trip", () => {
  it("persists and reloads a valid token under its own key", () => {
    saveApiToken(TOKEN);
    expect(loadStoredApiToken()).toBe(TOKEN);
    expect(window.sessionStorage.getItem(MEMBER_API_TOKEN_STORAGE_KEY)).toBe(TOKEN);
    // The session VIEW storage stays token-free (separate credential channel).
    expect(window.sessionStorage.getItem(MEMBER_SESSION_STORAGE_KEY)).toBeNull();
  });

  it("drops malformed stored values instead of surfacing them", () => {
    window.sessionStorage.setItem(MEMBER_API_TOKEN_STORAGE_KEY, "not-a-token");
    expect(loadStoredApiToken()).toBeUndefined();
    expect(window.sessionStorage.getItem(MEMBER_API_TOKEN_STORAGE_KEY)).toBeNull();
  });

  it("refuses to save a value that does not match the token shape", () => {
    saveApiToken("mboot_peeked-login-code");
    expect(window.sessionStorage.getItem(MEMBER_API_TOKEN_STORAGE_KEY)).toBeNull();
  });

  it("clears on sign-out", () => {
    saveApiToken(TOKEN);
    clearStoredApiToken();
    expect(loadStoredApiToken()).toBeUndefined();
  });

  it("is a no-op with a failing storage (privacy/quota contexts)", () => {
    const failing: Storage = {
      ...window.sessionStorage,
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
      removeItem: () => {
        throw new Error("blocked");
      },
    };
    expect(() => saveApiToken(TOKEN, failing)).not.toThrow();
    expect(() => loadStoredApiToken(failing)).not.toThrow();
    expect(() => clearStoredApiToken(failing)).not.toThrow();
    expect(loadStoredApiToken(failing)).toBeUndefined();
  });
});
