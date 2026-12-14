import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import AboutPage from "./page";

describe("About page", () => {
  afterEach(cleanup);

  it("identifies the administrator and the site", () => {
    render(<AboutPage />);

    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("いど端について");

    // The administrator is a fact — name and handle stay verbatim.
    expect(screen.getAllByRole("heading", { level: 2, name: "samuido" })[0]).toBeTruthy();
    expect(screen.getAllByRole("link", { name: /@361do_sleep/ })[0].getAttribute("href")).toBe(
      "https://x.com/361do_sleep",
    );
  });

  it("carries the GitHub site info and the folded /links list (spec §6.5)", () => {
    render(<AboutPage />);

    // Site-info section rows (GitHub / Issues / guide).
    expect(screen.getAllByRole("link", { name: /GitHubリポジトリ/ })[0].getAttribute("href")).toBe(
      "https://github.com/ido-bata/ido-bata.github.io",
    );
    expect(
      screen.getAllByRole("link", { name: /コントリビューションガイド/ })[0].getAttribute("href"),
    ).toBe("https://github.com/ido-bata/ido-bata.github.io/blob/main/CONTRIBUTING.md");

    // External links folded in from /links, each with its purpose line.
    expect(screen.getByRole("link", { name: /ty-plus 公式サイト/ }).getAttribute("href")).toBe(
      "https://ty-plus-web.rebuild-up-up.workers.dev/",
    );

    // Join lead points at /welcome (one CTA — the header owns the button).
    expect(screen.getByRole("link", { name: "初めての方へ" }).getAttribute("href")).toBe(
      "/welcome",
    );
  });
});
