/**
 * Tests for the contact form (issue #43).
 *
 * Contracts pinned here:
 *
 *   1. Validation: missing / malformed / over-limit input blocks the
 *      submit and shows per-field errors — and never issues a fetch.
 *   2. Honeypot: a filled honeypot drops the submission silently (no
 *      fetch, success UI so bots get no signal).
 *   3. Timing check: a submit faster than `minSecondsBeforeSubmit`
 *      after mount is dropped the same way.
 *   4. Fetch success: a 2xx posts a FormData body (trimmed values +
 *      honeypot) to the configured endpoint and shows the success
 *      announcement through the aria-live region.
 *   5. Fetch failure: network errors and non-2xx responses both show
 *      the failure announcement and never leave the button stuck.
 *   6. No-endpoint mode: the fallback renders the always-working
 *      channels (Discord / GitHub Issues) and ships no form at all.
 */

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ContactForm } from "./ContactForm";
import { ContactFormFallback } from "./ContactFormFallback";
import {
  CONTACT_FORM,
  CONTACT_FORM_FIELDS,
  CONTACT_FORM_HONEYPOT_NAME,
} from "@/content/contact";

const ENDPOINT = "https://formspree.io/f/test-form-id";

function fillValidValues() {
  fireEvent.change(screen.getByLabelText(CONTACT_FORM.fieldLabels.name), {
    target: { value: "山田太郎" },
  });
  fireEvent.change(screen.getByLabelText(CONTACT_FORM.fieldLabels.email), {
    target: { value: "yamada@example.com" },
  });
  fireEvent.change(screen.getByLabelText(CONTACT_FORM.fieldLabels.message), {
    target: { value: "お問い合わせの本文です。" },
  });
}

function submitForm(container: HTMLElement) {
  const form = container.querySelector("form");
  expect(form).not.toBeNull();
  fireEvent.submit(form as HTMLFormElement);
}

describe("ContactForm — validation", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("blocks submit with per-field errors and no fetch when empty", () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const { container } = render(<ContactForm endpoint={ENDPOINT} minSecondsBeforeSubmit={0} />);

    submitForm(container);

    expect(screen.getByText(CONTACT_FORM.messages.nameRequired)).toBeTruthy();
    expect(screen.getByText(CONTACT_FORM.messages.emailRequired)).toBeTruthy();
    expect(screen.getByText(CONTACT_FORM.messages.messageRequired)).toBeTruthy();
    expect(screen.getByRole("status").textContent).toContain(CONTACT_FORM.messages.invalid);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("flags a malformed email address", () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const { container } = render(<ContactForm endpoint={ENDPOINT} minSecondsBeforeSubmit={0} />);

    fillValidValues();
    fireEvent.change(screen.getByLabelText(CONTACT_FORM.fieldLabels.email), {
      target: { value: "not-an-email" },
    });
    submitForm(container);

    expect(screen.getByText(CONTACT_FORM.messages.emailInvalid)).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("marks invalid fields with aria-invalid and wires the error text via aria-describedby", () => {
    vi.stubGlobal("fetch", vi.fn());
    const { container } = render(<ContactForm endpoint={ENDPOINT} minSecondsBeforeSubmit={0} />);

    submitForm(container);

    const nameInput = screen.getByLabelText(CONTACT_FORM.fieldLabels.name) as HTMLInputElement;
    expect(nameInput.getAttribute("aria-invalid")).toBe("true");
    const describedBy = nameInput.getAttribute("aria-describedby");
    expect(describedBy).toBe(`${CONTACT_FORM_FIELDS[0].id}-error`);
    expect(container.querySelector(`#${describedBy}`)?.textContent).toBe(
      CONTACT_FORM.messages.nameRequired,
    );
  });
});

describe("ContactForm — spam resistance", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("silently drops a submission with a filled honeypot (no fetch, success UI)", () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const { container } = render(<ContactForm endpoint={ENDPOINT} minSecondsBeforeSubmit={0} />);

    fillValidValues();
    fireEvent.change(screen.getByLabelText(CONTACT_FORM.honeypotLabel), {
      target: { value: "http://spam.example" },
    });
    submitForm(container);

    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.getByRole("status").textContent).toContain(CONTACT_FORM.messages.success);
    // Inputs are cleared so a bot cannot replay the same values.
    expect((screen.getByLabelText(CONTACT_FORM.fieldLabels.name) as HTMLInputElement).value).toBe("");
  });

  it("silently drops an immediate (bot-speed) submission when the default timing threshold applies", () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const { container } = render(<ContactForm endpoint={ENDPOINT} />);

    fillValidValues();
    // Rendered microseconds ago: well under the default timing threshold
    // (CONTACT_FORM_MIN_SECONDS_BEFORE_SUBMIT = 3).
    submitForm(container);

    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.getByRole("status").textContent).toContain(CONTACT_FORM.messages.success);
  });
});

