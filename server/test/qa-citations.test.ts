/**
 * Unit tests for citation verification (issue #57, ADR-0005): the
 * endpoint's rule that only URLs present in the served index can ever
 * appear in a response.
 */

import { describe, expect, it } from "vitest";

import { parseQaIndex } from "../../src/lib/qa/index-loader";
import type { QaIndex } from "../../src/lib/qa/types";
import {
  buildSourcesFromIndex,
  indexUrlSet,
  normalizeInternalUrl,
  verifyCitations,
} from "../src/qa/citations";
import fixtureJson from "../fixtures/qa-index.json";

const fixture: QaIndex = parseQaIndex(fixtureJson);

describe("normalizeInternalUrl", () => {
  it.each([
    ["/about/", "/about/"],
    ["/about", "/about/"],
    ["/about/?x=1#top", "/about/"],
    ["/docs//deep/page/", "/docs/deep/page/"],
    ["/", "/"],
    ["/faq/", "/faq/"],
  ])("normalizes %s to %s", (input, expected) => {
    expect(normalizeInternalUrl(input)).toBe(expected);
  });

  it.each([
    "https://evil.example/about/",
    "http://evil.example/",
    "//evil.example/about/",
    "about/",
    "mailto:foo@example.com",
    "/about/?x=<script>",
  ] as const)("keeps query-stripped paths safe (%s)", (input) => {
    const normalized = normalizeInternalUrl(input);
    if (input.startsWith("http") || input.startsWith("//") || !input.startsWith("/")) {
      expect(normalized).toBeUndefined();
    } else {
      // Query strings are stripped, never echoed back.
      expect(normalized).not.toContain("?");
    }
  });
});

describe("verifyCitations", () => {
  const allowed = indexUrlSet(fixture);

  it("keeps only URLs present in the served index, deduplicated", () => {
    const verified = verifyCitations(
      ["/faq/", "/about", "/faq/", "/nowhere/", "https://x.example/"],
      allowed,
    );
    expect(verified).toEqual(["/faq/", "/about/"]);
  });

  it("accepts index URLs regardless of nomination order", () => {
    expect(verifyCitations(["/rules/", "/faq/"], allowed)).toEqual(["/rules/", "/faq/"]);
  });

  it("returns nothing for a fully invalid nomination list", () => {
    expect(verifyCitations(["/x/", "/", "/a b/"], allowed)).toEqual([]);
  });
});

describe("buildSourcesFromIndex", () => {
  it("builds sources from index data (title + snippet), not from nominations", () => {
    const sources = buildSourcesFromIndex(["/rules/"], fixture, []);
    expect(sources).toHaveLength(1);
    expect(sources[0]).toMatchObject({ url: "/rules/", title: "コミュニティルール" });
    expect(sources[0]?.snippet.length).toBeGreaterThan(0);
    expect(sources[0]?.snippet.length).toBeLessThanOrEqual(161); // 160 + ellipsis
  });

  it("prefers retrieved chunks for the snippet", () => {
    const retrieved = fixture.chunks.filter((chunk) => chunk.url === "/faq/");
    const sources = buildSourcesFromIndex(["/faq/"], fixture, retrieved);
    expect(sources).toHaveLength(1);
    expect(retrieved.some((chunk) => sources[0]?.snippet.startsWith(chunk.text.slice(0, 20)))).toBe(
      true,
    );
  });
});
