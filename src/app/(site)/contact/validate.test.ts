import { describe, expect, it } from "vitest";
import { CONTACT_FORM, CONTACT_FORM_FIELDS } from "@/content/contact";
import { validateContactFields, trimmedValue } from "./validate";

const NAME_MAX = CONTACT_FORM_FIELDS[0].maxLength;
const EMAIL_MAX = CONTACT_FORM_FIELDS[1].maxLength;
const MESSAGE_MAX = CONTACT_FORM_FIELDS[2].maxLength;

function validValues() {
  return { name: "山田太郎", email: "yamada@example.com", message: "本文" };
}

describe("validateContactFields", () => {
  it("accepts a complete, well-formed submission", () => {
    expect(validateContactFields(validValues())).toEqual({});
  });

  it("rejects empty (whitespace-only) required fields", () => {
    const errors = validateContactFields({ name: "  ", email: "", message: "\n\t " });
    expect(errors.name).toBe(CONTACT_FORM.messages.nameRequired);
    expect(errors.email).toBe(CONTACT_FORM.messages.emailRequired);
    expect(errors.message).toBe(CONTACT_FORM.messages.messageRequired);
  });

  it("rejects a malformed email address", () => {
    for (const bad of ["plain", "a@b", "@x.com", "a b@c.com", "a@.com, x"]) {
      expect(validateContactFields({ ...validValues(), email: bad }).email).toBe(
        CONTACT_FORM.messages.emailInvalid,
      );
    }
  });

  it("rejects values over the configured length limits", () => {
    const tooLongName = "あ".repeat(NAME_MAX + 1);
    const tooLongEmail = `${"a".repeat(EMAIL_MAX - "@x.com".length + 1)}@x.com`;
    const tooLongMessage = "あ".repeat(MESSAGE_MAX + 1);

    const errors = validateContactFields({
      name: tooLongName,
      email: tooLongEmail,
      message: tooLongMessage,
    });

    expect(errors.name).toBe(CONTACT_FORM.messages.nameTooLong);
    expect(errors.email).toBe(CONTACT_FORM.messages.emailTooLong);
    expect(errors.message).toBe(CONTACT_FORM.messages.messageTooLong);
  });

  it("accepts values exactly at the length limits", () => {
    const atLimit = {
      name: "あ".repeat(NAME_MAX),
      email: `${"a".repeat(EMAIL_MAX - "@x.com".length)}@x.com`,
      message: "あ".repeat(MESSAGE_MAX),
    };
    expect(validateContactFields(atLimit)).toEqual({});
  });

  it("trims values before they are sent", () => {
    expect(trimmedValue("  山田太郎 \n")).toBe("山田太郎");
  });
});
