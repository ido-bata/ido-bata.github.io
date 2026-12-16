import { describe, expect, it } from "vitest";
import {
  CONTACT_CHANNELS,
  CONTACT_FORM,
  CONTACT_FORM_FIELDS,
  CONTACT_FORM_HONEYPOT_NAME,
  CONTACT_FORM_MIN_SECONDS_BEFORE_SUBMIT,
  CONTACT_FORM_PRIVACY_HREF,
} from "./contact";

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

describe("contact form configuration", () => {
  it("defines the three required fields with hard length limits", () => {
    expect(CONTACT_FORM_FIELDS.map((field) => field.name)).toEqual(["name", "email", "message"]);
    for (const field of CONTACT_FORM_FIELDS) {
      expect(field.required).toBe(true);
      expect(field.maxLength).toBeGreaterThan(0);
    }
    // Longest email per RFC-5321 is 254 characters — the limit must not
    // accept anything the mail system cannot.
    expect(CONTACT_FORM_FIELDS.find((field) => field.name === "email")?.maxLength).toBe(254);
  });

  it("ships a honeypot field and a positive timing threshold", () => {
    expect(CONTACT_FORM_HONEYPOT_NAME.trim()).not.toBe("");
    expect(CONTACT_FORM_MIN_SECONDS_BEFORE_SUBMIT).toBeGreaterThan(0);
  });

  it("provides Japanese user-facing messages for every UI state", () => {
    const messages = CONTACT_FORM.messages;
    for (const value of Object.values(messages)) {
      expect(value).not.toBe("");
    }
  });

  it("labels every canonical field in Japanese", () => {
    for (const field of CONTACT_FORM_FIELDS) {
      expect(CONTACT_FORM.fieldLabels[field.name]).not.toBe("");
    }
  });

  it("labels the always-rendered channel cards", () => {
    // The channel cards are the single source on /contact (spec §6.4):
    // their CTAs must carry explicit labels in every state.
    expect(CONTACT_FORM.channelCta.discord).not.toBe("");
    expect(CONTACT_FORM.channelCta.issues).not.toBe("");
    expect(CONTACT_FORM.channelCta.discordPending).not.toBe("");
  });

  it("links the published privacy policy", () => {
    expect(CONTACT_FORM_PRIVACY_HREF).toBe(
      "https://github.com/ido-bata/ido-bata.github.io/blob/main/docs/privacy.md",
    );
  });
});
