/**
 * Public BFF-origin contract for member-only features (ADR-0004 / issue #33).
 *
 * `NEXT_PUBLIC_MEMBER_API_BASE` names the Cloudflare Workers BFF origin that
 * owns the Discord OAuth flow and the session cookie. As with every
 * `NEXT_PUBLIC_*` in this static-export project, the value is inlined at
 * build time — unset means the member feature is INERT: no BFF call, no
 * login prompt, no third-party surface of any kind.
 *
 * Security posture mirrors `parseContactFormEndpoint` in `src/lib/env.ts`:
 * only `https://` origins are accepted (the BFF carries session cookies),
 * with loopback `http://` allowed for local BFF development stubs. Anything
 * else is treated as unconfigured.
 */

/**
 * Parse and validate a candidate BFF origin. Returns `undefined` (=
 * unconfigured / inert) unless the value is an acceptable origin URL.
 */
export function parseMemberApiBase(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const trimmed = raw.trim();
  if (trimmed.length === 0) return undefined;
  if (trimmed.startsWith("https://") && trimmed.length > "https://".length) return trimmed;
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/.test(trimmed)) return trimmed;
  return undefined;
}

/** Normalized BFF origin, or `undefined` when the member feature is inert. */
export const MEMBER_API_BASE: string | undefined = (() => {
  try {
    const parsed = parseMemberApiBase(process.env.NEXT_PUBLIC_MEMBER_API_BASE);
    // A single trailing slash would double up in endpoint URLs; normalize here.
    if (parsed === undefined) return undefined;
    return parsed.endsWith("/") ? parsed.slice(0, -1) : parsed;
  } catch {
    // `process` itself can be absent in exotic runtimes; treat as unset.
    return undefined;
  }
})();
