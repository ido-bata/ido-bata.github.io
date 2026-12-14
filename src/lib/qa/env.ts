/**
 * Build-time configuration for the Q&A feature (issue #57, ADR-0005).
 *
 * v0.6.0 ships the in-browser Q&A only (issue #172): answers are produced
 * by `LocalRetrievalAnswerGenerator` over the build-time index
 * (`/qa-index.json`) — zero external transmission, no third-party script.
 * The remote LLM mode from ADR-0005 is out of the static-site scope; its
 * implementation remains recoverable from git history (issue #57).
 */

/** Static asset path of the build-time retrieval index. */
export const QA_INDEX_URL = "/qa-index.json";
