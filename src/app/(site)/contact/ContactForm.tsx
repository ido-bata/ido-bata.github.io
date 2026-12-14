"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { css, cx } from "@/styled-system/css";
import { stack } from "@/styles/recipes";
import {
  CONTACT_FORM,
  CONTACT_FORM_FIELDS,
  CONTACT_FORM_HONEYPOT_NAME,
  CONTACT_FORM_MIN_SECONDS_BEFORE_SUBMIT,
  CONTACT_FORM_PRIVACY_HREF,
  type ContactFormCopy,
  type ContactFormMessages,
} from "@/content/contact";
import {
  validateContactFields,
  type ContactFieldErrors,
  type ContactFieldValues,
} from "./validate";

type SubmitStatus = "idle" | "submitting" | "success" | "error";

/**
 * Error color. Raw hex instead of a Panda semantic token so this
 * change does not touch `panda.config.mjs` / regenerate the
 * styled-system output; red-600 on light, red-400 on dark for
 * contrast against `bg.canvas`.
 */
const errorColor = { base: "#dc2626", _darkTheme: "#f87171" } as const;

/**
 * Working contact form (client-side).
 *
 * Posts to the build-time-configured external form endpoint
 * (`NEXT_PUBLIC_CONTACT_FORM_ENDPOINT`, Formspree-compatible). The
 * component itself never decides the endpoint — it receives it as a
 * prop from the server page. When the prop is absent the page renders the
 * channel cards only — no form section, so this component only ever runs in
 * endpoint mode.
 *
 * All visitor-facing copy arrives via the `copy` prop (Japanese
 * `CONTACT_FORM` on /contact, `CONTACT_FORM_EN` on /en/contact), so
 * both languages send identical field names.
 *
 * Spam resistance without a backend:
 *   - honeypot field (hidden from users and assistive tech); filled
 *     honeypots are dropped **silently** — we still show the success
 *     message so bots cannot distinguish the drop from a real send.
 *   - minimum time-on-page check: submissions faster than
 *     `minSecondsBeforeSubmit` after mount are dropped the same way.
 *
 * Accessibility: status changes (submitting / success / failure) are
 * announced through a single `role="status"` `aria-live="polite"`
 * region. User input is never echoed into the announcement.
 */
