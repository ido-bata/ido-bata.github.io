/**
 * Session contract for the member-only features (ADR-0004 / issue #33).
 *
 * Boundary, per `docs/adr/0004-discord-oauth-member-features.md`:
 *
 * - OAuth secrets (Client ID/Secret, bot token) live ONLY in the
 *   Cloudflare Workers BFF. The static site never sees them.
 * - The BFF session is an HttpOnly + Secure + SameSite=Lax cookie holding
 *   an opaque session ID; the short-lived access token stays in Workers KV.
 *   JavaScript on this site CANNOT read the cookie.
 * - AMENDED (2026-12, issue #33 implementation): the site and BFF origins
 *   are cross-site in production, and third-party cookies must not be
 *   load-bearing (Safari ITP blocks them; Chrome 3PCD). The BFF additionally
 *   hands the page a SHORT-LIVED opaque API token via the session endpoint,
 *   used as `Authorization: Bearer …`. It carries no identity and no
 *   Discord data, lives only minutes, is revoked with the session, and is
 *   never placed inside a `MemberSessionView` (see `api-token.ts`).
 * - The site therefore works with a *view* of the BFF session: the BFF
 *   endpoint `GET /api/auth/session` returns a non-secret descriptor
 *   (opaque member id, display name, expiry) for a valid session and 401
 *   otherwise. No Discord access token, no refresh token and no raw member
 *   payload may ever cross the BFF/browser boundary (ADR-0004).
 */

/**
 * Non-secret client-side view of the BFF session, as returned by the BFF's
 * session endpoint. Deliberately tiny: an opaque identifier, a display
 * name for member-only UI, and the expiry the refresh logic acts on.
 * No access token, no refresh token, no Discord raw member payload, no
 * e-mail / guild data may ever be added to this type (ADR-0004).
 */
export type MemberSessionView = {
  /** Opaque BFF-side member identifier. Not a secret, but never logged. */
  subject: string;
  /** Display name shown inside member-only UI. */
  displayName: string;
  /** Epoch milliseconds at which the BFF session expires. */
  expiresAt: number;
};

/** The single storage key under which the session view is cached. */
export const MEMBER_SESSION_STORAGE_KEY = "ido-bata.member-session.v1";

/**
 * Validate an untrusted JSON payload (from the BFF or from storage) as a
 * `MemberSessionView`. Returns `undefined` for anything that does not
 * exactly match the shape — an invalid payload is treated as "no session"
 * and never partially surfaced.
 */
export function parseMemberSessionView(raw: unknown): MemberSessionView | undefined {
  if (typeof raw !== "object" || raw === null) return undefined;
  const candidate = raw as Record<string, unknown>;
  if (typeof candidate.subject !== "string" || candidate.subject.length === 0) return undefined;
  if (typeof candidate.displayName !== "string" || candidate.displayName.length === 0)
    return undefined;
  if (
    typeof candidate.expiresAt !== "number" ||
    !Number.isFinite(candidate.expiresAt) ||
    candidate.expiresAt <= 0
  ) {
    return undefined;
  }
  // Extra fields (e.g. anything that looks like a token) are dropped here:
  // the stored view must never carry more than the three fields above.
  return {
    subject: candidate.subject,
    displayName: candidate.displayName,
    expiresAt: candidate.expiresAt,
  };
}

/**
 * Whether the session view has passed its expiry. The BFF is the source of
 * truth (a revoked session stays rejected by `GET /api/auth/session`); this
 * local check is the fast path that prevents expired member UI from being
 * rendered between BFF checks.
 */
export function isSessionExpired(session: MemberSessionView, now: number = Date.now()): boolean {
  return session.expiresAt <= now;
}
