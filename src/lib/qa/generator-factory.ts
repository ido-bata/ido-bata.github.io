/**
 * Default `AnswerGenerator` wiring for the Q&A UI.
 *
 * Selection rule (ADR-0005):
 *   - `NEXT_PUBLIC_QA_ENDPOINT` set at build time  → `RemoteLlmAdapter`
 *     pointing at the approved Workers endpoint (future LLM mode);
 *   - variable unset (the default)                 →
 *     `LocalRetrievalAnswerGenerator` over the build-time index
 *     (`/qa-index.json`). Zero external transmission.
 */

import { QA_INDEX_URL, QA_REMOTE_ENDPOINT } from "./env";
import { cachedIndexLoader, LocalRetrievalAnswerGenerator } from "./local-generator";
import { fetchQaIndex } from "./index-loader";
import { RemoteLlmAdapter } from "./remote-llm-adapter";
import type { AnswerGenerator } from "./types";

export function createDefaultAnswerGenerator(): AnswerGenerator {
  if (QA_REMOTE_ENDPOINT !== undefined) {
    return new RemoteLlmAdapter({ endpoint: QA_REMOTE_ENDPOINT });
  }
  return new LocalRetrievalAnswerGenerator({
    loadIndex: cachedIndexLoader(() => fetchQaIndex(QA_INDEX_URL)),
  });
}
