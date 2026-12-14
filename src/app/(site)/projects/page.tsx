import type { Metadata } from "next";
import Link from "next/link";
import { css, cx } from "@/styled-system/css";
import { container, section, stack } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import {
  PROJECT_CATEGORY_DESCRIPTIONS,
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
 * 一覧の行 (spec §6.1 second pass): 名前 + 一覧専用の短い機能ラベル。
 * 配布状態は判断に必要な「配布あり」だけ badge で示す (ソース公開 /
 * プレリリースの区別は詳細ページの 現状と制約 が担う)。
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
          gap: "3",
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
        <span className={css({ fontSize: "md", fontWeight: "semibold" })}>{project.name}</span>
        <span className={css({ fontSize: "sm", color: "fg.muted", minWidth: 0 })}>
          {project.listLabel}
        </span>
        {project.statusTag === "distribution" ? (
          <span className={cx(statusBadge, css({ marginLeft: "auto" }))}>配布あり</span>
        ) : null}
      </Link>
    </li>
  );
}

/**
 * /projects — one continuous information surface (second pass): the
 * page opening, then every category as a heading + rows, no card grids
 * and no giant gaps between sections.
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

        {byCategory.map(([category, projects]) => (
          <div
            key={category}
            className={cx(stack({ gap: 2 }), css({ width: "100%", marginTop: "6" }))}
          >
            <h2
              className={css({
                fontSize: "xl",
                fontWeight: "semibold",
                color: "fg",
                letterSpacing: "-0.01em",
              })}
            >
              {PROJECT_CATEGORY_LABELS[category]}
            </h2>
            <p
              className={css({
                fontSize: "sm",
                color: "fg.muted",
                lineHeight: "relaxed",
                margin: 0,
              })}
            >
              {PROJECT_CATEGORY_DESCRIPTIONS[category]}
            </p>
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
