import { describe, expect, it } from "vitest";
import { ABOUT_SECTIONS, ADMINISTRATOR } from "@/content/community";
import { FAQ_ITEMS } from "@/content/faq";
import { CHANNELS, CHANNEL_CATEGORIES, CHANNEL_TYPE_LABELS } from "@/content/channels";
import { CONTACT_FORM_FIELDS } from "@/content/contact";
import { PROJECTS, PROJECT_CATEGORIES, PROJECT_STATUS_TAGS } from "@/content/projects";
import { PROJECT_COPY_EN } from "@/content/i18n/projects.en";
import { ABOUT_SECTIONS_EN } from "@/content/i18n/community.en";
import { FAQ_ITEMS_EN } from "@/content/i18n/faq.en";
import { RULES_EN } from "@/content/i18n/rules.en";
import { rules as RULES_JA } from "@/content/rules";
import {
  CHANNEL_CATEGORY_LABELS_EN,
  CHANNEL_DESCRIPTIONS_EN,
  CHANNEL_TYPE_LABELS_EN,
  assertChannelTranslationsComplete,
} from "@/content/i18n/channels.en";
import { assertContactTranslationsComplete } from "@/content/i18n/contact.en";
import { assertLinkTranslationsComplete } from "@/content/i18n/links.en";
import {
  PROJECT_CATEGORY_DESCRIPTIONS_EN,
  PROJECT_CATEGORY_LABELS_EN,
  PROJECT_STATUS_TAG_LABELS_EN,
  assertProjectTranslationsComplete,
} from "@/content/i18n/projects.en";

/**
 * Completeness of the English translations (Issue #23).
 *
 * Every en content module must mirror its canonical Japanese data
 * entry-for-entry: adding a project / channel / FAQ entry / link to the
 * Japanese data without the English translation fails these tests, so
 * the two locales cannot silently drift apart.
 */
describe("en translations completeness (Issue #23)", () => {
  it("mirrors the FAQ entries (same ids, order and paragraph counts)", () => {
    expect(FAQ_ITEMS_EN.map((item) => item.id)).toEqual(FAQ_ITEMS.map((item) => item.id));
    FAQ_ITEMS.forEach((item, index) => {
      const enItem = FAQ_ITEMS_EN[index]!;
      expect(enItem.question.length, item.id).toBeGreaterThan(0);
      expect(enItem.answer.length, item.id).toBe(item.answer.length);
      expect(
        enItem.answer.every((paragraph) => paragraph.length > 0),
        item.id,
      ).toBe(true);
    });
  });

  it("mirrors the rules sections and per-channel bullets", () => {
    expect(RULES_EN.lastUpdated).toBe(RULES_JA.lastUpdated);
    for (const key of ["philosophy", "recommended", "prohibited", "enforcement", "meta"] as const) {
      expect(RULES_EN[key].id).toBe(RULES_JA[key].id);
      expect(RULES_EN[key].title.length, key).toBeGreaterThan(0);
      if (RULES_JA[key].bullets) {
        expect(RULES_EN[key].bullets?.length, key).toBe(RULES_JA[key].bullets!.length);
      }
      if (RULES_JA[key].links) {
        expect(
          RULES_EN[key].links?.map((link) => link.href),
          key,
        ).toEqual(RULES_JA[key].links!.map((link) => link.href));
      }
    }
    expect(RULES_EN.channels.items.map((channel) => channel.name)).toEqual(
      RULES_JA.channels.items.map((channel) => channel.name),
    );
    for (const [jaChannel, enChannel] of RULES_JA.channels.items.map(
      (channel, index) => [channel, RULES_EN.channels.items[index]!] as const,
    )) {
      expect(enChannel.rules.length, jaChannel.name).toBe(jaChannel.rules.length);
    }
  });

  it("mirrors the about sections and keeps the administrator identity", () => {
    expect(ABOUT_SECTIONS_EN.map((section) => section.kind)).toEqual(
      ABOUT_SECTIONS.map((section) => section.kind),
    );
    // The administrator is a fact — the name and handle are shared, only
    // the role / summary prose is translated.
    expect(ADMINISTRATOR.name).toBe("samuido");
  });

  it("translates every channel category and topic without inventing any", () => {
    expect(() => assertChannelTranslationsComplete()).not.toThrow();

    for (const category of CHANNEL_CATEGORIES) {
      expect(CHANNEL_CATEGORY_LABELS_EN[category].length).toBeGreaterThan(0);
    }
    // Channel type labels keep the same five kinds in both locales.
    for (const kind of Object.keys(CHANNEL_TYPE_LABELS) as (keyof typeof CHANNEL_TYPE_LABELS)[]) {
      expect(CHANNEL_TYPE_LABELS_EN[kind].length).toBeGreaterThan(0);
    }
    // No description is invented for a channel without an on-server topic.
    for (const channel of CHANNELS) {
      if (!channel.description) {
        expect(CHANNEL_DESCRIPTIONS_EN[`${channel.category}::${channel.name}`]).toBeUndefined();
      }
    }
  });

  it("translates every contact channel and keeps the canonical field names", () => {
    expect(() => assertContactTranslationsComplete()).not.toThrow();
    // Both locales send the same field names to the form service.
    expect(CONTACT_FORM_FIELDS.map((field) => field.name)).toEqual(["name", "email", "message"]);
  });

  it("translates every external link", () => {
    expect(() => assertLinkTranslationsComplete()).not.toThrow();
  });

  it("translates every project with matching list lengths and link labels", () => {
    expect(() => assertProjectTranslationsComplete()).not.toThrow();

    for (const category of PROJECT_CATEGORIES) {
      expect(PROJECT_CATEGORY_LABELS_EN[category].length).toBeGreaterThan(0);
      expect(PROJECT_CATEGORY_DESCRIPTIONS_EN[category].length).toBeGreaterThan(0);
    }
    for (const tag of PROJECT_STATUS_TAGS) {
      expect(PROJECT_STATUS_TAG_LABELS_EN[tag].length).toBeGreaterThan(0);
    }
    for (const project of PROJECTS) {
      expect(project.slug in PROJECT_COPY_EN, project.slug).toBe(true);
    }
  });
});
