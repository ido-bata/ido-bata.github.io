/**
 * Discord OAuth2 provider adapter (ADR-0004 / issue #33).
 *
 * Shaped against the documented Discord OAuth2 / API surface:
 * - Authorize: GET https://discord.com/oauth2/authorize
 *     (response_type=code, scopes: identify + guilds.members.read)
 * - Token:     POST https://discord.com/api/oauth2/token
 *     (application/x-www-form-urlencoded, grant_type=authorization_code)
 * - Identity:  GET https://discord.com/api/v10/users/@me
 * - Membership/role:
 *     GET https://discord.com/api/v10/users/@me/guilds/{guild.id}/member
 *     with the USER access token (scope `guilds.members.read`). ADR-0004's
 *     original draft assumed a bot token for this lookup; the user-token
 *     endpoint removes the need to register/operate a bot, so the adapter
 *     uses it and the bot-token variant stays an optional future change.
 *
 * `fetchImpl` is injectable: tests and local runs NEVER construct this
 * adapter with real credentials (see `createMemberAppFromEnv` — when the
 * Discord env is unset the adapter is not constructed at all, and
 * `dev.ts` wires a FAKE provider instead).
 */

import { OAuthProviderError } from "./ports";
import type { GuildMembership, OAuthIdentity, OAuthProvider } from "./ports";

export const DISCORD_AUTHORIZE_URL = "https://discord.com/oauth2/authorize";
export const DISCORD_TOKEN_URL = "https://discord.com/api/oauth2/token";
export const DISCORD_API_BASE = "https://discord.com/api/v10";
export const DISCORD_SCOPES = ["identify", "guilds.members.read"] as const;

export type DiscordProviderConfig = {
  clientId: string;
  /** Runtime secret — never logged, never persisted in code/config files. */
  clientSecret: string;
  /** Must match the OAuth app's registered redirect URI exactly. */
  redirectUri: string;
  guildId: string;
  /** When set, the user must hold this role in the guild. */
  requiredRoleId?: string | undefined;
  authorizeBaseUrl?: string | undefined;
  apiBaseUrl?: string | undefined;
  /** Injectable for tests / offline verification. */
  fetchImpl?: typeof fetch | undefined;
};

export function createDiscordOAuthProvider(config: DiscordProviderConfig): OAuthProvider {
  const fetchImpl = config.fetchImpl ?? fetch;
  const authorizeBaseUrl = config.authorizeBaseUrl ?? DISCORD_AUTHORIZE_URL;
  const apiBaseUrl = config.apiBaseUrl ?? DISCORD_API_BASE;

  return {
    createAuthorizeUrl(state: string): string {
      const url = new URL(authorizeBaseUrl);
      url.searchParams.set("client_id", config.clientId);
      url.searchParams.set("redirect_uri", config.redirectUri);
      url.searchParams.set("response_type", "code");
      url.searchParams.set("scope", DISCORD_SCOPES.join(" "));
      url.searchParams.set("state", state);
      // Discord-side prompt=none would break the first login; leave unset.
      return url.toString();
    },

    async exchangeCode(code: string): Promise<{ accessToken: string }> {
      const body = new URLSearchParams({
        client_id: config.clientId,
        client_secret: config.clientSecret,
        grant_type: "authorization_code",
        code,
        redirect_uri: config.redirectUri,
      });
      let response: Response;
      try {
        response = await fetchImpl(`${apiBaseUrl.replace(/\/v\d+$/, "")}/oauth2/token`, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: body.toString(),
        });
      } catch (cause) {
        throw new OAuthProviderError(`Discord token endpoint unreachable: ${String(cause)}`);
      }
      if (!response.ok) {
        throw new OAuthProviderError(`Discord token exchange failed (${response.status})`);
      }
      const payload = (await response.json()) as { access_token?: unknown };
      if (typeof payload.access_token !== "string" || payload.access_token.length === 0) {
        throw new OAuthProviderError("Discord token exchange returned no access_token");
      }
      return { accessToken: payload.access_token };
    },

    async getIdentity(accessToken: string): Promise<OAuthIdentity> {
      let response: Response;
      try {
        response = await fetchImpl(`${apiBaseUrl}/users/@me`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
      } catch (cause) {
        throw new OAuthProviderError(`Discord users/@me unreachable: ${String(cause)}`);
      }
      if (!response.ok) {
        throw new OAuthProviderError(`Discord identity lookup failed (${response.status})`);
      }
      const user = (await response.json()) as {
        id?: unknown;
        global_name?: unknown;
        username?: unknown;
      };
      if (typeof user.id !== "string" || user.id.length === 0) {
        throw new OAuthProviderError("Discord identity payload has no user id");
      }
      // global_name is nullable on Discord; fall back to username.
      const displayName =
        typeof user.global_name === "string" && user.global_name.length > 0
          ? user.global_name
          : typeof user.username === "string" && user.username.length > 0
            ? user.username
            : user.id;
      return { subject: user.id, displayName };
    },

    // `subject` is unused by the user-token endpoint (the member lookup is
    // self-scoped to the authenticated user); a bot-token variant would
    // consume it against the port signature.
    async checkGuildMembership(accessToken: string): Promise<GuildMembership> {
      const url = `${apiBaseUrl}/users/@me/guilds/${encodeURIComponent(config.guildId)}/member`;
      let response: Response;
      try {
        response = await fetchImpl(url, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
      } catch (cause) {
        throw new OAuthProviderError(`Discord guild member lookup unreachable: ${String(cause)}`);
      }
      if (response.status === 404) {
        // Not a member of the guild: deterministic denial, not an error.
        return { isMember: false, hasRequiredRole: false };
      }
      if (!response.ok) {
        throw new OAuthProviderError(
          `Discord guild member lookup failed (${response.status}); membership cannot be verified`,
        );
      }
      const member = (await response.json()) as { roles?: unknown };
      const roles = Array.isArray(member.roles)
        ? member.roles.filter((role): role is string => typeof role === "string")
        : [];
      const hasRequiredRole = config.requiredRoleId ? roles.includes(config.requiredRoleId) : true;
      return { isMember: true, hasRequiredRole };
    },
  };
}
