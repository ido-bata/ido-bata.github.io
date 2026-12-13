import { describe, expect, it, vi, afterEach } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import ContactPage from "./page";

/**
 * Page-level contract for the default (no-endpoint) build, issue #43:
 * the test environment has no NEXT_PUBLIC_CONTACT_FORM_ENDPOINT, so
 * the page must render the honest fallback (channels, no form) and
 * never ship a form that could call a third party.
 */
describe("Contact page", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("renders the no-endpoint fallback and no form when the endpoint env var is unset", () => {
    expect(process.env.NEXT_PUBLIC_CONTACT_FORM_ENDPOINT).toBeUndefined();

    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    render(<ContactPage />);

    expect(screen.getByRole("heading", { level: 2, name: "お問い合わせフォーム" })).toBeTruthy();
    expect(document.querySelector("form")).toBeNull();
    // The channel card and the fallback section both link to Issues.
    expect(screen.getAllByRole("link", { name: "Issues を開く" }).length).toBeGreaterThanOrEqual(1);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
