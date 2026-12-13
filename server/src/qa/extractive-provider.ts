/**
 * Extractive generation provider — the no-LLM default (issue #57).
 *
 * Server-side mirror of the site's local mode
 * (`src/lib/qa/local-generator.ts`): the summary is composed ONLY from
 * the text of the top retrieved index chunks, and the nominated
 * citations are exactly those chunks' URLs. No LLM, no network, no
 * fabricated content — every character of the answer is a substring of
 * indexed public text.
 */

import { makeSnippet } from "../../../src/lib/qa/retrieval";
import type { QaGenerationContext, QaGenerationProvider, QaProviderResult } from "./provider";

export interface ExtractiveProviderOptions {
  /** How many top chunks feed the summary (default 3). */
  readonly maxChunks?: number;
  /** Summary budget in characters (default 600). */
  readonly maxSummaryChars?: number;
}

export class ExtractiveProvider implements QaGenerationProvider {
  readonly kind = "extractive" as const;

  private readonly maxChunks: number;
  private readonly maxSummaryChars: number;

  constructor(options: ExtractiveProviderOptions = {}) {
    this.maxChunks = options.maxChunks ?? 3;
    this.maxSummaryChars = options.maxSummaryChars ?? 600;
  }

  async generate(context: QaGenerationContext): Promise<QaProviderResult> {
    const hits = context.hits.slice(0, this.maxChunks);
    const parts: string[] = [];
    let length = 0;
    for (const hit of hits) {
      const budget = this.maxSummaryChars - length;
      if (budget <= 0) break;
      const piece = makeSnippet(hit.chunk.text, budget);
      if (piece.length === 0) continue;
      parts.push(piece);
      length += piece.length;
    }
    return {
      summary: parts.join("\n"),
      citedUrls: hits.map((hit) => hit.chunk.url),
    };
  }
}
