import type { Metadata } from "next";
import Link from "next/link";
import { css, cx } from "@/styled-system/css";
import { container, grid, section, stack } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import {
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
 * Distribution-state badge (配布あり / ソース公開 / プレリリース).
 * Spec §6.1: a card is name + one line + state — nothing else.
 */
const statusBadge = css({
  display: "inline-flex",
  alignItems: "center",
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

      {/* Page opening — heading + one-sentence lede only. The former
          「ページ情報」rail (件数 / カテゴリ数 / 並び順) is removed per
          spec §6.1: the list itself shows the count and the order. */}
      <section aria-labelledby="projects-heading" className={cx(section({ variant: "flow" }))}>
        <div className={cx(stack({ gap: 4 }))}>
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
            ido-bataで開発・運用しているプロジェクトを、カテゴリ別に掲載しています。
          </p>
        </div>
      </section>

      {/* One section per category. The section heading already states the
          grouping, so cards carry no category chip (spec §6.1). */}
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
 * Project card — name + one-line summary + state badge only (spec §6.1).
 * Audience, the full status prose and the category chip live on the
 * detail page, which the whole card links to.
 */
function ProjectCard({ project }: { project: Project }) {
  return (
    <li>
      <Link
        href={getProjectPath(project)}
        className={cx(
          stack({ gap: 2 }),
          css({
            display: "flex",
            height: "100%",
            padding: { base: "4", md: "5" },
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
        <div className={css({ display: "flex", alignItems: "center", gap: "3" })}>
          <strong className={css({ fontSize: "lg" })}>{project.name}</strong>
          <span className={cx(statusBadge, css({ marginLeft: "auto" }))}>
            {PROJECT_STATUS_TAG_LABELS[project.statusTag]}
          </span>
        </div>
        <span className={css({ fontSize: "sm", color: "fg.muted", lineHeight: "relaxed" })}>
          {project.summary}
        </span>
      </Link>
    </li>
  );
}
