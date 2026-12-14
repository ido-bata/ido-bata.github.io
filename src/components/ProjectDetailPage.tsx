import Link from "next/link";
import Image from "next/image";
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
import {
  DEV_PLATFORM_RELATIONSHIP_EN,
  PROJECT_CATEGORY_LABELS_EN,
  PROJECT_STATUS_TAG_LABELS_EN,
  getProjectCopyEn,
} from "@/content/i18n/projects.en";
import { hasEnglishPage, toEnglishPath, type Locale } from "@/lib/i18n";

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

/** Panel / section headings, per locale (the only page-specific chrome). */
const DETAIL_LABELS: Record<
  Locale,
  {
    status: string;
    distribution: string;
    category: string;
    features: string;
    audienceUseCases: string;
    audience: string;
    useCases: string;
    environment: string;
    relationship: string;
    home: string;
  }
> = {
  ja: {
    status: "ステータス",
    distribution: "導入・配布",
    category: "カテゴリ",
    features: "できること",
    audienceUseCases: "対象者と利用例",
    audience: "対象者",
    useCases: "利用例",
    environment: "対応環境",
    relationship: "AE開発基盤の関係",
    home: "ホーム",
  },
  en: {
    status: "Status",
    distribution: "Install / distribution",
    category: "Category",
    features: "What it does",
    audienceUseCases: "Who it is for and how it is used",
    audience: "For",
    useCases: "Use cases",
    environment: "Supported environments",
    relationship: "How the AE development platform fits together",
    home: "Home",
  },
};

/**
 * Project copy + chrome for a locale. The Japanese side renders the
 * canonical `Project` fields directly; the English side overlays the
 * translations from `PROJECT_COPY_EN` (see
 * `src/content/i18n/projects.en.ts`).
 */
function localizeProject(project: Project, locale: Locale) {
  if (locale === "ja") {
    return {
      project,
      statusLabel: PROJECT_STATUS_TAG_LABELS[project.statusTag],
      categoryLabel: PROJECT_CATEGORY_LABELS[project.category],
      labels: DETAIL_LABELS.ja,
      homeHref: "/",
      linkLabel: (link: { href: string; label: string }) => link.label,
      crossLinkHref: (href: string) => href,
      relationship: DEV_PLATFORM_RELATIONSHIP,
    };
  }
  const copy = getProjectCopyEn(project);
  return {
    project: {
      ...project,
      summary: copy.summary,
      audience: copy.audience,
      features: copy.features,
      status: copy.status,
      distribution: copy.distribution,
    },
    statusLabel: PROJECT_STATUS_TAG_LABELS_EN[project.statusTag],
    categoryLabel: PROJECT_CATEGORY_LABELS_EN[project.category],
    labels: DETAIL_LABELS.en,
    homeHref: "/en/",
    linkLabel: (link: { href: string; label: string }) => copy.linkLabels[link.href] ?? link.label,
    // Internal cross-references follow the locale route contract: on the
    // en tree they point at the en twin when one exists
    // (`/projects/x` → `/en/projects/x`) and stay on the Japanese page
    // otherwise (the switcher degrades those pages to the en entry).
    crossLinkHref: (href: string) =>
      href.startsWith("/") && !href.startsWith("/en") && hasEnglishPage(href)
        ? toEnglishPath(href)
        : href,
    relationship: DEV_PLATFORM_RELATIONSHIP_EN,
  };
}

