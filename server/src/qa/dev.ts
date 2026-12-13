/**
 * Local dev entry for the Q&A endpoint (issue #57): `bun run dev:qa`.
 *
 * Serves `createQaApp` on localhost:8788 over the small fixture index in
 * `server/fixtures/qa-index.json` (validated with the site's
 * `parseQaIndex`) — the live site is never fetched. The extractive
 * (no-LLM) provider is used unless `ANTHROPIC_API_KEY` is present in the
 * environment; with a key set the Anthropic provider would be
 * constructed, and any real call would still require an explicit
 * request (and is out of scope for local dev — no key exists here).
 *
 * Startup logs the listening address and provider kind only. There is
 * NO request/response logging — not even the query text (ADR-0005).
 */

import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { parseQaIndex } from "../../../src/lib/qa/index-loader";
import { createQaRuntime } from "./runtime";

const HERE = dirname(fileURLToPath(import.meta.url));
const FIXTURE_PATH = resolve(HERE, "../../fixtures/qa-index.json");

const DEFAULT_PORT = 8788;

/**
 * Minimal structural type for the Bun global. Declared locally (instead
 * of depending on bun-types) so the whole server type-checks with the
 * repository's existing TypeScript setup; `bun` provides the global at
 * runtime.
 */
interface BunServeOptions {
  readonly port: number;
  readonly hostname: string;
  fetch: (request: Request) => Response | Promise<Response>;
}
interface MinimalBunGlobal {
  readonly serve: (options: BunServeOptions) => {
    stop: (closeActiveConnections?: boolean) => void;
  };
}

function loadFixtureIndex(): ReturnType<typeof parseQaIndex> {
  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(FIXTURE_PATH, "utf8")) as unknown;
  } catch (error: unknown) {
    throw new Error(`[qa-dev] cannot read fixture index at ${FIXTURE_PATH}`, {
      cause: error,
    });
  }
  return parseQaIndex(raw);
}

function main(): void {
  const bun = (globalThis as unknown as { Bun?: MinimalBunGlobal }).Bun;
  if (bun === undefined) {
    console.error("[qa-dev] this entry requires the Bun runtime (`bun run dev:qa`)");
    process.exit(1);
  }

  const index = loadFixtureIndex();
  // Local dev default: allow the Next.js dev origins so the site can be
  // exercised against this server cross-origin. Production sets
  // QA_ALLOWED_ORIGINS explicitly (Workers env / secrets).
  const env = {
    QA_ALLOWED_ORIGINS:
      process.env.QA_ALLOWED_ORIGINS ?? "http://localhost:3000,http://127.0.0.1:3000",
    ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY,
    QA_LLM_MODEL: process.env.QA_LLM_MODEL,
  };
  const { app, providerKind } = createQaRuntime({
    loadIndex: () => Promise.resolve(index),
    env,
  });

  const port = Number.parseInt(process.env.QA_PORT ?? "", 10) || DEFAULT_PORT;
  bun.serve({
    port,
    hostname: "127.0.0.1",
    fetch: (request) => app.fetch(request),
  });

  console.log(`[qa-dev] Q&A endpoint listening on http://127.0.0.1:${port}/qa`);
  console.log(`[qa-dev] provider: ${providerKind}`);
  if (providerKind === "llm") {
    console.log("[qa-dev] ANTHROPIC_API_KEY is set — the Anthropic provider is constructed.");
  }
}

main();
