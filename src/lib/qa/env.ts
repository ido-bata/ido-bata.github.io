/**
 * Build-time configuration for the Q&A feature (issue #57, ADR-0005).
 *
 * Environment contract
 * --------------------
 *
 *   NEXT_PUBLIC_QA_ENDPOINT   (optional)
 *     Absolute `https://` URL of the APPROVED Q&A endpoint (the
 *     Cloudflare Workers RAG route described in ADR-0005's target
 *     architecture — the same boundary as ADR-0004). The LLM API key
 *     never lives here; it stays in Workers secrets. Any non-https or
 *     non-absolute value is treated as unset, mirroring
 *     `parseContactFormEndpoint` in `src/lib/env.ts` (loopback `http://`
 *     is allowed so a local Workers dev stub can be exercised).
 *
 * Default (variable unset): the UI runs the local retrieval generator
 * ONLY — zero external transmission, no third-party script. The remote
 * adapter is inert: it never performs a request unless the endpoint
 * variable was present at build time.
 *
 * NOTE: `output: "export"` inlines `NEXT_PUBLIC_*` at build time; a
 * redeploy is required after changing `.env*`.
 */

export function parseQaRemoteEndpoint(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const trimmed = raw.trim();
  if (trimmed.length === 0) return undefined;
  if (trimmed.startsWith("https://") && trimmed.length > "https://".length) return trimmed;
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/.test(trimmed)) return trimmed;
  return undefined;
}

export const QA_REMOTE_ENDPOINT: string | undefined = (() => {
  try {
    return parseQaRemoteEndpoint(process.env.NEXT_PUBLIC_QA_ENDPOINT);
  } catch {
    // `process` itself can be absent in exotic runtimes; treat as unset.
    return undefined;
  }
})();

/** Static asset path of the build-time retrieval index. */
export const QA_INDEX_URL = "/qa-index.json";