export function ProjectDetailPage({
  project,
  locale = "ja",
}: {
  project: Project;
  locale?: Locale;
}) {
  const {
    project: view,
    statusLabel,
    categoryLabel,
    labels,
    homeHref,
    linkLabel,
    crossLinkHref,
    relationship,
  } = localizeProject(project, locale);
  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb items={[{ href: homeHref, label: labels.home }, { label: view.name }]} />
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
              {view.eyebrow}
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
              {view.name}
            </h1>
            <p
              className={css({
                fontSize: { base: "md", md: "lg" },
                lineHeight: "relaxed",
                color: "fg.muted",
                maxW: "46ch",
              })}
            >
              {view.summary}
            </p>
            <div className={cx(cluster({ gap: 3 }))}>
              {view.links.map((link) => (
                <Button
                  key={link.href}
                  asChild
                  variant={link.kind === "repository" ? "solid" : "outline"}
                  size="lg"
                >
                  <a href={link.href} target="_blank" rel="noreferrer">
                    {linkLabel(link)}
                  </a>
                </Button>
              ))}
            </div>
            {view.relatedLinks?.length ? (
              <div className={cx(cluster({ gap: 3 }))}>
                {view.relatedLinks.map((link) => (
                  <Button
                    key={link.href}
                    asChild
                    variant="outline"
                    size="lg"
                    className={css({ width: "fit-content" })}
                  >
                    <Link href={crossLinkHref(link.href)}>{linkLabel(link)}</Link>
                  </Button>
                ))}
              </div>
            ) : null}
            {/* Real screenshot / diagram from the project's own repo
                (see ProjectImage's sourcing contract in projects.ts).
                Optional — most projects have no reusable one. */}
            {project.image ? (
              <figure className={cx(stack({ gap: 2 }), css({ margin: 0, minW: 0 }))}>
                <Image
                  src={project.image.src}
                  alt={project.image.alt}
                  width={2160}
                  height={1120}
                  className={css({
                    width: "100%",
                    height: "auto",
                    border: "1px solid",
                    borderColor: "border.subtle",
                    borderRadius: "lg",
                  })}
                />
                <figcaption
                  className={css({
                    fontSize: "xs",
                    lineHeight: "relaxed",
                    color: "fg.subtle",
                  })}
                >
                  {project.image.caption}
                </figcaption>
              </figure>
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
              {labels.status}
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
              {statusLabel}
            </p>
            <p className={css({ fontSize: "sm", lineHeight: "relaxed", color: "fg.DEFAULT" })}>
              {view.status}
            </p>
            {view.distribution ? (
              <>
                <h3 className={panelHeading}>{labels.distribution}</h3>
                <p className={css({ fontSize: "sm", lineHeight: "relaxed", color: "fg.DEFAULT" })}>
                  {view.distribution}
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
              {labels.category}: {categoryLabel}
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
          {labels.features}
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
          {view.features.map((feature) => (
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
      {(view.audience.length > 0 || view.useCases?.length) && (
        <section aria-labelledby="audience-heading" className={cx(section({ variant: "flow" }))}>
          <h2
            id="audience-heading"
            className={css({ fontSize: "2xl", fontWeight: "bold", color: "fg.DEFAULT" })}
          >
            {labels.audienceUseCases}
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
              <h3 className={panelHeading}>{labels.audience}</h3>
              <ul className={panelList}>
                {view.audience.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            {view.useCases?.length ? (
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
                <h3 className={panelHeading}>{labels.useCases}</h3>
                <ul className={panelList}>
                  {view.useCases.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </section>
      )}
      {/* 対応環境 — verified platform / runtime support. */}
      {view.environment?.length ? (
        <section aria-labelledby="environment-heading" className={cx(section({ variant: "flow" }))}>
          <h2
            id="environment-heading"
            className={css({ fontSize: "2xl", fontWeight: "bold", color: "fg.DEFAULT" })}
          >
            {labels.environment}
          </h2>
          <ul className={panelList}>
            {view.environment.map((item) => (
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
      {view.category === "dev-platform" ? (
        <section
          aria-labelledby="relationship-heading"
          className={cx(section({ variant: "flow" }), stack({ gap: 4 }))}
        >
          <h2
            id="relationship-heading"
            className={css({ fontSize: "2xl", fontWeight: "bold", color: "fg.DEFAULT" })}
          >
            {labels.relationship}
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
              {relationship.map((paragraph) => (
                <li key={paragraph}>{paragraph}</li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </main>
  );
}
