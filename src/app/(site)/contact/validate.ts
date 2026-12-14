import {
  CONTACT_FORM_FIELDS,
  CONTACT_FORM,
  type ContactFormField,
  type ContactFormMessages,
} from "@/content/contact";

/**
 * Pure validation for the contact form (issue #43).
 *
 * Kept separate from the component so the rules are unit-testable
 * without rendering. Values arrive from React controlled inputs, so
 * they are always plain strings — there is no HTML injection surface
 * here: the component renders user input only as React text nodes
 * (React escapes by default) and never echoes submitted values into
 * markup via `dangerouslySetInnerHTML`.
 *
 * Validation messages are passed per language (Japanese copy by
 * default) so the English page can produce English errors.
 */

export type ContactFieldValues = {
  name: string;
  email: string;
  message: string;
};

export type ContactFieldErrors = Partial<Record<keyof ContactFieldValues, string>>;

/**
 * Pragmatic email shape: one `@`, non-empty local part and domain with
 * a dot in it, no whitespace. Deliberately not RFC-5322-exact — the
 * goal is catching obvious typos, not rejecting exotic-but-valid
 * addresses (the form service does final validation anyway).
 */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Returns the trimmed value actually sent to the form service. */
export function trimmedValue(value: string): string {
  return value.trim();
}

function fieldByExactName(name: ContactFormField["name"]): ContactFormField {
  const field = CONTACT_FORM_FIELDS.find((candidate) => candidate.name === name);
  if (!field) throw new Error(`Unknown contact form field: ${name}`);
  return field;
}

export function validateContactFields(
  values: ContactFieldValues,
  messages: ContactFormMessages = CONTACT_FORM.messages,
): ContactFieldErrors {
  const errors: ContactFieldErrors = {};
  const name = trimmedValue(values.name);
  const email = trimmedValue(values.email);
  const message = trimmedValue(values.message);

  const nameField = fieldByExactName("name");
  const emailField = fieldByExactName("email");
  const messageField = fieldByExactName("message");

  if (name.length === 0) {
    errors.name = messages.nameRequired;
  } else if (name.length > nameField.maxLength) {
    errors.name = messages.nameTooLong;
  }

  if (email.length === 0) {
    errors.email = messages.emailRequired;
  } else if (email.length > emailField.maxLength) {
    errors.email = messages.emailTooLong;
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = messages.emailInvalid;
  }

  if (message.length === 0) {
    errors.message = messages.messageRequired;
  } else if (message.length > messageField.maxLength) {
    errors.message = messages.messageTooLong;
  }

  return errors;
}
