/**
 * Site-side authorization guard for member-only data (ADR-0004 / issue #33).
 *
 * The BFF enforces authorization server-side: member-only payloads are only
 * served to a valid session. This guard is the client-side counterpart —
 * it decides WHICH data a member-only view may receive, and it fails closed:
 *
 * - Without an active session (absent or expired), `guardMemberData`
 *   returns `undefined` and the data must not reach any render path.
 * - `readMemberData` re-checks the session at read time, so a payload
 *   captured earlier cannot outlive its session.
 * - Failures are loud (`MemberDataGuardError`): silently rendering member
 *   data without a session would mean the "member-only" boundary regressed.
 */

import { isSessionExpired, type MemberSessionView } from "./types";

/** Branded payload wrapper: only constructible through `guardMemberData`. */
export type MemberData<T> = {
  readonly data: T;
  readonly session: MemberSessionView;
};

export const MEMBER_DATA_GUARD_ERROR = "MemberDataGuardError";

export class MemberDataGuardError extends Error {
  constructor(message: string) {
    super(message);
    this.name = MEMBER_DATA_GUARD_ERROR;
  }
}

/**
 * The only way member-only data may be handed to a member-only view:
 * wrap it with the session it was authorized for. Returns `undefined`
 * when there is no active session — the caller must render nothing
 * member-shaped in that case.
 */
export function guardMemberData<T>(
  data: T,
  session: MemberSessionView | undefined,
  now: number = Date.now(),
): MemberData<T> | undefined {
  if (!session) return undefined;
  if (isSessionExpired(session, now)) return undefined;
  return { data, session };
}

/**
 * Read member data back for rendering. Re-validates the session at read
 * time (defense against a payload cached across expiry / sign-out) and
 * throws `MemberDataGuardError` when a payload exists but its session is
 * no longer active.
 */
export function readMemberData<T>(
  payload: MemberData<T> | undefined,
  session: MemberSessionView | undefined,
  now: number = Date.now(),
): T | undefined {
  if (!payload) return undefined;
  if (!session || isSessionExpired(session, now)) {
    throw new MemberDataGuardError("Member data read without an active member session.");
  }
  if (payload.session.subject !== session.subject) {
    throw new MemberDataGuardError("Member data payload does not match the active session.");
  }
  return payload.data;
}
