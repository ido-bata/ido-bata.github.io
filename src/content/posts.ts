import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { remark } from "remark";
import remarkHtml from "remark-html";
import { assertValidItemTranslations, type ItemTranslations } from "@/lib/translations";

/**
 * Blog posts backed by Markdown files in `src/content/posts/`.
 *
 * Pipeline (build time only — `output: "export"` has no runtime server):
 *   1. every `*.md` file in `src/content/posts/` is read with `node:fs`
 *   2. YAML frontmatter (title / date / tags / draft / summary) is parsed
 *      with gray-matter
 *   3. the Markdown body is rendered to HTML with remark + remark-html
 *
 * Authoring contract for `src/content/posts/<slug>.md`:
 *   - the file name (without extension) is the URL slug (`/blog/<slug>/`);
 *     it must match `/^[a-z0-9][a-z0-9-]*$/`
 *   - frontmatter:
 *       ---
 *       title: 記事タイトル        # required
 *       date: 2026-12-12          # required, ISO 8601 date (`YYYY-MM-DD`)
 *       tags: [リリース, サイト]  # optional list of labels
 *       draft: true               # optional, default false
 *       summary: 一行あらすじ     # optional, used on list cards and in RSS
 *       translations:            # optional, per-item translation state
 *         en: false              #   see `src/lib/translations.ts`
 *       ---
 *   - `draft: true` posts are read by tests / preview tooling but are
 *     excluded from every build artifact (list, detail routes, RSS)
 *   - posts are authored in Japanese; `translations` declares (never
 *     fabricates) whether an English version exists — see
 *     `src/lib/translations.ts` (Issue #23)
 */

/** Directory that holds the Markdown source files. */
const POSTS_DIR = path.join(process.cwd(), "src", "content", "posts");

/** Valid slug = the file name of a post Markdown file (without extension). */
const SLUG_PATTERN = /^[a-z0-9][a-z0-9-]*$/;

/** ISO 8601 date (`YYYY-MM-DD`), matching the `date` frontmatter field. */
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** Rendered post, ready to be consumed by `/blog` pages and the RSS feed. */
export interface Post {
  /** URL slug (Markdown file name without the `.md` extension). */
  slug: string;
  title: string;
  /** ISO 8601 date (`YYYY-MM-DD`). Kept as a string so sorting never depends on timezones. */
  date: string;
  tags: string[];
  /** One-line abstract used on list cards and as the RSS description. */
  summary: string;
  draft: boolean;
  /**
   * Per-item translation state (Issue #23). Absent = Japanese-only;
   * see `src/lib/translations.ts`. Posts are not translated into the
   * en tree item-by-item — this field only *declares* availability.
   */
  translations?: ItemTranslations;
  /** Markdown body rendered to HTML by remark. */
  html: string;
}

export interface GetPostsOptions {
  /** Include `draft: true` posts (preview / tests only). Default: false. */
  includeDrafts?: boolean;
}

/**
 * Parse one Markdown file into a {@link Post}.
 *
 * Throws on invalid frontmatter so a typo breaks the build immediately
 * instead of silently dropping a post.
 */
