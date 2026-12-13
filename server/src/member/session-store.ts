/**
 * In-memory implementations of the member BFF session stores (issue #33).
 *
 * - `InMemoryMemberSessionStore`: the `MemberSessionStore` port backed by a
 *   Map. Used by tests and `dev.ts`; production swaps in a Workers KV
 * implementation of the same port.
 * - `InMemorySessionCredentials`: short-lived bearer credentials derived
 * from a session — the API tokens handed to the static site and the
 * one-time login hand-off codes appended to the callback redirect.
 *
 * Token model (ADR-0004, amended): the HttpOnly cookie is BFF-first-party
 * only; API calls from the static site authenticate with `Authorization:
 * Bearer mapi_…`. Tokens are opaque, short-lived (default 10 min), tied to
 * a live session, and revoked with the session on logout. One-time login
 * codes (`mboot_…`, default 60 s) bridge the OAuth callback redirect to
 * the first session-endpoint call without depending on third-party cookies.
 */

import { randomToken } from "../lib/random";
import type {
  MemberSessionRecord,
  MemberSessionStore,
  OAuthStateRecord,
  OAuthStateStore,
} from "./ports";

export const API_TOKEN_PREFIX = "mapi";
export const LOGIN_CODE_PREFIX = "mboot";

export type InMemoryStoreOptions = {
  now: () => number;
  generateId?: () => string;
};

/** In-memory `MemberSessionStore` with lazy expiry checks. */
export class InMemoryMemberSessionStore implements MemberSessionStore {
  private readonly sessions = new Map<string, MemberSessionRecord>();
  private readonly now: () => number;
  private readonly ttlSeconds: number;
  private readonly generateId: () => string;

  constructor(options: InMemoryStoreOptions & { ttlSeconds: number }) {
    this.now = options.now;
    this.ttlSeconds = options.ttlSeconds;
    this.generateId = options.generateId ?? (() => randomToken("sess"));
  }

  create(input: { subject: string; displayName: string }): MemberSessionRecord {
    const record: MemberSessionRecord = {
      sessionId: this.generateId(),
      subject: input.subject,
      displayName: input.displayName,
      expiresAt: this.now() + this.ttlSeconds * 1000,
    };
    this.sessions.set(record.sessionId, record);
    return record;
  }

  get(sessionId: string): MemberSessionRecord | undefined {
    const record = this.sessions.get(sessionId);
    if (!record) return undefined;
    if (record.expiresAt <= this.now()) {
      this.sessions.delete(sessionId);
      return undefined;
    }
    return record;
  }

  delete(sessionId: string): void {
    this.sessions.delete(sessionId);
  }
}

export type ApiTokenRecord = { token: string; sessionId: string; expiresAt: number };
export type LoginCodeRecord = { code: string; sessionId: string; expiresAt: number };

/**
 * Short-lived bearer credentials tied to live sessions. Not part of the
 * `MemberSessionStore` port: a KV-backed production store would persist
 * these alongside sessions, but the shape is an implementation detail.
 */
export class InMemorySessionCredentials {
  private readonly apiTokens = new Map<string, ApiTokenRecord>();
  private readonly loginCodes = new Map<string, LoginCodeRecord>();
  private readonly now: () => number;

  constructor(options: InMemoryStoreOptions) {
    this.now = options.now;
  }

  /** Mint a fresh API token for a live session (previous ones keep their own TTL). */
  issueApiToken(sessionId: string, ttlSeconds: number): ApiTokenRecord {
    const record: ApiTokenRecord = {
      token: randomToken(API_TOKEN_PREFIX),
      sessionId,
      expiresAt: this.now() + ttlSeconds * 1000,
    };
    this.apiTokens.set(record.token, record);
    return record;
  }

  getApiToken(token: string): ApiTokenRecord | undefined {
    const record = this.apiTokens.get(token);
    if (!record) return undefined;
    if (record.expiresAt <= this.now()) {
      this.apiTokens.delete(token);
      return undefined;
    }
    return record;
  }

  /** Single-use login hand-off code; consumed on first read. */
  createLoginCode(sessionId: string, ttlSeconds: number): LoginCodeRecord {
    const record: LoginCodeRecord = {
      code: randomToken(LOGIN_CODE_PREFIX),
      sessionId,
      expiresAt: this.now() + ttlSeconds * 1000,
    };
    this.loginCodes.set(record.code, record);
    return record;
  }

  consumeLoginCode(code: string): LoginCodeRecord | undefined {
    const record = this.loginCodes.get(code);
    if (!record) return undefined;
    this.loginCodes.delete(code);
    if (record.expiresAt <= this.now()) return undefined;
    return record;
  }

  /** Revoke every credential derived from a session (logout). */
  deleteAllForSession(sessionId: string): void {
    for (const [token, record] of this.apiTokens) {
      if (record.sessionId === sessionId) this.apiTokens.delete(token);
    }
    for (const [code, record] of this.loginCodes) {
      if (record.sessionId === sessionId) this.loginCodes.delete(code);
    }
  }
}

/** In-memory `OAuthStateStore` with expiry + single-use (replay-proof) consume. */
export class InMemoryOAuthStateStore implements OAuthStateStore {
  private readonly states = new Map<string, OAuthStateRecord>();
  private readonly now: () => number;
  private readonly ttlSeconds: number;
  private readonly generateId: () => string;

  constructor(options: InMemoryStoreOptions & { ttlSeconds: number }) {
    this.now = options.now;
    this.ttlSeconds = options.ttlSeconds;
    this.generateId = options.generateId ?? (() => randomToken("st"));
  }

  create(input: { returnTo: string }): OAuthStateRecord {
    const record: OAuthStateRecord = {
      state: this.generateId(),
      returnTo: input.returnTo,
      expiresAt: this.now() + this.ttlSeconds * 1000,
    };
    this.states.set(record.state, record);
    return record;
  }

  consume(state: string): OAuthStateRecord | undefined {
    const record = this.states.get(state);
    if (!record) return undefined;
    // Single-use: remove on first consume regardless of validity, so a
    // replayed callback can never succeed with the same state value.
    this.states.delete(state);
    if (record.expiresAt <= this.now()) return undefined;
    return record;
  }
}
