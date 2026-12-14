import { afterEach, describe, expect, it, vi } from "vitest";
import { parseContactFormEndpoint } from "./env";

/**
 * Contract for `NEXT_PUBLIC_CONTACT_FORM_ENDPOINT` (issue #43):
 * only values that are safe to POST visitor data to are accepted;
 * everything else is treated as "not configured" so the contact page
 * stays inert by default.
 */
describe("parseContactFormEndpoint", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("accepts https URLs", () => {
    expect(parseContactFormEndpoint("https://formspree.io/f/abcd")).toBe(
      "https://formspree.io/f/abcd",
    );
    // Trimmed.
    expect(parseContactFormEndpoint("  https://formspree.io/f/abcd  ")).toBe(
      "https://formspree.io/f/abcd",
    );
  });

  it("accepts loopback http for local development only", () => {
    expect(parseContactFormEndpoint("http://localhost:3000/submit")).toBe(
      "http://localhost:3000/submit",
    );
    expect(parseContactFormEndpoint("http://127.0.0.1/submit")).toBe("http://127.0.0.1/submit");
  });

  it("rejects plain http to non-loopback hosts", () => {
    expect(parseContactFormEndpoint("http://formspree.io/f/abcd")).toBeUndefined();
    expect(parseContactFormEndpoint("http://192.168.1.10/submit")).toBeUndefined();
  });

  it("treats unset, empty, and non-https junk as unconfigured", () => {
    expect(parseContactFormEndpoint(undefined)).toBeUndefined();
    expect(parseContactFormEndpoint("")).toBeUndefined();
    expect(parseContactFormEndpoint("   ")).toBeUndefined();
    expect(parseContactFormEndpoint("formspree.io/f/abcd")).toBeUndefined();
    expect(parseContactFormEndpoint("ftp://formspree.io/f/abcd")).toBeUndefined();
    expect(parseContactFormEndpoint("javascript:alert(1)")).toBeUndefined();
    expect(parseContactFormEndpoint("https://")).toBeUndefined();
  });
});
