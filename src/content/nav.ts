/**
 * Site navigation data (single source of truth).
 *
 * The Header uses `PRIMARY_NAV_LINKS` (the three main routes above the
 * fold). The Footer uses `SITE_LINKS` (a superset that includes the
 * utility routes that don't fit in the header chrome). Sharing both
 * via this module means a route rename only has to land in one place
 * — Header and Footer can't drift apart.
 *
 * On mobile (below `md`) the Header hides its primary nav and the
 * Footer serves as the route map instead, so `SITE_LINKS` is the
 * authoritative list of "where you can get to from anywhere."
 */

export type NavLink = {
  href: string;
  label: string;
  /**
   * English label for the localized chrome (Issue #23). Optional so the
   * Japanese copy stays the single required source; the chrome falls back
   * to `label` when a route has no English label yet.
   */
  labelEn?: string;
};

export const PRIMARY_NAV_LINKS: readonly NavLink[] = [
  { href: "/activities/idobata-time", label: "底力タイム", labelEn: "Idobata Time" },
  { href: "/projects", label: "プロジェクト", labelEn: "Projects" },
  { href: "/channels", label: "チャネル", labelEn: "Channels" },
];

export const SITE_LINKS: readonly NavLink[] = [
  { href: "/welcome", label: "初めての方へ", labelEn: "New here" },
  ...PRIMARY_NAV_LINKS,
  { href: "/members", label: "メンバー", labelEn: "Members" },
  { href: "/showcase", label: "作品紹介", labelEn: "Showcase" },
  { href: "/bot", label: "Bot" },
  { href: "/blog", label: "ブログ", labelEn: "Blog" },
  { href: "/events", label: "イベント", labelEn: "Events" },
  { href: "/links", label: "リンク集", labelEn: "Links" },
  { href: "/search", label: "検索", labelEn: "Search" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "お問い合わせ", labelEn: "Contact" },
];

/** Label of a nav link for a locale. */
export function navLabel(link: NavLink, locale: "ja" | "en"): string {
  if (locale === "en") return link.labelEn ?? link.label;
  return link.label;
}
