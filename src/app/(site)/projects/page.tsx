import type { Metadata } from "next";
import Link from "next/link";
import { css, cx } from "@/styled-system/css";
import { container, section, stack } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import {
  PROJECT_CATEGORY_LABELS,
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

const statusBadge = css({
  display: "inline-flex",
  alignItems: "center",
  paddingX: "2",
  paddingY: "0.5",
  fontSize: "xs",
  lineHeight: "none",
  borderRadius: "full",
  border: "1px solid",
  borderColor: "border.strong",
  color: "fg",
  whiteSpace: "nowrap",
});

/**
 * 一覧の行 (spec §6.1 second pass)。列/折返し契約は全行で同一:
 * 名前 → 配布状態 → 一覧専用の短い機能ラベル。配布状態は名前の隣に
 * 置いて比較できるようにする (右端へ追いやらない)。折り返しは
 * ラベル側だけが受けるので、項目ごとの行構成が揃う。
 */
function ProjectRow({ project }: { project: Project }) {
  return (
    <li>
      <Link
        href={getProjectPath(project)}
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
          <span className={statusBadge}>配布あり</span>
        ) : null}
        <span className={css({ fontSize: "sm", color: "fg.muted", minWidth: 0 })}>
          {project.listLabel}
        </span>
      </Link>
    </li>
  );
}

/**
 * /projects — one continuous information surface (second pass): the
 * h1, then every category as a heading + rows. The page opening and
 * the category descriptions are gone — the headings and the rows
 * themselves say what the list is, and states compare across a single
 * shared column contract.
 */
export default function ProjectsPage() {
  const byCategory = getProjectsByCategory();

  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb items={[{ href: "/", label: "ホーム" }, { label: "プロジェクト" }]} />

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
          プロジェクト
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
              {PROJECT_CATEGORY_LABELS[category]}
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
