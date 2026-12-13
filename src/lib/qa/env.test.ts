import { afterEach, describe, expect, it, vi } from "vitest";
import { QA_INDEX_URL, QA_REMOTE_ENDPOINT, parseQaRemoteEndpoint } from "./env";

describe("parseQaRemoteEndpoint", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("accepts https URLs only", () => {
    expect(parseQaRemoteEndpoint("https://qa.example.com/api/qa")).toBe(
      "https://qa.example.com/api/qa",
    );
    expect(parseQaRemoteEndpoint("  https://qa.example.com/api/qa  ")).toBe(
      "https://qa.example.com/api/qa",
    );
  });

  it("accepts loopback http for local Workers dev stubs", () => {
    expect(parseQaRemoteEndpoint("http://localhost:8787/qa")).toBe("http://localhost:8787/qa");
    expect(parseQaRemoteEndpoint("http://127.0.0.1/qa")).toBe("http://127.0.0.1/qa");
  });

  it("treats unset, empty and unsafe values as unconfigured", () => {
    expect(parseQaRemoteEndpoint(undefined)).toBeUndefined();
    expect(parseQaRemoteEndpoint("")).toBeUndefined();
    expect(parseQaRemoteEndpoint("   ")).toBeUndefined();
    expect(parseQaRemoteEndpoint("http://qa.example.com/api/qa")).toBeUndefined();
    expect(parseQaRemoteEndpoint("ftp://qa.example.com")).toBeUndefined();
    expect(parseQaRemoteEndpoint("javascript:alert(1)")).toBeUndefined();
    expect(parseQaRemoteEndpoint("https://")).toBeUndefined();
  });
});

describe("build-time defaults", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("is unconfigured when NEXT_PUBLIC_QA_ENDPOINT is unset (the default build)", async () => {
    vi.stubEnv("NEXT_PUBLIC_QA_ENDPOINT", "");
    vi.resetModules();
    const { QA_REMOTE_ENDPOINT: endpoint } = await import("./env");
    expect(endpoint).toBeUndefined();
  });

  it("picks up NEXT_PUBLIC_QA_ENDPOINT when set at build time", async () => {
    vi.stubEnv("NEXT_PUBLIC_QA_ENDPOINT", "https://qa.example.com/api/qa");
    vi.resetModules();
    const { QA_REMOTE_ENDPOINT: endpoint } = await import("./env");
    expect(endpoint).toBe("https://qa.example.com/api/qa");
  });

  it("serves the index from a same-origin static path", () => {
    expect(QA_INDEX_URL).toBe("/qa-index.json");
    expect(QA_REMOTE_ENDPOINT).toBeUndefined(); // default test env: unset
  });
});
