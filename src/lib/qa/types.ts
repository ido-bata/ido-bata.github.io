/**
 * Shared types for the site Q&A feature (issue #57, ADR-0005).
 *
 * Boundary contract (ADR-0005):
 *   - the retrieval index is built ONLY from the public static export
 *     (`out/`), the same source list as `scripts/pagefind-index.ts`;
 *   - answers always carry site-internal source citations;
 *   - no query, answer or log is retained anywhere;
 *   - the remote LLM mode stays inert unless explicitly configured at
 *     build time (`NEXT_PUBLIC_QA_ENDPOINT`).
 */

/** One searchable text chunk of a public page (build-time product). */
export interface QaChunk {
  /** Stable chunk id, unique within the index (e.g. `faq/who-can-join#1`). */
  readonly id: string;
  /** Site-internal URL of the page the chunk belongs to (trailing slash). */
  readonly url: string;
  /** Page `<title>` (site chrome excluded from chunk text). */
  readonly title: string;
  /** Nearest preceding heading inside `<main>`, if any. */
  readonly heading?: string;
  /** Plain text of the chunk. */
  readonly text: string;
}

/** The build-time retrieval index served as a static JSON asset. */
export interface QaIndex {
  /** Schema version. Bump on breaking shape changes. */
  readonly version: 1;
  /** ISO 8601 build timestamp (informational). */
  readonly generatedAt: string;
  /** Marks the index provenance; always the public static export. */
  readonly source: "public-site-export";
  readonly chunks: readonly QaChunk[];
}

/** A cited source attached to an answer. Always a site-internal URL. */
export interface QaSource {
  readonly url: string;
  readonly title: string;
  readonly heading?: string;
  /** Extractive snippet from the cited chunk (no LLM rewriting). */
  readonly snippet: string;
}

/** Result of one Q&A ask. */
export interface QaAnswer {
  /** The normalized query the answer corresponds to. */
  readonly query: string;
  readonly status: "answer" | "no-result";
  /**
   * Extractive lead text for `answer` status; a short guidance text for
   * `no-result`. Never fabricated content: local mode only echoes
   * indexed public text.
   */
  readonly summary: string;
  readonly sources: readonly QaSource[];
  /** Which generator produced the answer. */
  readonly mode: "local-retrieval" | "remote-llm";
}

/**
 * Answer-generation boundary. Two implementations exist:
 *
 *   - `LocalRetrievalAnswerGenerator` — extractive answers from the
 *     build-time index, entirely client-side (default, zero network
 *     beyond the same-origin index asset);
 *   - `RemoteLlmAdapter` — reserved for the future approved LLM mode
 *     (Workers endpoint, ADR-0005 target architecture). Inert unless
 *     `NEXT_PUBLIC_QA_ENDPOINT` is set at build time.
 */
export interface AnswerGenerator {
  readonly mode: "local-retrieval" | "remote-llm";
  /**
   * Whether this generator may actually produce answers. When false,
   * `generate()` throws `QaNotConfiguredError` and must not touch the
   * network.
   */
  isConfigured(): boolean;
  generate(query: string): Promise<QaAnswer>;
}

/** Thrown by an `AnswerGenerator` that is not configured for use. */
export class QaNotConfiguredError extends Error {
  constructor(message = "Q&A answer generator is not configured") {
    super(message);
    this.name = "QaNotConfiguredError";
  }
}

/** Thrown when the retrieval index asset is missing or malformed. */
export class QaIndexError extends Error {
  constructor(message: string, cause?: unknown) {
    super(message, cause === undefined ? undefined : { cause });
    this.name = "QaIndexError";
  }
}
