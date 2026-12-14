import Link from "next/link";
import Image from "next/image";
import { css, cx } from "@/styled-system/css";
import { cluster, container, section, stack } from "@/styles/recipes";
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
 * Sub-labels inside the 使い方・導入 body section (導入・配布 / 利用例 /
 * 対応環境). Mirrors the small uppercase heading voice the page already
 * used, without reintroducing card chrome around them (spec §7).
 */
const groupHeading = css({
  fontSize: "xs",
  fontWeight: "medium",
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  color: "fg.muted",
});

/** h2 for each body block (概要 / 使い方・導入 / 現状と制約 / …). */
const bodyHeading = css({
  fontSize: "2xl",
  fontWeight: "bold",
  color: "fg.DEFAULT",
});

/**
 * Plain reading list for the body sections. Spec §7: lists are lines —
 * no bordered cards, no grid of panels; hierarchy comes from the
 * headings and whitespace alone.
 */
const bodyList = css({
  margin: 0,
  paddingInlineStart: "5",
  display: "flex",
  flexDirection: "column",
  gap: "2",
  fontSize: "sm",
  lineHeight: "relaxed",
  color: "fg.DEFAULT",
  listStyleType: "disc",
});

/** Body copy paragraph (distribution / status prose). */
const bodyText = css({
  margin: 0,
  fontSize: "sm",
  lineHeight: "relaxed",
  color: "fg.DEFAULT",
});

/**
 * Section headings + meta-line wording per locale (the only
 * page-specific chrome). Spec §6.2: category, distribution state and
 * audience collapse into ONE meta line under the title, so there are
 * no separate category / status / audience labels anymore.
 */
const DETAIL_LABELS: Record<
  Locale,
  {
    home: string;
    overview: string;
    usage: string;
    install: string;
    useCases: string;
    environment: string;
    constraints: string;
    relationship: string;
    /** Meta-line prefix + joiner for the audience segment ("対象: …"). */
    audiencePrefix: string;
    audienceJoiner: string;
  }
> = {
  ja: {
    home: "ホーム",
    overview: "概要",
    usage: "使い方・導入",
    install: "導入・配布",
    useCases: "利用例",
    environment: "対応環境",
    constraints: "現状と制約",
    relationship: "AE開発基盤の関係",
    audiencePrefix: "対象: ",
    audienceJoiner: "、",
  },
  en: {
    home: "Home",
    overview: "Overview",
    usage: "Usage & installation",
    install: "Install / distribution",
    useCases: "Use cases",
    environment: "Supported environments",
    constraints: "Current status & constraints",
    relationship: "How the AE development platform fits together",
    audiencePrefix: "For: ",
    audienceJoiner: ", ",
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

  // Spec §6.2: category · distribution state · audience, merged into a
  // single line under the title instead of separate panels / chips.
  const metaLine = [
    categoryLabel,
    statusLabel,
    `${labels.audiencePrefix}${view.audience.join(labels.audienceJoiner)}`,
  ].join(" · ");

  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb items={[{ href: homeHref, label: labels.home }, { label: view.name }]} />
      {/* 上部 (spec §6.2): name + one-line summary + primary action
          links + the screenshot, when the project has a real one. */}
      <section aria-labelledby="project-heading" className={cx(section({ variant: "flow" }))}>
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
              fontSize: "sm",
              lineHeight: "relaxed",
              color: "fg.muted",
            })}
          >
            {metaLine}
          </p>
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
        </div>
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
        {/* Internal cross-references — lighter chrome than the primary
            action links, but every link stays on the page. */}
        {view.relatedLinks?.length ? (
          <div className={cx(cluster({ gap: 3 }))}>
            {view.relatedLinks.map((link) => (
              <Button
                key={link.href}
                asChild
                variant="ghost"
                size="sm"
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
          <figure className={cx(stack({ gap: 2 }), css({ margin: 0, minW: 0, width: "100%" }))}>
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
      </section>
      {/* 本文 (spec §6.2): 概要 → 使い方/導入 → 制約 — plain reading
          flow, no panel chrome. 概要 carries the feature list (the
          one-line summary lives in the top block above). */}
      <section
        aria-labelledby="overview-heading"
        className={cx(section({ variant: "prose" }), stack({ gap: 4 }))}
      >
        <h2 id="overview-heading" className={bodyHeading}>
          {labels.overview}
        </h2>
        <ul className={bodyList}>
          {view.features.map((feature) => (
            <li key={feature}>{feature}</li>
          ))}
        </ul>
      </section>
      <section
        aria-labelledby="usage-heading"
        className={cx(section({ variant: "prose" }), stack({ gap: 5 }))}
      >
        <h2 id="usage-heading" className={bodyHeading}>
          {labels.usage}
        </h2>
        {view.distribution ? (
          <div className={cx(stack({ gap: 2 }))}>
            <h3 className={groupHeading}>{labels.install}</h3>
            <p className={bodyText}>{view.distribution}</p>
          </div>
        ) : null}
        {view.useCases?.length ? (
          <div className={cx(stack({ gap: 2 }))}>
            <h3 className={groupHeading}>{labels.useCases}</h3>
            <ul className={bodyList}>
              {view.useCases.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ) : null}
        {view.environment?.length ? (
          <div className={cx(stack({ gap: 2 }))}>
            <h3 className={groupHeading}>{labels.environment}</h3>
            <ul className={bodyList}>
              {view.environment.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>
      {/* 制約 — the project's own current-state prose, including its
          honest limits (unverified platforms, unshipped features). */}
      <section
        aria-labelledby="constraints-heading"
        className={cx(section({ variant: "prose" }), stack({ gap: 4 }))}
      >
        <h2 id="constraints-heading" className={bodyHeading}>
          {labels.constraints}
        </h2>
        <p className={bodyText}>{view.status}</p>
      </section>
      {/* AE開発基盤の関係 — the dev-platform projects are rendered with
          the relationship narrative sourced from their READMEs, so the
          platform reads as one picture instead of four unrelated repos. */}
      {view.category === "dev-platform" ? (
        <section
          aria-labelledby="relationship-heading"
          className={cx(section({ variant: "prose" }), stack({ gap: 4 }))}
        >
          <h2 id="relationship-heading" className={bodyHeading}>
            {labels.relationship}
          </h2>
          <div className={cx(stack({ gap: 3 }))}>
            {relationship.map((paragraph) => (
              <p key={paragraph} className={bodyText}>
                {paragraph}
              </p>
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
