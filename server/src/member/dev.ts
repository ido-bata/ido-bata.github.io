/**
 * Local dev server for the member-auth BFF (issue #33): `bun run dev:member`.
 *
 * - Serves the BFF on http://localhost:8787 with the IN-MEMORY session
 *   store and a FAKE OAuth provider — clearly logged as FAKE / 非公開.
 *   NO real Discord call ever happens in this mode.
 * - If DISCORD_CLIENT_ID is set in the environment, the REAL provider is
 *   still not used here: dev always opts into the fake provider explicitly.
 *   The real provider is only constructed by `createMemberAppFromEnv` for a
 *   deployed runtime.
 *
 * The fake consent page (/_fake/oauth/authorize) lets the whole flow be
 * exercised by hand: login → fake consent → callback → session → content →
 * logout, all on localhost.
 */

import { createMemberApp } from "./app";
import type { MemberAppConfig } from "./app";
import { FAKE_AUTHORIZE_PATH, createFakeOAuthProvider } from "./fake-provider";
import { parseHttpsOrLoopbackOrigin } from "./env";
import {
  InMemoryMemberSessionStore,
  InMemoryOAuthStateStore,
  InMemorySessionCredentials,
} from "./session-store";

const PORT = 8787;
const SITE_ORIGIN =
  parseHttpsOrLoopbackOrigin(process.env.MEMBER_SITE_ORIGIN) ?? "http://localhost:3000";

const config: MemberAppConfig = {
  siteOrigin: SITE_ORIGIN,
  bffOrigin: `http://localhost:${PORT}`,
  cookieName: "ido-bata.member-session",
  // Loopback dev: Secure cookies on http://localhost are accepted by modern
  // browsers, but plain http makes them fragile — dev opts out explicitly.
  cookieSecure: false,
  sessionTtlSeconds: 86_400,
  apiTokenTtlSeconds: 600,
  loginCodeTtlSeconds: 60,
  stateTtlSeconds: 600,
};

const provider = createFakeOAuthProvider();
const app = createMemberApp({
  provider,
  sessions: new InMemoryMemberSessionStore({
    now: () => Date.now(),
    ttlSeconds: config.sessionTtlSeconds,
  }),
  states: new InMemoryOAuthStateStore({
    now: () => Date.now(),
    ttlSeconds: config.stateTtlSeconds,
  }),
  credentials: new InMemorySessionCredentials({ now: () => Date.now() }),
  config,
});

/**
 * FAKE consent page standing in for Discord's authorize screen. Visibly
 * marked FAKE / 非公開 so nobody mistakes it for a real provider round-trip.
 */
app.get(FAKE_AUTHORIZE_PATH, (c) => {
  const state = c.req.query("state") ?? "";
  return c.html(
    `<!doctype html>
<html lang="ja">
  <head><meta charset="utf-8"><title>FAKE OAuth provider — 非公開</title></head>
  <body style="font-family: sans-serif; max-width: 40rem; margin: 4rem auto;">
    <h1>FAKE OAuth provider（非公開・ローカル検証専用）</h1>
    <p>これは Discord ではありません。ローカル開発用のダミー認証画面です。実データ・実認証情報は一切含まれていません。</p>
    <p>State: <code>${state.replace(/[&<>"']/g, "")}</code></p>
    <p><a href="/api/auth/callback/discord?code=fake-code&amp;state=${encodeURIComponent(state)}">FAKE で承認して続行（fixture）</a></p>
  </body>
</html>`,
  );
});

console.log(
  [
    `member BFF (FAKE mode / 非公開) on http://localhost:${PORT}`,
    `  site origin (CORS/redirect): ${SITE_ORIGIN}`,
    "  OAuth provider: FAKE — Discord への通信は行われません (fixture identity)",
    "  session store: in-memory (process local)",
  ].join("\n"),
);

/** Minimal structural type for the Bun global (no @types/bun dependency). */
interface MinimalBunGlobal {
  readonly serve: (options: {
    port: number;
    hostname?: string;
    fetch: (request: Request) => Response | Promise<Response>;
  }) => { stop: (closeActiveConnections?: boolean) => void };
}

const bun = (globalThis as unknown as { Bun?: MinimalBunGlobal }).Bun;
if (bun === undefined) {
  console.error("[member-dev] this entry requires the Bun runtime (`bun run dev:member`)");
  process.exit(1);
}

bun.serve({ port: PORT, hostname: "127.0.0.1", fetch: (request) => app.fetch(request) });
