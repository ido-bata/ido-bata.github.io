import Link from "next/link";
import { css, cx } from "@/styled-system/css";
import { cluster, container, grid, section, stack } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import {
  PROJECT_CATEGORY_LABELS,
  PROJECT_STATUS_TAG_LABELS,
  DEV_PLATFORM_RELATIONSHIP,
  type Project,
} from "@/content/projects";

/**
 * Small side-heading used by the fact panels below. Mirrors the
 * "ステータス" heading style the page already used, so every panel
 * reads with the same label voice.
 */
const panelHeading = css({
  fontSize: "xs",
  fontWeight: "medium",
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  color: "fg.muted",
});

const panelList = css({
  margin: 0,
  padding: 0,
  listStyle: "none",
  display: "flex",
  flexDirection: "column",
  gap: "2",
  fontSize: "sm",
  lineHeight: "relaxed",
  color: "fg.DEFAULT",
});

export function ProjectDetailPage({ project }: { project: Project }) {
  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb items={[{ href: "/", label: "ホーム" }, { label: project.name }]} />
      <section aria-labelledby="project-heading" className={cx(section({ variant: "flow" }))}>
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
              {project.eyebrow}
            </p>
            <h1
              id="project-heading"
              className={css({
                fontSize: { base: "3xl", md: "4xl" },
                fontWeight: "bold",
                lineHeight: "tight",
                color: "fg.DEFAULT",
              })}
            >
              {project.name}
            </h1>
            <p
              className={css({
                fontSize: { base: "md", md: "lg" },
                lineHeight: "relaxed",
                color: "fg.muted",
                maxW: "46ch",
              })}
            >
              {project.summary}
            </p>
            <div className={cx(cluster({ gap: 3 }))}>
              {project.links.map((link) => (
                <Button
                  key={link.href}
                  asChild
                  variant={link.kind === "repository" ? "solid" : "outline"}
                  size="lg"
                >
                  <a href={link.href} target="_blank" rel="noreferrer">
                    {link.label}
                  </a>
                </Button>
              ))}
            </div>
            {project.relatedLinks?.length ? (
              <div className={cx(cluster({ gap: 3 }))}>
                {project.relatedLinks.map((link) => (
                  <Button
                    key={link.href}
                    asChild
                    variant="outline"
                    size="lg"
                    className={css({ width: "fit-content" })}
                  >
                    <Link href={link.href}>{link.label}</Link>
                  </Button>
                ))}
              </div>
            ) : null}
          </div>
          <aside
            aria-labelledby="project-status-heading"
            className={cx(
              stack({ gap: 3 }),
              css({
                gridColumn: { base: "1", md: "span 5" },
                bg: "bg.subtle",
                border: "1px solid",
                borderColor: "border.subtle",
                borderRadius: "lg",
                padding: { base: "5", md: "6" },
              }),
            )}
          >
            <h2 id="project-status-heading" className={panelHeading}>
              ステータス
            </h2>
            <p
              className={css({
                fontSize: "xs",
                lineHeight: "none",
                alignSelf: "start",
                paddingX: "2",
                paddingY: "1",
                borderRadius: "full",
                border: "1px solid",
                borderColor: "border.strong",
                color: "fg.DEFAULT",
              })}
            >
              {PROJECT_STATUS_TAG_LABELS[project.statusTag]}
            </p>
            <p className={css({ fontSize: "sm", lineHeight: "relaxed", color: "fg.DEFAULT" })}>
              {project.status}
            </p>
            {project.distribution ? (
              <>
                <h3 className={panelHeading}>導入・配布</h3>
                <p className={css({ fontSize: "sm", lineHeight: "relaxed", color: "fg.DEFAULT" })}>
                  {project.distribution}
                </p>
              </>
            ) : null}
            <p
              className={css({
                fontSize: "xs",
                color: "fg.subtle",
                lineHeight: "none",
              })}
            >
              カテゴリ: {PROJECT_CATEGORY_LABELS[project.category]}
            </p>
          </aside>
        </div>
      </section>
      <section
        aria-labelledby="features-heading"
        className={cx(section({ variant: "flow" }), stack({ gap: 5 }))}
      >
        <h2
          id="features-heading"
          className={css({ fontSize: "2xl", fontWeight: "bold", color: "fg.DEFAULT" })}
        >
          できること
        </h2>
        <ul
          className={cx(
            // 3-up feature grid using the shared `grid({})` recipe
            // so each cell uses `minmax(0, 1fr)` and the row never
            // overflows the container on long feature copy.
            grid({ cols: 3, gap: 4 }),
            css({ listStyle: "none", padding: 0, margin: 0 }),
          )}
        >
          {project.features.map((feature) => (
            <li
              key={feature}
              className={css({
                padding: "5",
                border: "1px solid",
                borderColor: "border.subtle",
                borderRadius: "lg",
                color: "fg.DEFAULT",
                lineHeight: "relaxed",
              })}
            >
              {feature}
            </li>
          ))}
        </ul>
      </section>
      {/* 対象者 / 利用例 — spec §A detail fields. Two panels side by
          side on the 12-col coordinate system so the detail page reads
          as facts, not marketing. */}
      {(project.audience.length > 0 || project.useCases?.length) && (
        <section aria-labelledby="audience-heading" className={cx(section({ variant: "flow" }))}>
          <h2
            id="audience-heading"
            className={css({ fontSize: "2xl", fontWeight: "bold", color: "fg.DEFAULT" })}
          >
            対象者と利用例
          </h2>
          <div className={cx(grid({ cols: 2, gap: 6 }))}>
            <div
              className={cx(
                stack({ gap: 3 }),
                css({
                  padding: { base: "5", md: "6" },
                  border: "1px solid",
                  borderColor: "border.subtle",
                  borderRadius: "lg",
                }),
              )}
            >
              <h3 className={panelHeading}>対象者</h3>
              <ul className={panelList}>
                {project.audience.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            {project.useCases?.length ? (
              <div
                className={cx(
                  stack({ gap: 3 }),
                  css({
                    padding: { base: "5", md: "6" },
                    border: "1px solid",
                    borderColor: "border.subtle",
                    borderRadius: "lg",
                  }),
                )}
              >
                <h3 className={panelHeading}>利用例</h3>
                <ul className={panelList}>
                  {project.useCases.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </section>
      )}
      {/* 対応環境 — verified platform / runtime support. */}
      {project.environment?.length ? (
        <section aria-labelledby="environment-heading" className={cx(section({ variant: "flow" }))}>
          <h2
            id="environment-heading"
            className={css({ fontSize: "2xl", fontWeight: "bold", color: "fg.DEFAULT" })}
          >
            対応環境
          </h2>
          <ul className={panelList}>
            {project.environment.map((item) => (
              <li
                key={item}
                className={css({
                  padding: "3",
                  border: "1px solid",
                  borderColor: "border.subtle",
                  borderRadius: "lg",
                })}
              >
                {item}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {/* AE開発基盤の関係 — the dev-platform projects are rendered with
          the relationship narrative sourced from their READMEs, so the
          platform reads as one picture instead of four unrelated repos. */}
      {project.category === "dev-platform" ? (
        <section
          aria-labelledby="relationship-heading"
          className={cx(section({ variant: "flow" }), stack({ gap: 4 }))}
        >
          <h2
            id="relationship-heading"
            className={css({ fontSize: "2xl", fontWeight: "bold", color: "fg.DEFAULT" })}
          >
            AE開発基盤の関係
          </h2>
          <div
            className={css({
              padding: { base: "5", md: "6" },
              bg: "bg.subtle",
              border: "1px solid",
              borderColor: "border.subtle",
              borderRadius: "lg",
            })}
          >
            <ul className={panelList}>
              {DEV_PLATFORM_RELATIONSHIP.map((paragraph) => (
                <li key={paragraph}>{paragraph}</li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </main>
  );
}
