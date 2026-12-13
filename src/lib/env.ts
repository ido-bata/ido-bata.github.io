/**
 * Typed access to public (browser-exposed) environment variables.
 *
 * NOTE: This project uses `output: "export"` (see `next.config.ts`),
 * so `NEXT_PUBLIC_*` values are **inlined at build time** into the JS bundle
 * and the deployed HTML. Changing them after `next build` has no effect
 * on already-built artifacts — redeploy after editing `.env*`.
 */

/**
 * Discord server invite URL surfaced in the Header / Footer CTA.
 *
 * Empty string / undefined => components render a placeholder or hide the
 * CTA entirely so the build never breaks when the env var is missing.
 */
export const DISCORD_INVITE: string | undefined = (() => {
  const raw = process.env.NEXT_PUBLIC_DISCORD_INVITE;
  if (typeof raw !== "string") return undefined;
  const trimmed = raw.trim();
  return trimmed.length > 0 ? trimmed : undefined;
})();

/**
 * External form endpoint for the `/contact` form (issue #43).
 *
 * Empty / undefined / invalid => the contact page renders an honest
 * fallback (Discord / GitHub Issues links) and the form performs **no
 * network call at all** — the implementation is inert by default. This
 * is deliberate: no third-party submission is enabled without the
 * operations side explicitly configuring an approved service (see
 * `docs/contact-form.md` for the deployment contract).
 *
 * Security posture: only `https://` URLs are accepted, so the form can
 * never post visitor data over plain HTTP. The single exception is
 * loopback (`http://localhost` / `http://127.0.0.1`), allowed so a
 * Formspree-compatible endpoint can be exercised locally against a
 * dev stub. Anything else (bare hostname, `ftp:`, non-loopback `http:`)
 * is treated as unconfigured.
 */
export function parseContactFormEndpoint(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const trimmed = raw.trim();
  if (trimmed.length === 0) return undefined;
  if (trimmed.startsWith("https://") && trimmed.length > "https://".length) return trimmed;
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/.test(trimmed)) return trimmed;
  return undefined;
}

export const CONTACT_FORM_ENDPOINT: string | undefined = (() => {
  try {
    return parseContactFormEndpoint(process.env.NEXT_PUBLIC_CONTACT_FORM_ENDPOINT);
  } catch {
    // `process` itself can be absent in exotic runtimes; treat as unset.
    return undefined;
  }
})();
