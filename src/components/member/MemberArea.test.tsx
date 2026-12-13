/**
 * Tests for the MemberArea gate (ADR-0004 / issue #33).
 *
 * Key invariants:
 * - Unconfigured (`NEXT_PUBLIC_MEMBER_API_BASE` unset): renders NOTHING,
 *   issues ZERO network calls, zero third-party UI — inert by default.
 * - Configured: member-only data is rendered exclusively through
 *   `renderMember`, and only after the BFF confirms a session; the
 *   prerendered/pre-check state renders nothing.
 * - Member data never appears in the DOM without a session (authz
 *   boundary); all member payloads here are test fixtures.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, waitFor } from "@testing-library/react";
import { createElement, type ComponentType, type ReactNode } from "react";

import { MEMBER_SESSION_STORAGE_KEY, type MemberSessionView } from "@/lib/member-auth";

const BASE = "https://members.example.com";

const SESSION: MemberSessionView = {
  subject: "member-1",
  displayName: "Member Fixture",
  expiresAt: Date.now() + 3_600_000,
};

const CONTENT_FIXTURE = { title: "限定コンテンツ fixture", body: "fixture の本文" };

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function renderMemberFixture(data: unknown): ReactNode {
  return createElement("p", { "data-testid": "member-content" }, JSON.stringify(data));
}

type MemberAreaComponent = ComponentType<{
  contentPath: string;
  renderMember: (data: unknown) => ReactNode;
  loginLabel?: string;
  logoutLabel?: string;
}>;

/**
 * Re-import the component under a specific env configuration —
 * `MEMBER_API_BASE` is evaluated at module load (build-time contract).
 */
async function setup(envBase: string | undefined) {
  vi.resetModules();
  if (envBase === undefined) {
    vi.unstubAllEnvs();
  } else {
    vi.stubEnv("NEXT_PUBLIC_MEMBER_API_BASE", envBase);
  }
  const fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  const { MemberArea } = await import("./MemberArea");
  return { MemberArea, fetchMock };
}

function renderMemberArea(MemberArea: MemberAreaComponent) {
  const renderMember = vi.fn(renderMemberFixture);
  const view = render(
    createElement(MemberArea, {
      contentPath: "/api/members/content",
      renderMember,
    }),
  );
  return { ...view, renderMember };
}

beforeEach(() => {
  window.sessionStorage.clear();
});

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  window.sessionStorage.clear();
});

