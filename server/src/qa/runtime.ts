/**
 * Environment-driven assembly of the Q&A endpoint (issue #57).
 *
 * This is the ONLY place that reads the runtime environment. Rules:
 *
 *   - `ANTHROPIC_API_KEY` set (non-empty)  -> the LLM provider is
 *     constructed (it may still never be called, e.g. in tests); unset
 *     -> the extractive provider is used and NO LLM code path exists;
 *   - the API key is passed only in-memory to the provider; it is never
 *     logged, never returned, never persisted (Workers secret at deploy
 *     time);
 *   - `QA_ALLOWED_ORIGINS` (comma-separated) is the CORS allowlist; the
 *     production value is the site origin;
 *   - `QA_LLM_MODEL` optionally overrides the default model.
 */

import type { Hono } from "hono";

import type { QaIndex } from "../../../src/lib/qa/types";
import { AnthropicProvider } from "./anthropic-provider";
import { createQaApp } from "./app";
import { parseAllowedOrigins } from "./config";
import { ExtractiveProvider } from "./extractive-provider";

/** Runtime environment variables consumed by the Q&A endpoint. */
export interface QaRuntimeEnv {
  readonly QA_ALLOWED_ORIGINS?: string | undefined;
  readonly ANTHROPIC_API_KEY?: string | undefined;
  readonly QA_LLM_MODEL?: string | undefined;
}

export interface QaRuntimeOptions {
  readonly loadIndex: () => Promise<QaIndex>;
  readonly env: QaRuntimeEnv;
}

export interface QaRuntime {
  readonly app: Hono;
  /** Which provider got wired: `"extractive"` or `"llm"`. */
  readonly providerKind: "extractive" | "llm";
}

export function createQaRuntime(options: QaRuntimeOptions): QaRuntime {
  const apiKey = options.env.ANTHROPIC_API_KEY?.trim() ?? "";
  const provider =
    apiKey.length > 0
      ? new AnthropicProvider({
          apiKey,
          model: options.env.QA_LLM_MODEL?.trim() || undefined,
        })
      : new ExtractiveProvider();

  const app = createQaApp({
    loadIndex: options.loadIndex,
    provider,
    allowedOrigins: parseAllowedOrigins(options.env.QA_ALLOWED_ORIGINS),
  });

  return { app, providerKind: provider.kind };
}
