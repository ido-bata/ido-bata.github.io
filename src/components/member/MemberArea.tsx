"use client";

/**
 * Reusable gate for member-only content (ADR-0004 / issue #33).
 *
 * ## Mounting point
 *
 * NOT mounted anywhere yet. The intended mounting point is a members-only
 * page, e.g. `src/app/(site)/members/page.tsx`. Because `renderMember` is a
 * function (not serializable across the RSC boundary), it must be supplied
 * from a client component — mount this from a `"use client"` section:
 *
 * ```tsx
 * // src/app/(site)/members/MembersClient.tsx  ("use client")
 * <MemberArea
 *   contentPath="/api/members/content"
 *   renderMember={(data) => <MemberContent data={data} />}
 * />
 * ```
 *
 * ## Contract
 *
 * - `NEXT_PUBLIC_MEMBER_API_BASE` unset (build without the approved BFF
 *   origin): renders NOTHING — not even a login prompt — performs zero
 *   network calls, and produces zero third-party UI. Inert by default.
 * - Static export (`output: "export"`): the prerendered HTML contains no
 *   member state at all. Everything below renders only after the
 *   client-side session check completes, so no member-only information is
 *   ever baked into `out/` (ADR-0004: 「静的 export には限定情報を焼き込まない」).
 * - Member-only DATA is never passed as props/children (it would end up
 *   in the static bundle). It arrives at runtime from the BFF via
 *   `fetchMemberContent`, which refuses to issue a request without an
 *   active session (see `src/lib/member-auth/guard.ts`), and it reaches
 *   the DOM only through `renderMember`, called exclusively with data
 *   fetched behind that guard.
 * - OAuth flow: this component only sends the browser to the BFF login
 *   endpoint with a sanitized `return_to`. State, redirect_uri and all
 *   secrets are BFF-owned; the Discord callback sets an HttpOnly cookie
 *   on the BFF origin, invisible to this site.
 */

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";

import { css } from "@/styled-system/css";

import {
  MEMBER_API_BASE,
  createMemberApiClient,
  type MemberApiClient,
  type MemberContentOutcome,
  type MemberSessionView,
  type SessionOutcome,
} from "@/lib/member-auth";

export type MemberAreaProps = {
  /**
   * BFF-relative path (starting with `/`) that serves the member-only
   * JSON payload, e.g. `"/api/members/content"`.
   */
  contentPath: string;
  /**
   * Renders the member-only payload. Invoked ONLY with data fetched from
   * the BFF while an active session existed — never with fixture data,
   * never without a session.
   */
  renderMember: (data: unknown) => ReactNode;
  /** Label for the sign-in prompt (BFF login via Discord OAuth). */
  loginLabel?: string;
  /** Label for the sign-out button. */
  logoutLabel?: string;
};

type AreaStatus = "checking" | "signedIn" | "signedOut";

const NOTE_STYLE = css({
  fontSize: "sm",
  color: "fg.muted",
});

const WRAPPER_STYLE = css({
  display: "flex",
  flexDirection: "column",
  gap: "3",
});

/**
 * Client component. Renders member-only content only when the BFF
 * confirms a valid session; renders nothing (null) before that check
 * completes — including the entire prerendered static HTML.
 */
export function MemberArea({
  contentPath,
  renderMember,
  loginLabel = "メンバーとしてサインイン",
  logoutLabel = "サインアウト",
}: MemberAreaProps) {
  const apiBase = MEMBER_API_BASE;

  const [status, setStatus] = useState<AreaStatus>("checking");
  const [session, setSession] = useState<MemberSessionView | undefined>(undefined);
  const [content, setContent] = useState<unknown>(undefined);
  const [contentFailed, setContentFailed] = useState(false);

  // Stable client identity: MEMBER_API_BASE is a build-time constant, so
  // the memo never invalidates and the session-check effect runs once.
  const client: MemberApiClient | null = useMemo(
    () => (apiBase ? createMemberApiClient({ baseUrl: apiBase }) : null),
    [apiBase],
  );

  // Session check / refresh. Zero effect (and zero renders) when the BFF
  // origin is unconfigured — the inert branch below returns before this.
  useEffect(() => {
    if (!client) return;
    let cancelled = false;
    client.getSession().then((outcome: SessionOutcome) => {
      if (cancelled) return;
      if (outcome.kind === "authenticated") {
        setSession(outcome.session);
        setStatus("signedIn");
      } else {
        setSession(undefined);
        setStatus("signedOut");
      }
    });
    return () => {
      cancelled = true;
    };
  }, [client]);

  // Member-only content fetch. Runs only while a session exists; the
  // client's guard refuses to issue the request otherwise.
  useEffect(() => {
    if (!client || status !== "signedIn" || !session) return;
    let cancelled = false;
    client.fetchMemberContent(contentPath, session).then((outcome: MemberContentOutcome) => {
      if (cancelled) return;
      if (outcome.kind === "ok") {
        setContent(outcome.data);
        setContentFailed(false);
      } else if (outcome.kind === "unauthorized") {
        // Session expired / revoked between check and fetch: back to the
        // signed-out state (cached view was already cleared by the client).
        setSession(undefined);
        setStatus("signedOut");
        setContent(undefined);
      } else {
        setContentFailed(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [client, contentPath, session, status]);

  const handleLogin = useCallback(() => {
    if (!client) return;
    const currentPath = typeof window === "undefined" ? "/" : window.location.pathname;
    client.login(currentPath);
  }, [client]);

  const handleLogout = useCallback(() => {
    if (!client) return;
    client.logout("/").then(() => {
      setSession(undefined);
      setStatus("signedOut");
      setContent(undefined);
    });
  }, [client]);

  // INERT when unconfigured: no login prompt, no fetch, no third-party UI.
  if (!apiBase || !client) return null;

  // Prerendered / pre-check state: nothing, so the static export never
  // contains member-only UI (session truth lives at the BFF only).
  if (status === "checking") return null;

  if (status === "signedOut") {
    return (
      <div className={WRAPPER_STYLE}>
        <p className={NOTE_STYLE}>このコンテンツはメンバー限定です。</p>
        <button type="button" className={css({ cursor: "pointer" })} onClick={handleLogin}>
          {loginLabel}
        </button>
      </div>
    );
  }

  const memberData = content === undefined ? null : renderMember(content);

  return (
    <div className={WRAPPER_STYLE}>
      {memberData}
      {contentFailed ? (
        <p className={NOTE_STYLE} role="status">
          メンバー限定コンテンツの取得に失敗しました。時間をおいて再試行してください。
        </p>
      ) : null}
      <button type="button" className={css({ cursor: "pointer" })} onClick={handleLogout}>
        {logoutLabel}
      </button>
    </div>
  );
}
