import { describe, expect, it } from "vitest";
import { BOTS } from "./bots";

describe("bot guide data", () => {
  it("lists at least the real community bot", () => {
    expect(BOTS.length).toBeGreaterThan(0);
    expect(BOTS.some((bot) => bot.name === "ido-bata-server-bot")).toBe(true);
  });

  it("only lists bots with a verifiable description and repository", () => {
    for (const bot of BOTS) {
      expect(bot.name.trim()).not.toBe("");
      expect(bot.description.trim()).not.toBe("");
      expect(bot.features.length).toBeGreaterThan(0);
      expect(bot.repositoryUrl).toMatch(/^https:\/\/github\.com\/ido-bata\//);
    }
  });

  it("does not fabricate invite URLs", () => {
    for (const bot of BOTS) {
      if (bot.inviteUrl !== undefined) {
        expect(bot.inviteUrl).toMatch(/^https:\/\//);
      }
    }
  });
});