function parsePost(slug: string, raw: string): Post {
  const { data, content } = matter(raw);

  // The YAML engine parses an unquoted `date: 2026-12-12` into a Date
  // object (UTC midnight); normalize both shapes to the ISO date string.
  const rawDate = data.date instanceof Date ? data.date.toISOString().slice(0, 10) : data.date;

  if (typeof data.title !== "string" || data.title.trim().length === 0) {
    throw new Error(`Blog post "${slug}.md" is missing a non-empty "title" frontmatter field.`);
  }
  if (typeof rawDate !== "string" || !DATE_PATTERN.test(rawDate)) {
    throw new Error(
      `Blog post "${slug}.md" needs a "date" frontmatter field formatted as YYYY-MM-DD.`,
    );
  }
  if (data.tags !== undefined && !Array.isArray(data.tags)) {
    throw new Error(`Blog post "${slug}.md": "tags" frontmatter must be a list.`);
  }
  if (data.draft !== undefined && typeof data.draft !== "boolean") {
    throw new Error(`Blog post "${slug}.md": "draft" frontmatter must be a boolean.`);
  }
  assertValidItemTranslations(data.translations, `Blog post "${slug}.md"`);

  // Content is authored in-repo by trusted maintainers, so rendering with
  // remark-html (which applies its default sanitizer) is the intended
  // pipeline; the output is never derived from untrusted input.
  const html = remark().use(remarkHtml).processSync(content).toString();

  return {
    slug,
    title: data.title.trim(),
    date: rawDate,
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    summary: typeof data.summary === "string" ? data.summary.trim() : "",
    draft: data.draft === true,
    ...(data.translations !== undefined
      ? { translations: data.translations as ItemTranslations }
      : {}),
    html,
  };
}

let cachedPosts: Post[] | null = null;

/**
 * Read and parse every post in `src/content/posts/`.
 *
 * Results are cached per process (one build process renders all pages),
 * so the directory is read once per build / once per test run.
 */
export function getAllPosts(options: GetPostsOptions = {}): Post[] {
  if (cachedPosts === null) {
    cachedPosts = fs
      .readdirSync(POSTS_DIR)
      .filter((fileName) => fileName.endsWith(".md"))
      .map((fileName) => {
        const slug = fileName.replace(/\.md$/, "");
        if (!SLUG_PATTERN.test(slug)) {
          throw new Error(
            `Blog post file name "${fileName}" must be a slug matching ${SLUG_PATTERN.source}.`,
          );
        }
        return parsePost(slug, fs.readFileSync(path.join(POSTS_DIR, fileName), "utf8"));
      });
  }

  const posts = options.includeDrafts ? [...cachedPosts] : cachedPosts.filter((p) => !p.draft);

  // ISO dates sort lexicographically, so a plain string comparison is
  // enough (no Date parsing, no timezone drift between machines).
  return posts.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

/** Posts visible in the build output (`/blog` list, RSS feed). */
export function getPublishedPosts(): Post[] {
  return getAllPosts();
}

export function getPostBySlug(slug: string, options: GetPostsOptions = {}): Post | undefined {
  return getAllPosts(options).find((post) => post.slug === slug);
}

/**
 * Posts related to `post`, newest first.
 *
 * Relatedness = number of shared tags. Posts without any tag never match,
 * which keeps the list empty (and the section hidden) instead of showing
 * arbitrary "latest" links.
 */
export function getRelatedPosts(post: Post, limit = 3): Post[] {
  const related = getPublishedPosts()
    .filter((candidate) => candidate.slug !== post.slug)
    .map((candidate) => ({
      candidate,
      sharedTags: candidate.tags.filter((tag) => post.tags.includes(tag)).length,
    }))
    .filter(({ sharedTags }) => sharedTags > 0)
    .sort((a, b) => b.sharedTags - a.sharedTags || b.candidate.date.localeCompare(a.candidate.date))
    .map(({ candidate }) => candidate);

  return related.slice(0, limit);
}

/** Maximum number of posts rendered per `/blog` list page. */
export const POSTS_PER_PAGE = 10;

/**
 * One page of the `/blog` list (1-based pagination).
 *
 * Wired into the list page once the published count exceeds
 * {@link POSTS_PER_PAGE}; until then `/blog` renders everything and this
 * helper keeps the pagination contract unit-tested.
 */
export function paginatePosts(
  posts: Post[],
  page: number,
  perPage: number = POSTS_PER_PAGE,
): { items: Post[]; page: number; totalPages: number } {
  const totalPages = Math.max(1, Math.ceil(posts.length / perPage));
  const clamped = Math.min(Math.max(1, page), totalPages);
  const start = (clamped - 1) * perPage;

  return {
    items: posts.slice(start, start + perPage),
    page: clamped,
    totalPages,
  };
}
