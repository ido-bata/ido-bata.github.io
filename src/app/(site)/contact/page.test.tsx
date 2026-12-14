import { describe, expect, it, vi, afterEach } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import ContactPage from "./page";

/**
 * Page-level contract for the default (no-endpoint) build, issue #43 +
 * redesign spec §6.4 (issue #173): the test environment has no
 * NEXT_PUBLIC_CONTACT_FORM_ENDPOINT, so the page must render the channel
 * cards as the single source and no form section (and no fallback card
 * list repeating the same links).
 */
describe("Contact page", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("renders the channel cards only — no form, no duplicated fallback", () => {
    expect(process.env.NEXT_PUBLIC_CONTACT_FORM_ENDPOINT).toBeUndefined();

    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    render(<ContactPage />);

    // No form section and no fallback card list in no-endpoint mode.
    expect(screen.queryByRole("heading", { name: "お問い合わせフォーム" })).toBeNull();
    expect(document.querySelector("form")).toBeNull();
    // The body channel cards are the single source of the links.
    expect(screen.getAllByRole("link", { name: "Issues を開く" })).toHaveLength(1);
    // The Discord CTA renders only when the invite env var is set
    // (unset in the test environment — the pending note shows instead).
    expect(screen.getByText("招待リンクは準備中です。")).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
