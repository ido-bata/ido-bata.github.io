/**
 * Canonical public URL of the deployed site (GitHub Pages org page,
 * no basePath — see next.config.ts).
 *
 * Used wherever an absolute URL is required: the RSS feed's channel
 * link / item permalinks and the `<link rel="alternate">` in the
 * document head.
 */
export const SITE_URL = "https://ido-bata.github.io";

/** Site name used in `<title>` templates, OGP and JSON-LD. */
export const SITE_NAME = "ido-bata";

/**
 * Default site description (root `<meta name="description">` / OGP
 * `og:description` / PWA manifest).
 */
export const SITE_DESCRIPTION = "ido-bata コミュニティの公式ポータル。";

/**
 * One-line brand statement rendered in the footer and on the default
 * OGP image. Same voice as the footer brand block.
 */
export const SITE_TAGLINE = "つくる途中を持ち寄り、制作や開発を前へ進めるDiscordサーバー。";

/**
 * Append a trailing slash to a route path so the URL matches the
 * deployed shape (`trailingSlash: true` in next.config.ts → every
 * route is served as `<path>/index.html`).
 */
export function withTrailingSlash(path: string): string {
  return path.endsWith("/") ? path : `${path}/`;
}

/** Absolute URL of a route path, normalized with a trailing slash. */
export function absoluteUrl(path: string): string {
  return `${SITE_URL}${withTrailingSlash(path === "/" ? "" : path)}`;
}
