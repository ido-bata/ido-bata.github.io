import { describe, expect, it } from "vitest";
import { QA_INDEX_URL } from "./env";

describe("QA env contract (issue #172: in-browser only)", () => {
  it("serves the build-time index from the same origin", () => {
    expect(QA_INDEX_URL).toBe("/qa-index.json");
  });
});
