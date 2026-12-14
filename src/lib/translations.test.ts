import { describe, expect, it } from "vitest";
import {
  assertValidItemTranslations,
  englishTranslationUrl,
  hasEnglishTranslation,
  type ItemTranslations,
} from "./translations";

describe("per-item translation state (Issue #23)", () => {
  it("treats absent translation data as Japanese-only", () => {
    expect(hasEnglishTranslation({})).toBe(false);
    expect(englishTranslationUrl({})).toBeUndefined();
    expect(englishTranslationUrl({ translations: undefined })).toBeUndefined();
  });

  it("treats an explicit en: false as Japanese-only", () => {
    const item: { translations?: ItemTranslations } = { translations: { en: false } };
    expect(hasEnglishTranslation(item)).toBe(false);
    expect(englishTranslationUrl(item)).toBeUndefined();
  });

  it("returns the declared URL when an English translation exists", () => {
    const item: { translations?: ItemTranslations } = {
      translations: { en: { url: "/en/blog/some-post/" } },
    };
    expect(hasEnglishTranslation(item)).toBe(true);
    expect(englishTranslationUrl(item)).toBe("/en/blog/some-post/");
  });

  it("validates the authored shape and rejects malformed values", () => {
    expect(() => assertValidItemTranslations(undefined, "x")).not.toThrow();
    expect(() => assertValidItemTranslations({ en: false }, "x")).not.toThrow();
    expect(() =>
      assertValidItemTranslations({ en: { url: "https://example.com/" } }, "x"),
    ).not.toThrow();
    expect(() => assertValidItemTranslations("no", "x")).toThrow(/must be an object/);
    expect(() => assertValidItemTranslations({ en: true }, "x")).toThrow(
      /must be false or an object/,
    );
    expect(() => assertValidItemTranslations({ en: {} }, "x")).toThrow(/"url" string/);
  });
});
