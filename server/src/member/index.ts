/**
 * Public surface of the member-auth BFF (issue #33). Dev server entry:
 * `bun run dev:member` → `server/src/member/dev.ts`.
 */
export { createMemberApp, LOGIN_CODE_PARAM, type MemberAppConfig } from "./app";
export { createMemberAppFromEnv, parseMemberEnv, DEFAULT_COOKIE_NAME } from "./env";
export {
  InMemoryMemberSessionStore,
  InMemoryOAuthStateStore,
  InMemorySessionCredentials,
  API_TOKEN_PREFIX,
  LOGIN_CODE_PREFIX,
} from "./session-store";
export { FAKE_AUTHORIZE_PATH, FAKE_IDENTITY, createFakeOAuthProvider } from "./fake-provider";
export { MEMBER_CONTENT_FIXTURE } from "./fixture";
export type {
  GuildMembership,
  MemberSessionRecord,
  OAuthIdentity,
  OAuthProvider,
  OAuthStateRecord,
  OAuthStateStore,
} from "./ports";
