/**
 * LLM generation provider shaped against the Anthropic Messages API
 * (https://docs.anthropic.com/en/api/messages) — the documented provider
 * API this implementation targets. issue #57, ADR-0005.
 *
 * Construction gate: this class is instantiated ONLY when
 * `ANTHROPIC_API_KEY` is present in the Workers environment
 * (`server/src/qa/runtime.ts`). No key exists in this repository; the
 * provider is never constructed there and integration tests inject a
 * stub provider instead. No real API call is made anywhere in this
 * repo.
 *
 * Contract with the endpoint:
 *   - the provider receives the query plus the top retrieved chunks and
 *     must answer ONLY from them (system prompt enforces the ADR-0005
 *     rule: public docs only, cite source URLs, no private data);
 *   - it returns nominated chunk URLs — NOT final sources. The endpoint
 *     verifies every URL against the served index and rebuilds the
 *     source objects from index data, so the model cannot inject an
 *     off-site or unindexed URL into a response;
 *   - I/O must honor the injected AbortSignal (endpoint timeout → 504).
 */

import type { RetrievalHit } from "../../../src/lib/qa/retrieval";
import type { QaGenerationContext, QaGenerationProvider, QaProviderResult } from "./provider";
import { QaProviderError, QaProviderTimeoutError } from "./provider";

/** Documented default model; override with `QA_LLM_MODEL`. */
export const ANTHROPIC_DEFAULT_MODEL = "claude-sonnet-4-5";

const ANTHROPIC_VERSION = "2023-06-01";
/** Per-chunk context budget in characters (keeps the prompt small). */
const CHUNK_CONTEXT_MAX_CHARS = 800;
/** Output budget for the answer JSON. */
const DEFAULT_MAX_TOKENS = 512;

export interface AnthropicProviderOptions {
  /** Anthropic API key (Workers secret — never in code or logs). */
  readonly apiKey: string;
  readonly model?: string;
  /** Override for tests / proxies. Defaults to the public API origin. */
  readonly baseUrl?: string;
  readonly maxTokens?: number;
  /** Injectable fetch (tests). Defaults to the global fetch. */
  readonly fetchImpl?: typeof fetch;
}

interface AnthropicContentBlock {
  readonly type: string;
  readonly text?: string;
}

interface AnthropicMessagesResponse {
  readonly content?: readonly AnthropicContentBlock[];
}

/**
 * The JSON shape the system prompt asks the model for. Nominations are
 * chunk URLs exactly as they appear in the provided context.
 */
interface ProviderOutput {
  readonly answer: string;
  readonly sources: readonly string[];
}

function buildContextBlocks(hits: readonly RetrievalHit[]): string {
  return hits
    .map((hit, i) => {
      const text = hit.chunk.text.replace(/\s+/gu, " ").trim();
      const clipped =
        text.length <= CHUNK_CONTEXT_MAX_CHARS
          ? text
          : `${text.slice(0, CHUNK_CONTEXT_MAX_CHARS)}…`;
      return `[${i + 1}] url: ${hit.chunk.url}\ntitle: ${hit.chunk.title}\ntext: ${clipped}`;
    })
    .join("\n\n");
}

/** Parse the model's JSON answer; tolerates a fenced ```json block. */
function parseProviderOutput(raw: string): ProviderOutput {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1 || end <= start) {
    throw new QaProviderError("Anthropic provider: response does not contain a JSON object");
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw.slice(start, end + 1)) as unknown;
  } catch (error: unknown) {
    throw new QaProviderError("Anthropic provider: response JSON is not parsable", error);
  }
  if (typeof parsed !== "object" || parsed === null) {
    throw new QaProviderError("Anthropic provider: response JSON is not an object");
  }
  const { answer, sources } = parsed as Record<string, unknown>;
  if (typeof answer !== "string" || answer.trim().length === 0) {
    throw new QaProviderError("Anthropic provider: answer must be a non-empty string");
  }
  const nominated = Array.isArray(sources)
    ? sources.filter((url): url is string => typeof url === "string")
    : [];
  return { answer: answer.trim(), sources: nominated };
}

export class AnthropicProvider implements QaGenerationProvider {
  readonly kind = "llm" as const;

  private readonly apiKey: string;
  private readonly model: string;
  private readonly baseUrl: string;
  private readonly maxTokens: number;
  private readonly fetchImpl: typeof fetch;

  constructor(options: AnthropicProviderOptions) {
    if (options.apiKey.length === 0) {
      // The endpoint assembles providers; an empty key means "do not
      // construct this provider at all" (see runtime.ts). Defensive
      // check so a silently-broken key can never ship as an empty one.
      throw new QaProviderError("Anthropic provider: ANTHROPIC_API_KEY is empty");
    }
    this.apiKey = options.apiKey;
    this.model = options.model ?? ANTHROPIC_DEFAULT_MODEL;
    this.baseUrl = (options.baseUrl ?? "https://api.anthropic.com").replace(/\/+$/u, "");
    this.maxTokens = options.maxTokens ?? DEFAULT_MAX_TOKENS;
    this.fetchImpl = options.fetchImpl ?? ((...args: Parameters<typeof fetch>) => fetch(...args));
  }

  async generate(context: QaGenerationContext): Promise<QaProviderResult> {
    const system = [
      "あなたはサイト内 Q&A ボットの回答生成器です。",
      "提供されたコンテキスト（サイト内の公開ドキュメントの抜粋）だけから回答してください。",
      "コンテキストに含まれない情報は一切答えず、不明な場合はその旨を伝えてください。",
      "Discord の非公開情報・個人のデータには絶対に言及しないでください。",
      "回答は必ず次の JSON 形式で出力してください:",
      '{"answer": "<回答文>", "sources": ["<回答の根拠となったコンテキストの url>", ...]}',
    ].join("\n");

    const user = `質問: ${context.query}\n\nコンテキスト:\n${buildContextBlocks(context.hits)}`;

    let response: Response;
    try {
      response = await this.fetchImpl(`${this.baseUrl}/v1/messages`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-api-key": this.apiKey,
          "anthropic-version": ANTHROPIC_VERSION,
        },
        body: JSON.stringify({
          model: this.model,
          max_tokens: this.maxTokens,
          system,
          messages: [{ role: "user", content: user }],
        }),
        signal: context.signal,
      });
    } catch (error: unknown) {
      if (context.signal.aborted) throw new QaProviderTimeoutError();
      throw new QaProviderError("Anthropic provider: request failed", error);
    }

    if (!response.ok) {
      // Never include the API key or the request body in the message.
      throw new QaProviderError(`Anthropic provider: HTTP ${response.status}`);
    }

    let payload: AnthropicMessagesResponse;
    try {
      payload = (await response.json()) as AnthropicMessagesResponse;
    } catch (error: unknown) {
      throw new QaProviderError("Anthropic provider: response is not valid JSON", error);
    }

    const text = (payload.content ?? [])
      .filter((block) => block.type === "text" && typeof block.text === "string")
      .map((block) => block.text ?? "")
      .join("");
    if (text.length === 0) {
      throw new QaProviderError("Anthropic provider: response contains no text block");
    }

    const output = parseProviderOutput(text);
    return { summary: output.answer, citedUrls: output.sources };
  }
}
