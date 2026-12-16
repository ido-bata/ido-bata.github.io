import { describe, expect, it, vi, afterEach } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import ContactPage from "./page";
import { DISCORD_INVITE } from "@/lib/env";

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

  it("renders the channel rows only — no form, no duplicated fallback", () => {
    expect(process.env.NEXT_PUBLIC_CONTACT_FORM_ENDPOINT).toBeFalsy();

    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    render(<ContactPage />);

    // No form section in no-endpoint mode.
    expect(screen.queryByRole("heading", { name: "お問い合わせフォーム" })).toBeNull();
    expect(document.querySelector("form")).toBeNull();
    // The two link rows are the single source of the channels.
    expect(screen.getAllByRole("link", { name: "Issues を開く" })).toHaveLength(1);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("renders the Discord CTA row exactly when the invite is configured", () => {
    // Env-independent: deploy.yml runs the unit suite with
    // NEXT_PUBLIC_DISCORD_INVITE set, CI without it. The row is an
    // anchor only when the invite resolves (otherwise it renders as a
    // non-link element, honest to the unconfigured build).
    render(<ContactPage />);

    const cta = screen.queryByRole("link", { name: /Discord サーバに参加/ });
    if (DISCORD_INVITE) {
      expect(cta).toBeTruthy();
      expect(cta?.getAttribute("href")).toBe(DISCORD_INVITE);
    } else {
      expect(cta).toBeNull();
    }
  });
});
