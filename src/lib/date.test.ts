import { describe, expect, it } from "vitest";
import { formatEnglishDate, formatJapaneseDate } from "./date";

describe("date formatting", () => {
  it("formats Japanese dates as before (regression guard)", () => {
    expect(formatJapaneseDate("2026-12-12")).toBe("2026年12月12日");
  });

  it("formats English dates without depending on ICU data (Issue #23)", () => {
    expect(formatEnglishDate("2026-12-12")).toBe("Dec 12, 2026");
    expect(formatEnglishDate("2026-01-01")).toBe("Jan 1, 2026");
  });

  it("returns malformed input unchanged", () => {
    expect(formatEnglishDate("2026-13-40")).toBe("2026-13-40");
    expect(formatEnglishDate("not-a-date")).toBe("not-a-date");
    expect(formatJapaneseDate("")).toBe("");
  });
});
