import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { css, cx } from "@/styled-system/css";
import { container, section, stack, surface } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import { getPostBySlug, getPublishedPosts, getRelatedPosts } from "@/content/posts";
import { formatJapaneseDate } from "@/lib/date";
import { buildArticleJsonLd } from "@/lib/structured-data";
import { TranslationBadge } from "@/components/TranslationBadge";

type BlogPostPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

/**
 * Prerender every published post at build time. Drafts never appear here,
 * so with `output: "export"` they cannot leak into `out/` (Issue #13).
 */
export function generateStaticParams() {
  return getPublishedPosts().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const post = getPostBySlug((await params).slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.summary || undefined,
    openGraph: {
      type: "article",
      publishedTime: post.date,
      tags: [...post.tags],
    },
  };
}

/** Body styling for the HTML remark renders from the Markdown source. */
const postBodyStyle = css({
  color: "fg.muted",
  fontSize: "md",
  lineHeight: "relaxed",
  "& p": { margin: "0 0 4" },
  "& p:last-child": { marginBottom: "0" },
  "& h2": {
    margin: "8 0 3",
    fontSize: "xl",
    fontWeight: "semibold",
    color: "fg.DEFAULT",
  },
  "& h3": {
    margin: "6 0 3",
    fontSize: "lg",
    fontWeight: "semibold",
    color: "fg.DEFAULT",
  },
  "& ul, & ol": {
    margin: "0 0 4",
    paddingLeft: "5",
    display: "flex",
    flexDirection: "column",
    gap: "2",
  },
  "& ul": { listStyleType: "disc" },
  "& ol": { listStyleType: "decimal" },
  "& a": {
    color: "accent.DEFAULT",
    textDecoration: "underline",
    textUnderlineOffset: "2px",
    _hover: { textDecoration: "none" },
  },
  "& code": {
    fontFamily: "mono",
    fontSize: "sm",
    bg: "bg.subtle",
    borderRadius: "sm",
    paddingInline: "1",
    paddingBlock: "0.5",
  },
  "& pre": {
    bg: "bg.subtle",
    borderRadius: "lg",
    padding: "4",
    overflowX: "auto",
    fontSize: "sm",
  },
  "& blockquote": {
    margin: "0 0 4",
    paddingInlineStart: "4",
    borderInlineStartWidth: "2px",
    borderInlineStartColor: "border",
    color: "fg.subtle",
  },
});

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const post = getPostBySlug((await params).slug);
  if (!post) notFound();

  const related = getRelatedPosts(post);

  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "narrow" }))}>
      {/* Article structured data for search engines / SNS unfurlers
          (Issue #27). Site-level Organization + WebSite graph is in the
          root layout. `<` is escaped so a literal `</script>` inside a
          string can never terminate the script element early. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            buildArticleJsonLd({
              slug: post.slug,
              title: post.title,
              date: post.date,
              summary: post.summary,
              tags: post.tags,
            }),
          ).replace(/</g, "\\u003c"),
        }}
      />
      <Breadcrumb
        items={[
          { href: "/", label: "ホーム" },
          { href: "/blog", label: "ブログ" },
          { label: post.title },
        ]}
      />

      <article className={cx(section({ variant: "flow" }))}>
        <header className={cx(stack({ gap: 3 }))}>
          <div
            className={css({
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: "2",
            })}
          >
            <time
              dateTime={post.date}
              className={css({
                color: "fg.subtle",
                fontFamily: "mono",
                fontSize: "sm",
              })}
            >
              {formatJapaneseDate(post.date)}
            </time>
            {post.tags.map((tag) => (
              <span
                key={tag}
                className={css({
                  display: "inline-flex",
                  alignItems: "center",
                  bg: "bg.muted",
                  color: "fg.muted",
                  borderRadius: "full",
                  paddingInline: "3",
                  paddingBlock: "1",
                  fontSize: "xs",
                  fontWeight: "medium",
                })}
              >
                {tag}
              </span>
            ))}
            {/* Per-item translation state (Issue #23, src/lib/translations.ts). */}
            <TranslationBadge item={post} />
          </div>
          <h1
            className={css({
              fontSize: { base: "2xl", md: "3xl" },
              fontWeight: "bold",
              lineHeight: "tight",
              letterSpacing: "-0.02em",
              color: "fg.DEFAULT",
            })}
          >
            {post.title}
          </h1>
          {post.summary ? (
            <p
              className={css({
                margin: 0,
                fontSize: "md",
                color: "fg.muted",
                lineHeight: "relaxed",
              })}
            >
              {post.summary}
            </p>
          ) : null}
        </header>

        <Separator />

        {/* Rendered by remark at build time from src/content/posts/<slug>.md.
            The source is authored in-repo by maintainers and remark-html
            applies its default sanitizer, so injecting the HTML is safe. */}
        <div className={postBodyStyle} dangerouslySetInnerHTML={{ __html: post.html }} />
      </article>

      {related.length > 0 ? (
        <section className={cx(section({ variant: "flow" }))} aria-label="関連記事">
          <h2
            className={css({
              margin: 0,
              fontSize: "lg",
              fontWeight: "semibold",
              color: "fg.DEFAULT",
            })}
          >
            関連記事
          </h2>
          <ul
            className={css({
              margin: 0,
              padding: 0,
              listStyleType: "none",
              display: "flex",
              flexDirection: "column",
              gap: "3",
              width: "100%",
            })}
          >
            {related.map((relatedPost) => (
              <li key={relatedPost.slug}>
                <Link
                  href={`/blog/${relatedPost.slug}/`}
                  className={cx(
                    surface({ elevation: "flat" }),
                    css({
                      display: "flex",
                      flexDirection: "column",
                      gap: "1",
                      padding: "4",
                      color: "fg.DEFAULT",
                      textDecoration: "none",
                      _hover: { borderColor: "accent.DEFAULT" },
                    }),
                  )}
                >
                  <span
                    className={css({
                      color: "fg.subtle",
                      fontFamily: "mono",
                      fontSize: "xs",
                    })}
                  >
                    {formatJapaneseDate(relatedPost.date)}
                  </span>
                  <span className={css({ fontSize: "md", fontWeight: "medium" })}>
                    {relatedPost.title}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </main>
  );
}
