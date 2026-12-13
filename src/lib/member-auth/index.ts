/**
 * Public surface of the site-side member authentication contract
 * (ADR-0004 / issue #33). The UI component lives at
 * `src/components/member/MemberArea.tsx`.
 */

export { MEMBER_API_BASE, parseMemberApiBase } from "./env";
export {
  MEMBER_SESSION_STORAGE_KEY,
  isSessionExpired,
  parseMemberSessionView,
  type MemberSessionView,
} from "./types";
export {
  clearStoredSession,
  loadStoredSession,
  saveSession,
  sessionLogMeta,
  type SessionStorageLike,
} from "./session-store";
export {
  MemberDataGuardError,
  MEMBER_DATA_GUARD_ERROR,
  guardMemberData,
  readMemberData,
  type MemberData,
} from "./guard";
export {
  BFF_CALLBACK_PATH,
  BFF_LOGIN_PATH,
  BFF_LOGOUT_PATH,
  BFF_SESSION_PATH,
  DEFAULT_RETURN_TO,
  LOGIN_CODE_PARAM,
  RETURN_TO_PARAM,
  buildLoginUrl,
  buildLogoutUrl,
  navigateToLogin,
  sanitizeReturnTo,
} from "./oauth-redirect";
export {
  MEMBER_API_TOKEN_STORAGE_KEY,
  clearStoredApiToken,
  isMemberApiTokenShape,
  loadStoredApiToken,
  saveApiToken,
} from "./api-token";
export {
  createMemberApiClient,
  type MemberApiClient,
  type MemberApiClientOptions,
  type MemberContentOutcome,
  type MemberFetch,
  type SessionOutcome,
} from "./api-client";
