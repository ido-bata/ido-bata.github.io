import type { Metadata } from "next";
import Link from "next/link";
import { css, cx } from "@/styled-system/css";
import { container, section, stack } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { getProjectPath, getProjectsByCategory, type Project } from "@/content/projects";
import {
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
  color: "fg",
  whiteSpace: "nowrap",
});

/**
 * English twin of the Japanese `/projects` list page (Issue #23).
 *
 * The project data is the canonical `PROJECTS` list; the visible copy
 * comes from `PROJECT_COPY_EN` (translations of the verified Japanese
 * copy). Detail links point at the English detail pages. Layout follows
 * spec §6.1 second pass: the h1, then every category as a heading +
 * rows — name → distribution state → one-line label, with a single
 * shared column/wrap contract. No card grids, no page-information rail.
 */
export default function ProjectsPageEn() {
  const byCategory = getProjectsByCategory();

  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb items={[{ href: "/en/", label: "Home" }, { label: "Projects" }]} />

      <section aria-labelledby="projects-heading" className={cx(section({ variant: "flow" }))}>
        <h1
          id="projects-heading"
          className={css({
            fontSize: { base: "3xl", md: "4xl" },
            fontWeight: "bold",
            lineHeight: "tight",
            letterSpacing: "-0.02em",
            color: "fg",
          })}
        >
          Projects
        </h1>

        {byCategory.map(([category, projects]) => (
          <div key={category} className={cx(stack({ gap: 2 }), css({ width: "100%" }))}>
            <h2
              className={css({
                fontSize: "lg",
                fontWeight: "semibold",
                color: "fg",
                letterSpacing: "-0.01em",
              })}
            >
              {PROJECT_CATEGORY_LABELS_EN[category]}
            </h2>
            <ul
              className={css({
                listStyle: "none",
                margin: 0,
                padding: 0,
                width: "100%",
              })}
            >
              {projects.map((project) => (
                <ProjectRow key={project.slug} project={project} />
              ))}
            </ul>
          </div>
        ))}
      </section>
    </main>
  );
}

function ProjectRow({ project }: { project: Project }) {
  const copy = getProjectCopyEn(project);
  return (
    <li>
      <Link
        href={`/en${getProjectPath(project)}/`}
        className={css({
          display: "flex",
          flexWrap: "wrap",
          alignItems: "baseline",
          columnGap: "3",
          rowGap: "1",
          paddingY: "3",
          color: "fg",
          textDecoration: "none",
          borderTop: "1px solid",
          borderColor: "border.hairline",
          _hover: { color: "accent" },
          _focusVisible: {
            outline: "2px solid",
            outlineColor: "accent",
            outlineOffset: "-2px",
          },
        })}
      >
        <span className={css({ fontSize: "md", fontWeight: "semibold", whiteSpace: "nowrap" })}>
          {project.name}
        </span>
        {project.statusTag === "distribution" ? (
          <span className={statusBadge}>{PROJECT_STATUS_TAG_LABELS_EN[project.statusTag]}</span>
        ) : null}
        <span className={css({ fontSize: "sm", color: "fg.muted", minWidth: 0 })}>
          {copy.listLabel}
        </span>
      </Link>
    </li>
  );
}
