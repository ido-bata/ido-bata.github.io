/**
 * Default `AnswerGenerator` wiring for the Q&A UI (ADR-0005, issue #172).
 *
 * v0.6.0 ships the in-browser Q&A only: the generator is always
 * `LocalRetrievalAnswerGenerator` over the build-time index
 * (`/qa-index.json`). Zero external transmission, no third-party script.
 * The remote LLM mode is out of the static-site scope (recoverable from
 * git history, issue #57).
 */

import { QA_INDEX_URL } from "./env";
import { cachedIndexLoader, LocalRetrievalAnswerGenerator } from "./local-generator";
import { fetchQaIndex } from "./index-loader";
import type { AnswerGenerator } from "./types";

export function createDefaultAnswerGenerator(): AnswerGenerator {
  return new LocalRetrievalAnswerGenerator({
    loadIndex: cachedIndexLoader(() => fetchQaIndex(QA_INDEX_URL)),
  });
}
