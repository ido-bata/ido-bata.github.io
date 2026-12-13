/**
 * FAKE OAuth provider for local runs and tests (issue #33).
 *
 * NEVER used with real credentials and NEVER talks to Discord: it answers
 * everything locally, logs nothing sensitive, and marks every identity it
 * hands out as fixture data. `dev.ts` wires this provider and also serves
 * the matching `/_fake/oauth/authorize` consent page so the whole
 * login → callback → session → content → logout round-trip is clickable on
 * localhost without any OAuth app registration.
 */

import type { GuildMembership, OAuthIdentity, OAuthProvider } from "./ports";

export const FAKE_AUTHORIZE_PATH = "/_fake/oauth/authorize";
export const FAKE_IDENTITY: OAuthIdentity = {
  subject: "fake-member-0001",
  displayName: "FAKE メンバー (fixture)",
};
export const FAKE_GUILD_MEMBERSHIP: GuildMembership = {
  isMember: true,
  hasRequiredRole: true,
};

export type FakeProviderOptions = {
  identity?: OAuthIdentity | undefined;
  membership?: GuildMembership | undefined;
};

export function createFakeOAuthProvider(options: FakeProviderOptions = {}): OAuthProvider {
  const identity = options.identity ?? FAKE_IDENTITY;
  const membership = options.membership ?? FAKE_GUILD_MEMBERSHIP;
  return {
    createAuthorizeUrl(state: string): string {
      // Relative URL: resolves against the serving BFF origin (dev server
      // hosts the fake consent page at FAKE_AUTHORIZE_PATH).
      return `${FAKE_AUTHORIZE_PATH}?state=${encodeURIComponent(state)}`;
    },
    async exchangeCode(): Promise<{ accessToken: string }> {
      // Any code is accepted; there is no real provider behind it.
      return { accessToken: "fake-access-token (fixture, non-secret)" };
    },
    async getIdentity(): Promise<OAuthIdentity> {
      return { ...identity };
    },
    async checkGuildMembership(): Promise<GuildMembership> {
      return { ...membership };
    },
  };
}
