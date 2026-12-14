import type { Metadata } from "next";
import Link from "next/link";
import { css, cx } from "@/styled-system/css";
import { container, grid, section, stack } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import {
  PROJECTS,
  PROJECT_CATEGORY_DESCRIPTIONS,
  PROJECT_CATEGORY_LABELS,
  PROJECT_STATUS_TAG_LABELS,
  getProjectPath,
  getProjectsByCategory,
  type Project,
} from "@/content/projects";
import { japanesePageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  alternates: japanesePageAlternates("/projects"),
  title: "プロジェクト",
  description: "ido-bataで開発・運用しているプロジェクトの一覧。",
};

/**
 * Category chip rendered on every project card. The category label is
 * the primary grouping signal (spec §A: 利用目的とカテゴリが識別可能),
 * so it appears both on the section headers and on each card — a card
 * is never read out of context.
 */
const categoryChip = css({
  display: "inline-flex",
  alignItems: "center",
  paddingX: "2",
  paddingY: "1",
  fontSize: "xs",
  lineHeight: "none",
  borderRadius: "full",
  bg: "bg.subtle",
  color: "fg.muted",
  border: "1px solid",
  borderColor: "border.subtle",
});

/**
 * Distribution-state badge (配布あり / ソース公開 / プレリリース).
 * Distinct colour from the category chip so state and grouping are not
 * confused at a glance.
 */
const statusBadge = css({
  display: "inline-flex",
  alignItems: "center",
  gap: "1",
  paddingX: "2",
  paddingY: "1",
  fontSize: "xs",
  lineHeight: "none",
  borderRadius: "full",
  border: "1px solid",
  borderColor: "border.strong",
  color: "fg.DEFAULT",
  whiteSpace: "nowrap",
});

export default function ProjectsPage() {
  const byCategory = getProjectsByCategory();

  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb items={[{ href: "/", label: "ホーム" }, { label: "プロジェクト" }]} />

      {/* Page-opening band — left rail (eyebrow / h1 / lede) + right
          rail (page metadata surface). Same 7 + 5 split the rest of
          the content pages use (channels / faq / news / rules / welcome
          / not-found) so the page-edge alignment is held across the
          site and the header reads at the same width as every other
          content page. */}
      <section aria-labelledby="projects-heading" className={cx(section({ variant: "flow" }))}>
        <div className={cx(grid({ cols: 12, gap: 6 }))}>
          <div className={cx(stack({ gap: 4 }), css({ gridColumn: { base: "1", md: "span 7" } }))}>
            <p
              className={css({
                fontSize: "xs",
                fontWeight: "medium",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "fg.muted",
              })}
            >
              Projects
            </p>
            <h1
              id="projects-heading"
              className={css({
                fontSize: { base: "3xl", md: "4xl" },
                fontWeight: "bold",
                lineHeight: "tight",
                letterSpacing: "-0.02em",
                color: "fg.DEFAULT",
              })}
            >
              プロジェクト
            </h1>
            <p
              className={css({
                fontSize: "md",
                color: "fg.muted",
                lineHeight: "relaxed",
                maxW: "48ch",
              })}
            >
              ido-bataで開発・運用しているプロジェクトを、カテゴリ別に掲載しています。各ページから機能・対象者・配布状況を確認できます。
            </p>
          </div>

          <aside
            aria-label="ページ情報"
            className={cx(
              stack({ gap: 3 }),
              css({
                gridColumn: { base: "1", md: "span 5" },
                bg: "bg.subtle",
                borderRadius: "lg",
                padding: { base: "5", md: "6" },
                border: "1px solid",
                borderColor: "border.subtle",
                alignSelf: "stretch",
              }),
            )}
          >
            <p
              className={css({
                fontSize: "xs",
                fontWeight: "medium",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "fg.subtle",
              })}
            >
              ページ情報
            </p>
            <dl
              className={css({
                display: "grid",
                gridTemplateColumns: "auto 1fr",
                columnGap: "4",
                rowGap: "3",
                margin: 0,
                fontSize: "sm",
              })}
            >
              <dt className={css({ color: "fg.muted" })}>掲載数</dt>
              <dd className={css({ color: "fg.DEFAULT", margin: 0 })}>{PROJECTS.length}</dd>
              <dt className={css({ color: "fg.muted" })}>カテゴリ</dt>
              <dd className={css({ color: "fg.DEFAULT", margin: 0 })}>{byCategory.length}区分</dd>
              <dt className={css({ color: "fg.muted" })}>並び順</dt>
              <dd className={css({ color: "fg.DEFAULT", margin: 0 })}>カテゴリ別 / 追加順</dd>
            </dl>
          </aside>
        </div>
      </section>

      {/* One section per category. Sections are separated by a heading
          + description so the grouping is announced to assistive tech
          and scannable visually — the list is never one undifferentiated
          grid of uniform cards. */}
      {byCategory.map(([category, projects]) => (
        <section
          key={category}
          aria-labelledby={`category-${category}-heading`}
          className={cx(section({ variant: "flow" }))}
        >
          <div className={cx(stack({ gap: 2 }))}>
            <h2
              id={`category-${category}-heading`}
              className={css({ fontSize: "2xl", fontWeight: "bold", color: "fg.DEFAULT" })}
            >
              {PROJECT_CATEGORY_LABELS[category]}
            </h2>
            <p className={css({ fontSize: "sm", color: "fg.muted", lineHeight: "relaxed" })}>
              {PROJECT_CATEGORY_DESCRIPTIONS[category]}
            </p>
          </div>

          <ul
            className={cx(
              grid({ cols: 2, gap: 6 }),
              css({ listStyle: "none", margin: 0, padding: 0 }),
            )}
          >
            {projects.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}

/**
 * Project card — deliberately richer than the previous uniform
 * eyebrow/name/summary rows. Each card carries, in addition to the
 * summary: category chip, distribution-state badge, the audience line
 * (対象者) and the current-state line, so a visitor can decide whether
 * a project applies to them without opening the detail page.
 */
function ProjectCard({ project }: { project: Project }) {
  return (
    <li>
      <Link
        href={getProjectPath(project)}
        className={cx(
          stack({ gap: 3 }),
          css({
            display: "flex",
            height: "100%",
            padding: { base: "5", md: "6" },
            border: "1px solid",
            borderColor: "border.subtle",
            borderRadius: "lg",
            color: "fg.DEFAULT",
            textDecoration: "none",
            _hover: { bg: "bg.subtle", borderColor: "border.strong" },
            _focusVisible: {
              outlineWidth: "2px",
              outlineStyle: "solid",
              outlineColor: "accent",
              outlineOffset: "2px",
            },
          }),
        )}
      >
        <div className={css({ display: "flex", alignItems: "center", gap: "2", flexWrap: "wrap" })}>
          <span className={categoryChip}>{PROJECT_CATEGORY_LABELS[project.category]}</span>
          <span className={statusBadge}>{PROJECT_STATUS_TAG_LABELS[project.statusTag]}</span>
          <span className={css({ fontSize: "xs", color: "fg.subtle", marginLeft: "auto" })}>
            {project.eyebrow}
          </span>
        </div>
        <strong className={css({ fontSize: "xl" })}>{project.name}</strong>
        <span className={css({ color: "fg.muted", lineHeight: "relaxed" })}>{project.summary}</span>
        <span className={css({ fontSize: "sm", color: "fg.muted", lineHeight: "relaxed" })}>
          対象: {project.audience.join(" / ")}
        </span>
        <span className={css({ fontSize: "sm", color: "fg.subtle", lineHeight: "relaxed" })}>
          {project.status}
        </span>
      </Link>
    </li>
  );
}
