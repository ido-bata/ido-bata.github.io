import type { Metadata } from "next";
import { css, cx } from "@/styled-system/css";
import { container, section, stack } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { SearchClient } from "@/app/(site)/search/SearchClient";
import { SEARCH_CLIENT_EN, SEARCH_PAGE_EN } from "@/content/i18n/search.en";
import { englishPageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: SEARCH_PAGE_EN.title,
  description: SEARCH_PAGE_EN.description,
  alternates: englishPageAlternates("/search"),
};

/**
 * English twin of the Japanese `/search` page (Issue #23).
 *
 * Uses the *same* pagefind index (`/pagefind/pagefind.js`, generated
 * from the whole static export after `next build`) — only the labels
 * around the widget are translated (`SEARCH_CLIENT_EN`). Results from
 * the shared index include the Japanese pages, which is expected: the
 * site's content itself is mostly Japanese.
 */
export default function SearchPageEn() {
  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb items={[{ href: "/en/", label: "Home" }, { label: SEARCH_PAGE_EN.breadcrumb }]} />

      <section aria-labelledby="search-heading" className={cx(section({ variant: "flow" }))}>
        <div
          className={cx(
            stack({ gap: 4 }),
            css({ gridColumn: { base: "1", md: "span 7" }, maxW: "64ch" }),
          )}
        >
          <p
            className={css({
              fontSize: "xs",
              fontWeight: "medium",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "fg.muted",
            })}
          >
            Search
          </p>
          <h1
            id="search-heading"
            className={css({
              fontSize: { base: "3xl", md: "4xl" },
              fontWeight: "bold",
              lineHeight: "tight",
              letterSpacing: "-0.02em",
              color: "fg.DEFAULT",
            })}
          >
            {SEARCH_PAGE_EN.title}
          </h1>
          <p
            className={css({
              fontSize: "md",
              color: "fg.muted",
              lineHeight: "relaxed",
              maxW: "48ch",
            })}
          >
            {SEARCH_PAGE_EN.lede}
          </p>
        </div>
      </section>

      <section
        aria-label={SEARCH_PAGE_EN.formAriaLabel}
        className={cx(section({ variant: "tight" }))}
      >
        <SearchClient copy={SEARCH_CLIENT_EN} />
      </section>
    </main>
  );
}