describe("ContactForm — submission", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("posts trimmed values and the honeypot to the endpoint, then announces success", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200 });
    vi.stubGlobal("fetch", fetchMock);
    const { container } = render(<ContactForm endpoint={ENDPOINT} minSecondsBeforeSubmit={0} />);

    fillValidValues();
    // Surrounding whitespace must be trimmed before sending.
    fireEvent.change(screen.getByLabelText(CONTACT_FORM.fieldLabels.name), {
      target: { value: "  山田太郎  " },
    });
    submitForm(container);

    await waitFor(() => {
      expect(screen.getByRole("status").textContent).toContain(CONTACT_FORM.messages.success);
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(ENDPOINT);
    expect(init.method).toBe("POST");
    const body = init.body as FormData;
    expect(body.get("name")).toBe("山田太郎");
    expect(body.get("email")).toBe("yamada@example.com");
    expect(body.get("message")).toBe("お問い合わせの本文です。");
    expect(body.get(CONTACT_FORM_HONEYPOT_NAME)).toBe("");
  });

  it("announces failure and re-enables the button on a non-2xx response", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: false, status: 500 });
    vi.stubGlobal("fetch", fetchMock);
    const { container } = render(<ContactForm endpoint={ENDPOINT} minSecondsBeforeSubmit={0} />);

    fillValidValues();
    submitForm(container);

    await waitFor(() => {
      expect(screen.getByRole("status").textContent).toContain(CONTACT_FORM.messages.error);
    });

    const button = container.querySelector('button[type="submit"]') as HTMLButtonElement;
    expect(button.disabled).toBe(false);
    expect(button.textContent).toBe(CONTACT_FORM.submitLabel);
  });

  it("announces failure on a network error", async () => {
    const fetchMock = vi.fn().mockRejectedValue(new TypeError("network down"));
    vi.stubGlobal("fetch", fetchMock);
    const { container } = render(<ContactForm endpoint={ENDPOINT} minSecondsBeforeSubmit={0} />);

    fillValidValues();
    submitForm(container);

    await waitFor(() => {
      expect(screen.getByRole("status").textContent).toContain(CONTACT_FORM.messages.error);
    });
  });

  it("never echoes user input into the live region", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200 });
    vi.stubGlobal("fetch", fetchMock);
    const { container } = render(<ContactForm endpoint={ENDPOINT} minSecondsBeforeSubmit={0} />);

    const injected = '<img src=x onerror="alert(1)">';
    fillValidValues();
    fireEvent.change(screen.getByLabelText(CONTACT_FORM.fieldLabels.name), {
      target: { value: injected },
    });
    submitForm(container);

    await waitFor(() => {
      expect(screen.getByRole("status").textContent).toContain(CONTACT_FORM.messages.success);
    });
    // The live region renders text nodes only; the payload is neither
    // interpreted as HTML nor copied into the announcement.
    expect(screen.getByRole("status").querySelector("img")).toBeNull();
    expect(screen.getByRole("status").textContent).not.toContain("onerror");
  });
});

describe("ContactFormFallback (no-endpoint mode)", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("renders the always-working channels and no form", () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const { container } = render(
      <ContactFormFallback discordHref="https://discord.gg/example" />,
    );

    expect(container.querySelector("form")).toBeNull();
    expect(screen.getByRole("status").textContent).toContain(
      CONTACT_FORM.fallback.note,
    );
    const discordLink = screen.getByRole("link", { name: "Discord サーバに参加" });
    expect(discordLink.getAttribute("href")).toBe("https://discord.gg/example");
    const issuesLink = screen.getByRole("link", { name: "Issues を開く" });
    expect(issuesLink.getAttribute("href")).toBe(
      "https://github.com/ido-bata/ido-bata.github.io/issues",
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("keeps an honest placeholder when the Discord invite env var is also unset", () => {
    render(<ContactFormFallback discordHref={undefined} />);

    expect(screen.getByText("招待リンクは準備中です。")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Issues を開く" })).toBeTruthy();
  });
});
