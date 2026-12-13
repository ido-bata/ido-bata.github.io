/**
 * Runtime env contract for the member BFF (ADR-0004 / issue #33).
 *
 * Naming follows the site-side conventions (`src/lib/member-auth/env.ts`):
 * origins must be `https://` (loopback `http://` allowed for local dev),
 * anything else parses as "unconfigured". Secrets (client secret) are read
 * ONLY from runtime env — never from code, config files or logs; in
 * production they go into Workers secrets (`wrangler secret put`).
 *
 * Exact contract (all optional unless noted):
 *
 * | Env var                       | Meaning                                    | Default                          |
 * | ----------------------------- | ------------------------------------------ | -------------------------------- |
 * | MEMBER_SITE_ORIGIN            | Site origin (CORS/CSRF allowlist, callback redirect target). REQUIRED for the BFF to start. | — |
 * | DISCORD_CLIENT_ID             | OAuth app client id                        | unset → Discord provider not constructed (endpoints safely disabled) |
 * | DISCORD_CLIENT_SECRET         | OAuth app client secret (runtime secret)   | unset → provider not constructed |
 * | DISCORD_GUILD_ID              | Guild whose membership grants access       | unset → provider not constructed |
 * | MEMBER_REQUIRED_ROLE_ID       | Role required in the guild (optional)      | unset → plain membership is enough |
 * | MEMBER_REDIRECT_URI           | Registered OAuth redirect URI              | `https://<BFF host>/api/auth/callback/discord` must be registered explicitly — derive via MEMBER_BFF_ORIGIN when unset |
 * | MEMBER_BFF_ORIGIN             | BFF origin (own-origin CSRF allowlist, redirect_uri derivation) | unset |
 * | MEMBER_SESSION_TTL_SECONDS    | Server session lifetime                    | 86400 (24 h)                     |
 * | MEMBER_API_TOKEN_TTL_SECONDS  | Short-lived bearer token lifetime          | 600 (10 min)                     |
 * | MEMBER_LOGIN_CODE_TTL_SECONDS | One-time login code lifetime               | 60                               |
 * | MEMBER_OAUTH_STATE_TTL_SECONDS| OAuth state lifetime                       | 600 (10 min)                     |
 * | MEMBER_COOKIE_SECURE          | `Secure` attribute (`false` only for loopback dev) | true                     |
 * | MEMBER_COOKIE_NAME            | Session cookie name                        | `ido-bata.member-session`        |
 */

import { createMemberApp } from "./app";
import type { MemberAppConfig } from "./app";
import type { Hono } from "hono";
import { createDiscordOAuthProvider } from "./discord-provider";
import { createFakeOAuthProvider } from "./fake-provider";
import {
  InMemoryMemberSessionStore,
  InMemoryOAuthStateStore,
  InMemorySessionCredentials,
} from "./session-store";
import type { OAuthProvider } from "./ports";

/** Site-side origin rule (`parseMemberApiBase` twin): https or loopback http. */
export function parseHttpsOrLoopbackOrigin(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const trimmed = raw.trim();
  if (trimmed.startsWith("https://") && trimmed.length > "https://".length) {
    return trimmed.endsWith("/") ? trimmed.slice(0, -1) : trimmed;
  }
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/)?$/.test(trimmed)) {
    return trimmed.endsWith("/") ? trimmed.slice(0, -1) : trimmed;
  }
  return undefined;
}

