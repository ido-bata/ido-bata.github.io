import { describe, expect, it } from "vitest";
import { CONTACT_CHANNELS, CONTACT_FORM_STUB } from "./contact";

describe("contact channels", () => {
  it("offers at least one channel that works without site-side infrastructure", () => {
    expect(CONTACT_CHANNELS.length).toBeGreaterThan(0);
    expect(CONTACT_CHANNELS.some((channel) => channel.primary)).toBe(true);
  });

  it("resolves every static channel href to an absolute https URL", () => {
    for (const channel of CONTACT_CHANNELS) {
      // The Discord channel intentionally omits `href`; the page resolves
      // it from NEXT_PUBLIC_DISCORD_INVITE at build time.
      if (channel.href !== undefined) {
        expect(channel.href).toMatch(/^https:\/\//);
      }
    }
    expect(CONTACT_CHANNELS.find((channel) => channel.id === "github-issues")?.href).toBe(
      "https://github.com/ido-bata/ido-bata.github.io/issues",
    );
  });
});

describe("contact form stub", () => {
  it("ships a honeypot field and a disabled-send note", () => {
    expect(CONTACT_FORM_STUB.honeypot.name.trim()).not.toBe("");
    expect(CONTACT_FORM_STUB.statusNote).toContain("準備中");
    expect(CONTACT_FORM_STUB.fields.length).toBeGreaterThan(0);
  });

  it("links the published privacy policy", () => {
    expect(CONTACT_FORM_STUB.privacy.href).toBe(
      "https://github.com/ido-bata/ido-bata.github.io/blob/main/docs/privacy.md",
    );
  });
});
