import type { Metadata } from "next";
import Link from "next/link";
import { css, cx } from "@/styled-system/css";
import { container, grid, section, stack } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { PROJECTS, getProjectPath, getProjectsByCategory, type Project } from "@/content/projects";
import {
  PROJECT_CATEGORY_DESCRIPTIONS_EN,
  PROJECT_CATEGORY_LABELS_EN,
  PROJECT_STATUS_TAG_LABELS_EN,
  getProjectCopyEn,
} from "@/content/i18n/projects.en";
import { englishPageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Projects developed and operated by the ido-bata community. (English version of /projects)",
  alternates: englishPageAlternates("/projects"),
};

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

/**
 * English twin of the Japanese `/projects` list page (Issue #23).
 *
 * The project data is the canonical `PROJECTS` list; the visible copy
 * comes from `PROJECT_COPY_EN` (translations of the verified Japanese
 * copy). Detail links point at the English detail pages.
 */
export default function ProjectsPageEn() {
  const byCategory = getProjectsByCategory();

  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb items={[{ href: "/en/", label: "Home" }, { label: "Projects" }]} />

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
              Projects
            </h1>
            <p
              className={css({
                fontSize: "md",
                color: "fg.muted",
                lineHeight: "relaxed",
                maxW: "48ch",
              })}
            >
              Projects developed and operated by the ido-bata community, grouped by category. Each
              page covers what it does, who it is for and how it is distributed.
            </p>
          </div>

          <aside
            aria-label="Page information"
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
              Page information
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
              <dt className={css({ color: "fg.muted" })}>Listed</dt>
              <dd className={css({ color: "fg.DEFAULT", margin: 0 })}>{PROJECTS.length}</dd>
              <dt className={css({ color: "fg.muted" })}>Categories</dt>
              <dd className={css({ color: "fg.DEFAULT", margin: 0 })}>{byCategory.length}</dd>
              <dt className={css({ color: "fg.muted" })}>Order</dt>
              <dd className={css({ color: "fg.DEFAULT", margin: 0 })}>By category / added order</dd>
            </dl>
          </aside>
        </div>
      </section>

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
              {PROJECT_CATEGORY_LABELS_EN[category]}
            </h2>
            <p className={css({ fontSize: "sm", color: "fg.muted", lineHeight: "relaxed" })}>
              {PROJECT_CATEGORY_DESCRIPTIONS_EN[category]}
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

function ProjectCard({ project }: { project: Project }) {
  const copy = getProjectCopyEn(project);
  return (
    <li>
      <Link
        href={`/en${getProjectPath(project)}/`}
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
          <span className={categoryChip}>{PROJECT_CATEGORY_LABELS_EN[project.category]}</span>
          <span className={statusBadge}>{PROJECT_STATUS_TAG_LABELS_EN[project.statusTag]}</span>
          <span className={css({ fontSize: "xs", color: "fg.subtle", marginLeft: "auto" })}>
            {project.eyebrow}
          </span>
        </div>
        <strong className={css({ fontSize: "xl" })}>{project.name}</strong>
        <span className={css({ color: "fg.muted", lineHeight: "relaxed" })}>{copy.summary}</span>
        <span className={css({ fontSize: "sm", color: "fg.muted", lineHeight: "relaxed" })}>
          For: {copy.audience.join(" / ")}
        </span>
        <span className={css({ fontSize: "sm", color: "fg.subtle", lineHeight: "relaxed" })}>
          {copy.status}
        </span>
      </Link>
    </li>
  );
}