export function ContactForm({
  endpoint,
  copy = CONTACT_FORM,
  minSecondsBeforeSubmit = CONTACT_FORM_MIN_SECONDS_BEFORE_SUBMIT,
}: {
  endpoint: string;
  copy?: ContactFormCopy;
  minSecondsBeforeSubmit?: number;
}) {
  const [values, setValues] = useState<ContactFieldValues>({ name: "", email: "", message: "" });
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<SubmitStatus>("idle");
  const [errors, setErrors] = useState<ContactFieldErrors>({});
  const mountedAtRef = useRef<number | null>(null);

  useEffect(() => {
    // Set after mount (never during render) so server HTML and the
    // first client render match — required for static export hydration.
    mountedAtRef.current = Date.now();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "submitting") return;

    const nextErrors = validateContactFields(values, copy.messages);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setStatus("idle");
      return;
    }

    // Honeypot / too-fast submissions are dropped without a network
    // call. We keep the success UI: real users never hit this path
    // (the honeypot is unfocusable and off the tab order), while bots
    // get no signal that the drop happened.
    const mountedAt = mountedAtRef.current;
    const elapsedSeconds =
      mountedAt === null ? Number.POSITIVE_INFINITY : (Date.now() - mountedAt) / 1000;
    const honeypotFilled = honeypot.trim() !== "";
    if (honeypotFilled || elapsedSeconds < minSecondsBeforeSubmit) {
      setStatus("success");
      setValues({ name: "", email: "", message: "" });
      setHoneypot("");
      return;
    }

    setStatus("submitting");
    try {
      const body = new FormData();
      body.append("name", values.name.trim());
      body.append("email", values.email.trim());
      body.append("message", values.message.trim());
      // Forwarded last so Formspree-compatible services can filter on
      // it server-side as well.
      body.append(CONTACT_FORM_HONEYPOT_NAME, honeypot);

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { Accept: "application/json" },
        body,
      });
      if (!response.ok) {
        throw new Error(`Contact form POST failed: HTTP ${response.status}`);
      }
      setStatus("success");
      setValues({ name: "", email: "", message: "" });
      setHoneypot("");
    } catch {
      setStatus("error");
    }
  }

  function updateField(name: keyof ContactFieldValues, value: string) {
    setValues((current) => ({ ...current, [name]: value }));
    // Clear the field's error as soon as the user edits it again.
    setErrors((current) => (current[name] ? { ...current, [name]: undefined } : current));
  }

  const statusMessage = messageFor(status, errors, copy.messages);

  return (
    <form onSubmit={handleSubmit} noValidate className={cx(stack({ gap: 4 }))}>
      {/* Submission status — one live region for all outcomes. */}
      <p
        role="status"
        aria-live="polite"
        className={css({
          fontSize: "sm",
          color: status === "error" ? errorColor : "fg.muted",
          lineHeight: "relaxed",
        })}
      >
        {statusMessage}
      </p>

      {CONTACT_FORM_FIELDS.map((field) => {
        const errorId = `${field.id}-error`;
        const hasError = errors[field.name] !== undefined;
        return (
          <div key={field.id} className={cx(stack({ gap: 1 }))}>
            <label
              htmlFor={field.id}
              className={css({ fontSize: "sm", fontWeight: "medium", color: "fg.DEFAULT" })}
            >
              {copy.fieldLabels[field.name]}
            </label>
            {field.type === "textarea" ? (
              <textarea
                id={field.id}
                name={field.name}
                value={values.message}
                onChange={(event) => updateField("message", event.target.value)}
                maxLength={field.maxLength}
                required={field.required}
                disabled={status === "submitting"}
                aria-invalid={hasError ? true : undefined}
                aria-describedby={hasError ? errorId : undefined}
                className={css({
                  width: "100%",
                  padding: "3",
                  fontSize: "md",
                  color: "fg.DEFAULT",
                  bg: "bg.canvas",
                  border: "1px solid",
                  borderColor: hasError ? errorColor : "border",
                  borderRadius: "md",
                })}
              />
            ) : (
              <input
                id={field.id}
                name={field.name}
                type={field.type}
                value={values[field.name]}
                onChange={(event) => updateField(field.name, event.target.value)}
                maxLength={field.maxLength}
                required={field.required}
                disabled={status === "submitting"}
                aria-invalid={hasError ? true : undefined}
                aria-describedby={hasError ? errorId : undefined}
                className={css({
                  width: "100%",
                  height: "10",
                  paddingX: "3",
                  fontSize: "md",
                  color: "fg.DEFAULT",
                  bg: "bg.canvas",
                  border: "1px solid",
                  borderColor: hasError ? errorColor : "border",
                  borderRadius: "md",
                })}
              />
            )}
            {hasError ? (
              <p id={errorId} className={css({ fontSize: "sm", color: errorColor })}>
                {errors[field.name]}
              </p>
            ) : null}
          </div>
        );
      })}

      {/* Honeypot: hidden from users and assistive tech, bots fill it. */}
      <div
        aria-hidden="true"
        className={css({
          position: "absolute",
          width: "1px",
          height: "1px",
          overflow: "hidden",
          clipPath: "inset(50%)",
          whiteSpace: "nowrap",
        })}
      >
        <label htmlFor={CONTACT_FORM_HONEYPOT_NAME}>{copy.honeypotLabel}</label>
        <input
          id={CONTACT_FORM_HONEYPOT_NAME}
          name={CONTACT_FORM_HONEYPOT_NAME}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(event) => setHoneypot(event.target.value)}
        />
      </div>

      <button
        type="submit"
        disabled={status === "submitting"}
        className={css({
          alignSelf: "flex-start",
          display: "inline-flex",
          alignItems: "center",
          height: "10",
          paddingX: "4",
          fontSize: "sm",
          fontWeight: "medium",
          borderRadius: "full",
          bg: "accent.DEFAULT",
          color: "accent.fg",
          cursor: status === "submitting" ? "wait" : "pointer",
        })}
      >
        {status === "submitting" ? copy.submittingLabel : copy.submitLabel}
      </button>

      <p className={css({ fontSize: "sm", color: "fg.muted", lineHeight: "relaxed", margin: 0 })}>
        <a
          href={CONTACT_FORM_PRIVACY_HREF}
          className={css({
            color: "fg.DEFAULT",
            textDecoration: "underline",
            textDecorationColor: "border",
            _hover: { color: "accent.DEFAULT" },
          })}
        >
          {copy.privacyLabel}
        </a>
      </p>
    </form>
  );
}

/** Live-region text for the current form state. */
function messageFor(
  status: SubmitStatus,
  errors: ContactFieldErrors,
  messages: ContactFormMessages,
): string {
  if (status === "success") return messages.success;
  if (status === "error") return messages.error;
  if (Object.values(errors).some((error) => error !== undefined)) return messages.invalid;
  return messages.idle;
}