function parsePositiveInt(raw: unknown, fallback: number): number {
  if (typeof raw !== "string" || raw.trim() === "") return fallback;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export type MemberEnv = Record<string, string | undefined>;

export type MemberRuntimeConfig = MemberAppConfig & {
  discordClientId: string | undefined;
  discordClientSecret: string | undefined;
  discordGuildId: string | undefined;
  requiredRoleId: string | undefined;
  redirectUri: string | undefined;
};

export const DEFAULT_COOKIE_NAME = "ido-bata.member-session";

/** Parse the runtime env into a validated config. Throws when unusable. */
export function parseMemberEnv(
  env: MemberEnv,
  defaults: Partial<Pick<MemberRuntimeConfig, "cookieSecure" | "bffOrigin">> = {},
): MemberRuntimeConfig {
  const siteOrigin = parseHttpsOrLoopbackOrigin(env.MEMBER_SITE_ORIGIN);
  if (!siteOrigin) {
    throw new Error(
      "MEMBER_SITE_ORIGIN is required (https origin, or loopback http for local dev): the BFF cannot bind CORS/CSRF/redirect targets without it.",
    );
  }
  const bffOrigin = parseHttpsOrLoopbackOrigin(env.MEMBER_BFF_ORIGIN) ?? defaults.bffOrigin;
  const redirectUri = parseHttpsOrLoopbackOrigin(env.MEMBER_REDIRECT_URI);
  const derivedRedirectUri =
    redirectUri ?? (bffOrigin ? `${bffOrigin}/api/auth/callback/discord` : undefined);

  return {
    siteOrigin,
    bffOrigin,
    cookieName: env.MEMBER_COOKIE_NAME?.trim() || DEFAULT_COOKIE_NAME,
    cookieSecure:
      defaults.cookieSecure ?? env.MEMBER_COOKIE_SECURE?.trim().toLowerCase() !== "false",
    sessionTtlSeconds: parsePositiveInt(env.MEMBER_SESSION_TTL_SECONDS, 86_400),
    apiTokenTtlSeconds: parsePositiveInt(env.MEMBER_API_TOKEN_TTL_SECONDS, 600),
    loginCodeTtlSeconds: parsePositiveInt(env.MEMBER_LOGIN_CODE_TTL_SECONDS, 60),
    stateTtlSeconds: parsePositiveInt(env.MEMBER_OAUTH_STATE_TTL_SECONDS, 600),
    discordClientId: env.DISCORD_CLIENT_ID?.trim() || undefined,
    discordClientSecret: env.DISCORD_CLIENT_SECRET?.trim() || undefined,
    discordGuildId: env.DISCORD_GUILD_ID?.trim() || undefined,
    requiredRoleId: env.MEMBER_REQUIRED_ROLE_ID?.trim() || undefined,
    // redirect_uri must exactly match the OAuth app registration; it is
    // explicit env or derived from MEMBER_BFF_ORIGIN, never request-derived.
    redirectUri: derivedRedirectUri,
  };
}

export type MemberAppFromEnv = {
  app: Hono;
  /** "discord" = real provider wired; "disabled" = OAuth endpoints safely off. */
  mode: "discord" | "disabled";
};

/**
 * Wire the real-mode member BFF from runtime env. When any Discord env var
 * is unset, the real provider is NOT constructed and the OAuth endpoints
 * return 503 (site-side "未設定時は完全無効" contract). Never throws for a
 * merely-unconfigured provider; throws only for an unusable site origin.
 */
export function createMemberAppFromEnv(
  env: MemberEnv,
  overrides: { provider?: OAuthProvider | undefined; cookieSecure?: boolean } = {},
): MemberAppFromEnv {
  const config = parseMemberEnv(env, { cookieSecure: overrides.cookieSecure });
  const { discordClientId, discordClientSecret, discordGuildId, requiredRoleId, redirectUri } =
    config;

  const provider: OAuthProvider | undefined =
    overrides.provider ??
    (discordClientId && discordClientSecret && discordGuildId && redirectUri
      ? createDiscordOAuthProvider({
          clientId: discordClientId,
          clientSecret: discordClientSecret,
          redirectUri,
          guildId: discordGuildId,
          requiredRoleId,
        })
      : undefined);

  const sessions = new InMemoryMemberSessionStore({
    now: () => Date.now(),
    ttlSeconds: config.sessionTtlSeconds,
  });
  const states = new InMemoryOAuthStateStore({
    now: () => Date.now(),
    ttlSeconds: config.stateTtlSeconds,
  });
  const credentials = new InMemorySessionCredentials({ now: () => Date.now() });

  return {
    app: createMemberApp({ provider, sessions, states, credentials, config }),
    mode: provider ? "discord" : "disabled",
  };
}

/** Re-exported so dev tooling builds its config through the same parser. */
export { createFakeOAuthProvider };
