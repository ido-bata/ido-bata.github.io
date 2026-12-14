import Link from "next/link";
import { css, cx } from "@/styled-system/css";

/**
 * URL of one `/blog` list page (1-based).
 *
 * Page 1 lives at `/blog/` (the canonical list URL); pages 2..N live at
 * `/blog/page/<n>/` — the shape the static export writes to `out/`
 * (`trailingSlash: true` in next.config.ts).
 */
export function blogPageHref(page: number): string {
  return page <= 1 ? "/blog/" : `/blog/page/${page}/`;
}

const navStyle = css({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "4",
});

const pagerLinkStyle = css({
  display: "inline-flex",
  alignItems: "center",
  gap: "1",
  fontSize: "sm",
  fontWeight: "medium",
  color: "accent.DEFAULT",
  textDecoration: "none",
  _hover: { textDecoration: "underline", textUnderlineOffset: "2px" },
});

const pagerDisabledStyle = css({
  color: "fg.subtle",
  cursor: "default",
  _hover: { textDecoration: "none" },
});

const indicatorStyle = css({
  margin: 0,
  fontSize: "sm",
  color: "fg.muted",
  fontVariantNumeric: "tabular-nums",
});

/**
 * Prev/next pager for the paginated `/blog` list (Issue #13).
 *
 * - Renders nothing while everything fits on one page (the current state
 *   with the two seeded posts), so `/blog/` stays pager-free.
 * - `aria-current="page"` marks the current position for assistive tech,
 *   and prev/next links keep descriptive text ("前のページ" / "次のページ")
 *   instead of bare arrows, with `rel="prev"` / `rel="next"` for context.
 */
export function BlogPager({ page, totalPages }: { page: number; totalPages: number }) {
  if (totalPages <= 1) return null;

  const hasPrev = page > 1;
  const hasNext = page < totalPages;

  return (
    <nav aria-label="ブログ一覧のページ送り" className={navStyle}>
      {hasPrev ? (
        <Link href={blogPageHref(page - 1)} rel="prev" className={pagerLinkStyle}>
          前のページ
        </Link>
      ) : (
        <span aria-disabled="true" className={cx(pagerLinkStyle, pagerDisabledStyle)}>
          前のページ
        </span>
      )}

      <p aria-current="page" className={indicatorStyle}>
        {`${page} / ${totalPages} ページ`}
      </p>

      {hasNext ? (
        <Link href={blogPageHref(page + 1)} rel="next" className={pagerLinkStyle}>
          次のページ
        </Link>
      ) : (
        <span aria-disabled="true" className={cx(pagerLinkStyle, pagerDisabledStyle)}>
          次のページ
        </span>
      )}
    </nav>
  );
}