describe("MemberArea — inert when unconfigured", () => {
  it("renders nothing, fetches nothing, and invokes no member renderer", async () => {
    const { MemberArea, fetchMock } = await setup(undefined);
    const { container, renderMember } = renderMemberArea(MemberArea);

    expect(container.innerHTML).toBe("");

    // Give pending effects/promises a full macrotask to misbehave.
    await new Promise((resolve) => setTimeout(resolve, 0));
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(fetchMock).not.toHaveBeenCalled();
    expect(renderMember).not.toHaveBeenCalled();
    expect(container.innerHTML).toBe("");
    // No login prompt, no member marker anywhere in the tree.
    expect(container.querySelector("button")).toBeNull();
    expect(container.textContent).not.toContain("メンバー");
  });

  it("renders nothing even when a stale session view is cached", async () => {
    window.sessionStorage.setItem(MEMBER_SESSION_STORAGE_KEY, JSON.stringify(SESSION));
    const { MemberArea, fetchMock } = await setup(undefined);
    const { container } = renderMemberArea(MemberArea);

    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(container.innerHTML).toBe("");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("MemberArea — configured BFF origin", () => {
  it("renders member content only after the session check succeeds", async () => {
    const { MemberArea, fetchMock } = await setup(BASE);
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ session: SESSION }))
      .mockResolvedValueOnce(jsonResponse(CONTENT_FIXTURE));

    const { container, renderMember } = renderMemberArea(MemberArea);

    // Pre-check state (and the whole prerendered static HTML) is empty.
    expect(container.querySelector("[data-testid='member-content']")).toBeNull();

    const content = await waitFor(() => {
      const node = container.querySelector("[data-testid='member-content']");
      expect(node).not.toBeNull();
      return node!;
    });
    expect(content.textContent).toContain(JSON.stringify(CONTENT_FIXTURE));
    // renderMember is only ever invoked with the guarded fixture data.
    for (const call of renderMember.mock.calls) {
      expect(call[0]).toEqual(CONTENT_FIXTURE);
    }

    // Session check went to the BFF with credentials included.
    const [sessionUrl, sessionInit] = fetchMock.mock.calls[0];
    expect(sessionUrl).toBe(`${BASE}/api/auth/session`);
    expect((sessionInit as RequestInit).credentials).toBe("include");
    // Member content came from the BFF at runtime, never from props.
    const [contentUrl] = fetchMock.mock.calls[1];
    expect(contentUrl).toBe(`${BASE}/api/members/content`);
  });

  it("caches the confirmed session view for subsequent mounts", async () => {
    const { MemberArea, fetchMock } = await setup(BASE);
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ session: SESSION }))
      .mockResolvedValueOnce(jsonResponse(CONTENT_FIXTURE));
    renderMemberArea(MemberArea);
    await waitFor(() =>
      expect(window.sessionStorage.getItem(MEMBER_SESSION_STORAGE_KEY)).not.toBeNull(),
    );
    expect(JSON.parse(window.sessionStorage.getItem(MEMBER_SESSION_STORAGE_KEY)!)).toEqual(SESSION);
  });

  it("renders the login prompt without a session and never requests member content", async () => {
    const { MemberArea, fetchMock } = await setup(BASE);
    fetchMock.mockResolvedValue(jsonResponse({ error: "unauthorized" }, 401));

    const { container, renderMember } = renderMemberArea(MemberArea);

    await waitFor(() => expect(container.querySelector("button")).not.toBeNull());
    expect(container.textContent).toContain("メンバー限定");
    expect(renderMember).not.toHaveBeenCalled();
    expect(container.textContent).not.toContain(JSON.stringify(CONTENT_FIXTURE));
    // Exactly one call: the session check. No member-content request.
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe(`${BASE}/api/auth/session`);
  });

  it("returns to the signed-out prompt when the BFF rejects the content fetch", async () => {
    const { MemberArea, fetchMock } = await setup(BASE);
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ session: SESSION }))
      .mockResolvedValue(jsonResponse({ error: "unauthorized" }, 401));

    const { container, renderMember } = renderMemberArea(MemberArea);

    // The session was valid, but the content request was rejected (session
    // revoked / expired between check and fetch): no member data is ever
    // shown and the prompt comes back.
    await waitFor(() => expect(container.querySelector("button")).not.toBeNull());
    expect(renderMember).not.toHaveBeenCalled();
    expect(container.textContent).not.toContain(JSON.stringify(CONTENT_FIXTURE));
    expect(window.sessionStorage.getItem(MEMBER_SESSION_STORAGE_KEY)).toBeNull();
  });

  it("treats an unreachable BFF as signed out without crashing", async () => {
    const { MemberArea, fetchMock } = await setup(BASE);
    fetchMock.mockRejectedValue(new TypeError("network down"));

    const { container, renderMember } = renderMemberArea(MemberArea);

    await waitFor(() => expect(container.querySelector("button")).not.toBeNull());
    expect(renderMember).not.toHaveBeenCalled();
  });

  it("signs out through the BFF and drops the cached session view", async () => {
    const { MemberArea, fetchMock } = await setup(BASE);
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ session: SESSION }))
      .mockResolvedValueOnce(jsonResponse(CONTENT_FIXTURE))
      .mockResolvedValue(new Response(null, { status: 204 }));

    const { container } = renderMemberArea(MemberArea);

    // Wait until signed in, then click sign-out.
    await waitFor(() =>
      expect(
        Array.from(container.querySelectorAll("button")).some((b) =>
          b.textContent?.includes("サインアウト"),
        ),
      ).toBe(true),
    );
    const logoutButton = Array.from(container.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("サインアウト"),
    )!;
    logoutButton.click();

    await waitFor(() =>
      expect(window.sessionStorage.getItem(MEMBER_SESSION_STORAGE_KEY)).toBeNull(),
    );
    await waitFor(() => expect(container.querySelector("button")).not.toBeNull());
    const [, logoutInit] = fetchMock.mock.calls.at(-1)!;
    expect(logoutInit?.method).toBe("POST");
    expect((logoutInit as RequestInit).credentials).toBe("include");
  });
});
