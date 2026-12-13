/**
 * English translations for the /news page (Issue #23).
 *
 * The announcement entries themselves (`newsItems` in
 * `src/content/news.ts`) are written in Japanese and are NOT translated
 * — the en page renders them verbatim with a note. Only the page
 * chrome (headings, labels, empty state) is translated here.
 */

/** Page copy for the en twin of /news. */
export const NEWS_PAGE_EN = {
  title: "News",
  breadcrumb: "News",
  lede: "Updates about the site, the community's activities and published tools.",
  pageInfo: {
    heading: "Page information",
    itemCount: "Entries",
    latest: "Latest",
    order: "Order",
    orderValue: "Newest first",
  },
  /** Note shown with the list: entries are published in Japanese. */
  languageNote:
    "Announcements are currently written in Japanese. Their titles and bodies are shown as published.",
  emptyState: "No announcements have been published yet.",
  tagsAriaLabel: "Tags",
} as const;
