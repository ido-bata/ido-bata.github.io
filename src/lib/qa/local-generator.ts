/**
 * Extractive answer generator that runs entirely in the browser against
 * the build-time retrieval index (ADR-0005 interim mode, issue #57).
 *
 * No LLM, no network beyond loading the same-origin
 * `/qa-index.json` asset: answers are the top-ranked public chunks
 * plus their citation links.
 */

import { DEFAULT_MAX_SOURCES, hitToSource, makeSnippet, retrieveChunks } from "./retrieval";
import { QaIndexError, type AnswerGenerator, type QaAnswer, type QaIndex } from "./types";

export interface LocalGeneratorOptions {
  /** Loads (and ideally caches) the retrieval index. */
  readonly loadIndex: () => Promise<QaIndex>;
  /** Maximum number of cited sources per answer. */
  readonly maxSources?: number;
}

/** Guidance text for queries the public docs cannot answer. */
const NO_RESULT_SUMMARY =
  "サイト内の公開ページからは関連する情報が見つかりませんでした。サイト内検索の利用、または Discord でのご質問をご検討ください。";

export class LocalRetrievalAnswerGenerator implements AnswerGenerator {
  readonly mode = "local-retrieval" as const;

  private readonly loadIndex: () => Promise<QaIndex>;
  private readonly maxSources: number;

  constructor(options: LocalGeneratorOptions) {
    this.loadIndex = options.loadIndex;
    this.maxSources = options.maxSources ?? DEFAULT_MAX_SOURCES;
  }

  /** The local generator always works: it depends on nothing external. */
  isConfigured(): boolean {
    return true;
  }

  async generate(query: string): Promise<QaAnswer> {
    const normalizedQuery = query.trim();
    const index = await this.loadIndex();
    const hits = retrieveChunks(index, normalizedQuery, { limit: this.maxSources });

    if (hits.length === 0) {
      return {
        query: normalizedQuery,
        status: "no-result",
        summary: NO_RESULT_SUMMARY,
        sources: [],
        mode: this.mode,
      };
    }

    const sources = hits.map(hitToSource);
    return {
      query: normalizedQuery,
      status: "answer",
      summary: makeSnippet(hits[0].chunk.text),
      sources,
      mode: this.mode,
    };
  }
}

/** Builds a cached loader over an index URL (same-origin by contract). */
export function cachedIndexLoader(load: () => Promise<QaIndex>): () => Promise<QaIndex> {
  let cache: Promise<QaIndex> | undefined;
  return () => {
    cache ??= load().catch((error: unknown) => {
      // Do not cache failures: a redeploy may bring the index back.
      cache = undefined;
      throw error instanceof QaIndexError
        ? error
        : new QaIndexError("Q&A インデックスの読み込みに失敗しました", error);
    });
    return cache;
  };
}
