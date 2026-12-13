/**
 * Injectable ports for the member-auth BFF (ADR-0004 / issue #33).
 *
 * Every interaction with the outside world is an interface here. Tests and
 * local runs inject fakes (`server/src/member/fake-provider.ts`); production
 * wires `createDiscordOAuthProvider` + a persistent `MemberSessionStore`
 * (Workers KV) — see `server/src/member/env.ts` `createMemberAppFromEnv`.
 */

/** Resolved user identity from the OAuth provider (no raw profile payload). */
export type OAuthIdentity = {
  /** Opaque provider-side user id (used verbatim as the session subject). */
  subject: string;
  /** Display name shown in member UI. */
  displayName: string;
};

/** Guild membership / role verdict for the authenticated user. */
export type GuildMembership = {
  isMember: boolean;
  hasRequiredRole: boolean;
};

/** Failure thrown by provider adapters on unreachable/broken providers. */
export class OAuthProviderError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "OAuthProviderError";
  }
}

/**
 * OAuth provider port. The BFF owns state generation, the state store, and
 * the return_to binding; the provider port only knows how to talk to the
 * identity provider.
 */
export interface OAuthProvider {
  /**
   * Build the provider's authorization-start URL for this state. The state
   * value is generated and stored by the BFF (single-use, TTL) BEFORE this
   * call; the returned URL must carry it opaquely.
   */
  createAuthorizeUrl(state: string): string | Promise<string>;
  /** Exchange an authorization code for an access token (server-to-server). */
  exchangeCode(code: string): Promise<{ accessToken: string }>;
  /** Resolve the user identity for an access token. */
  getIdentity(accessToken: string): Promise<OAuthIdentity>;
  /** Guild membership / role check for the authenticated user. */
  checkGuildMembership(accessToken: string, subject: string): Promise<GuildMembership>;
}

/** A stored BFF session. `sessionId` is an opaque 256-bit random value. */
export type MemberSessionRecord = {
  sessionId: string;
  subject: string;
  displayName: string;
  /** Epoch ms; expired sessions are treated as absent by `get`. */
  expiresAt: number;
};

export type MaybePromise<T> = T | Promise<T>;

/**
 * Server-side session store port (create / get / delete with expiry).
 * The in-memory implementation (`server/src/member/session-store.ts`) backs
 * tests and local runs; production uses Workers KV.
 */
export interface MemberSessionStore {
  create(input: { subject: string; displayName: string }): MaybePromise<MemberSessionRecord>;
  /** Expired sessions MUST be reported as `undefined`, never returned. */
  get(sessionId: string): MaybePromise<MemberSessionRecord | undefined>;
  delete(sessionId: string): MaybePromise<void>;
}

/** One OAuth state binding: where to land after the callback. */
export type OAuthStateRecord = {
  state: string;
  /** Sanitized, site-relative return path (never an absolute URL). */
  returnTo: string;
  /** Epoch ms after which the state is no longer consumable. */
  expiresAt: number;
};

/**
 * OAuth state store port. `consume` must be atomic and single-use: a
 * returned record is consumed, and any later consume of the same state
 * MUST return `undefined` (replay prevention). Expired states also return
 * `undefined`.
 */
export interface OAuthStateStore {
  create(input: { returnTo: string }): MaybePromise<OAuthStateRecord>;
  consume(state: string): MaybePromise<OAuthStateRecord | undefined>;
}
