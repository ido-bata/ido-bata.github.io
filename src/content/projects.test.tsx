import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { ProjectDetailPage } from "@/components/ProjectDetailPage";
import ProjectsPage from "@/app/(site)/projects/page";
import {
  FEATURED_PROJECTS,
  HOMEPAGE_FEATURED_PROJECT_SLUGS,
  PROJECTS,
  PROJECT_CATEGORIES,
  PROJECT_CATEGORY_LABELS,
  PROJECT_STATUS_TAGS,
  PROJECT_STATUS_TAG_LABELS,
  DEV_PLATFORM_RELATIONSHIP,
  getProject,
  getProjectPath,
  getProjectsByCategory,
} from "./projects";

/**
 * Contract tests for the project catalog (spec §A,
 * docs/spec/site-expansion-0-6-0.md): every public org repository is
 * listed, every entry is complete and internally consistent, and every
 * project is reachable from the list page and renders a detail page.
 *
 * Facts in `projects.ts` must each carry a fetch-date comment; the
 * tests below check structure and coherence, not the facts themselves.
 */

// vitest runs with `globals: false`, so RTL's automatic cleanup does
// not register — clean up explicitly between tests.
afterEach(cleanup);

/** Expected public org repositories (fetched 2026-12-13, spec §A). */
const EXPECTED_PROJECT_SLUGS = [
  "layer-note",
  "server-bot",
  "ty-plus",
  "ae-devtools",
  "ae-a8n",
  "ae-test",
  "aepic",
  "website",
];

/** Repositories with no GitHub releases (verified 2026-12-13, second
 * sweep pass — aepic published v0.1.0 the same day and no longer
 * belongs here). */
const SLUGS_WITHOUT_RELEASES = new Set(["layer-note", "ae-test"]);

describe("projects catalog", () => {
  it("lists all 8 public organization projects (ae-farm is private and excluded)", () => {
    expect(PROJECTS.map((project) => project.slug)).toEqual(EXPECTED_PROJECT_SLUGS);
  });

  it("keeps slugs unique and derives a route per project", () => {
    expect(new Set(PROJECTS.map(({ slug }) => slug)).size).toBe(PROJECTS.length);
    for (const project of PROJECTS) {
      expect(getProjectPath(project)).toBe(`/projects/${project.slug}`);
      expect(getProject(project.slug)).toBe(project);
    }
  });

  it("gives every project a complete, valid data shape", () => {
    for (const project of PROJECTS) {
      expect(project.name.length, project.slug).toBeGreaterThan(0);
      expect(project.eyebrow.length, project.slug).toBeGreaterThan(0);
      expect(project.summary.length, project.slug).toBeGreaterThan(0);
      expect(project.status.length, project.slug).toBeGreaterThan(0);
      expect(PROJECT_CATEGORIES, `${project.slug}: category must be a known category`).toContain(
        project.category,
      );
      expect(
        PROJECT_STATUS_TAGS,
        `${project.slug}: statusTag must be a known status tag`,
      ).toContain(project.statusTag);
      expect(
        project.audience.length,
        `${project.slug}: 対象者 is a required detail field`,
      ).toBeGreaterThan(0);
      expect(
        project.features.length,
        `${project.slug}: 機能 is a required detail field`,
      ).toBeGreaterThan(0);
      expect(
        project.links.length,
        `${project.slug}: at least one real link is required`,
      ).toBeGreaterThan(0);

      for (const link of project.links) {
        // Every link is either an internal route or an absolute https URL.
        expect(
          link.href.startsWith("https://") || link.href.startsWith("/"),
          `${project.slug}: ${link.href}`,
        ).toBe(true);
        expect(link.label.length).toBeGreaterThan(0);
      }

      for (const related of project.relatedLinks ?? []) {
        // Internal cross-references always omit `kind` (see ProjectLink
        // JSDoc) and point at site routes.
        expect(related.href.startsWith("/")).toBe(true);
        expect("kind" in related).toBe(false);
      }
    }
  });

  it("only embeds images sourced from the project's own repository under a recorded license", () => {
    for (const project of PROJECTS) {
      if (!project.image) continue;
      // The binary lives inside this repo's static assets, not a
      // third-party or hotlinked origin.
      expect(
        project.image.src.startsWith("/projects/"),
        `${project.slug}: image src must be a self-hosted /projects/ asset`,
      ).toBe(true);
      // The source file it was copied from must be in the project's
      // own GitHub repository.
      expect(
        project.image.sourceUrl.startsWith("https://github.com/ido-bata/"),
        `${project.slug}: image sourceUrl must point into the org's repos`,
      ).toBe(true);
      // The reuse is licensed and described for the reader.
      expect(project.image.license.length, project.slug).toBeGreaterThan(0);
      expect(project.image.alt.length, project.slug).toBeGreaterThan(0);
      expect(project.image.caption.length, project.slug).toBeGreaterThan(0);
    }
    // The screenshot contract is deliberately narrow: no entry may
    // reference a fabricated image path that is not in the public
    // assets directory. Keeping the set explicit makes an unverified
    // addition visible in review.
    expect(PROJECTS.filter((project) => project.image).map((project) => project.slug)).toEqual([
      "ty-plus",
    ]);
  });

  it("only claims a releases link where GitHub Releases exist", () => {
    for (const project of PROJECTS) {
      const hasReleasesLink = project.links.some((link) => link.kind === "releases");
      if (SLUGS_WITHOUT_RELEASES.has(project.slug)) {
        // A "releases" link would point at an empty page — the link
        // must be absent.
        expect(hasReleasesLink, project.slug).toBe(false);
      } else {
        expect(hasReleasesLink, project.slug).toBe(true);
      }
    }
  });

  it("names every detail field the spec requires", () => {
    for (const project of PROJECTS) {
      // 機能 / 対象者 / 利用例 / 現行状態 / 対応環境 / 導入・配布 /
      // 実在する導線 / 関連プロジェクト.
      expect(project.features.length).toBeGreaterThan(0);
      expect(project.audience.length).toBeGreaterThan(0);
      if (project.useCases) expect(project.useCases.length).toBeGreaterThan(0);
      if (project.environment) expect(project.environment.length).toBeGreaterThan(0);
      if (project.distribution) expect(project.distribution.length).toBeGreaterThan(0);
    }
  });
});

describe("projects categories", () => {
  it("groups every project exactly once under the three canonical categories", () => {
    const grouped = getProjectsByCategory();
    expect(grouped.map(([category]) => category)).toEqual([...PROJECT_CATEGORIES]);
    const groupedSlugs = grouped.flatMap(([, projects]) => projects.map(({ slug }) => slug));
    expect([...groupedSlugs].sort()).toEqual([...PROJECTS.map(({ slug }) => slug)].sort());
    expect(new Set(groupedSlugs).size).toBe(groupedSlugs.length);
    for (const [category, projects] of grouped) {
      for (const project of projects) {
        expect(project.category).toBe(category);
      }
    }
  });

  it("labels every category and status tag in Japanese", () => {
    for (const category of PROJECT_CATEGORIES) {
      expect(PROJECT_CATEGORY_LABELS[category].length).toBeGreaterThan(0);
    }
    for (const tag of PROJECT_STATUS_TAGS) {
      expect(PROJECT_STATUS_TAG_LABELS[tag].length).toBeGreaterThan(0);
    }
  });

  it("explains the AE dev-platform relationships from primary sources", () => {
    expect(DEV_PLATFORM_RELATIONSHIP.length).toBeGreaterThanOrEqual(3);
    const narrative = DEV_PLATFORM_RELATIONSHIP.join(" ");
    for (const name of ["ae-devtools", "ae-a8n", "ae-test", "aepic"]) {
      expect(narrative).toContain(name);
    }
    const devPlatform = getProjectsByCategory().find(([category]) => category === "dev-platform");
    expect(devPlatform?.[1].map((project) => project.slug)).toEqual([
      "ae-devtools",
      "ae-a8n",
      "ae-test",
      "aepic",
    ]);
  });
});

describe("home page featured selection", () => {
  it("is judgment-driven: every curated slug resolves, uncapped", () => {
    expect(FEATURED_PROJECTS.length).toBe(HOMEPAGE_FEATURED_PROJECT_SLUGS.length);
    for (const [index, slug] of HOMEPAGE_FEATURED_PROJECT_SLUGS.entries()) {
      expect(FEATURED_PROJECTS[index].slug).toBe(slug);
    }
    // The selection is curated, not "the first N entries of PROJECTS":
    // no featured project sits at the same index in PROJECTS as it
    // does in the featured row.
    for (const [index, featured] of FEATURED_PROJECTS.entries()) {
      expect(PROJECTS[index]).not.toBe(featured);
    }
  });
});

describe("Projects page (/projects)", () => {
  it("renders a section per category and a reachable link per project", () => {
    render(<ProjectsPage />);

    for (const [category] of getProjectsByCategory()) {
      expect(
        screen.getByRole("heading", { level: 2, name: PROJECT_CATEGORY_LABELS[category] }),
      ).toBeTruthy();
    }

    for (const project of PROJECTS) {
      // Match by href: card copy can legitimately mention another
      // project's name (e.g. ae-a8n's audience line), so name-based
      // queries would be ambiguous.
      const link = screen
        .getAllByRole("link")
        .find((anchor) => anchor.getAttribute("href") === getProjectPath(project));
      expect(link, `${project.slug} must be linked from the list`).toBeTruthy();
    }
  });

  it("removes the page-information rail (spec §6.1)", () => {
    render(<ProjectsPage />);
    // 件数・カテゴリ数・並び順の自己記述ブロックは全廃 — 件数は一覧そのものが示す。
    expect(screen.queryByLabelText("ページ情報")).toBeNull();
  });
});

describe("Project detail page", () => {
  it.each(PROJECTS.map((project) => [project.slug, project] as const))(
    "renders the §6.2 detail template for %s",
    (_, project) => {
      render(<ProjectDetailPage project={project} />);

      expect(screen.getByRole("heading", { level: 1, name: project.name })).toBeTruthy();
      expect(screen.getByRole("heading", { level: 2, name: "概要" })).toBeTruthy();
      expect(screen.getByRole("heading", { level: 2, name: "使い方・導入" })).toBeTruthy();
      expect(screen.getByRole("heading", { level: 2, name: "現状と制約" })).toBeTruthy();
      if (project.category === "dev-platform") {
        expect(screen.getByRole("heading", { level: 2, name: "AE開発基盤の関係" })).toBeTruthy();
      }

      // Spec §6.2: category / distribution state / audience merge into
      // ONE meta line under the title — the separate status panel,
      // category line and audience panel are gone.
      const metaLine = [
        PROJECT_CATEGORY_LABELS[project.category],
        PROJECT_STATUS_TAG_LABELS[project.statusTag],
        `対象: ${project.audience.join("、")}`,
      ].join(" · ");
      expect(screen.getByText(metaLine)).toBeTruthy();
      expect(screen.queryByText("ステータス")).toBeNull();

      for (const link of project.links) {
        const anchors = screen.getAllByRole("link", { name: link.label });
        expect(anchors.some((anchor) => anchor.getAttribute("href") === link.href)).toBe(true);
      }
      for (const related of project.relatedLinks ?? []) {
        expect(
          screen.getAllByRole("link", { name: related.label }).some((anchor) => {
            return anchor.getAttribute("href") === related.href;
          }),
        ).toBe(true);
      }

      // No factual detail field may be dropped by the redesign — only
      // the panel chrome around them.
      for (const feature of project.features) {
        expect(screen.getByText(feature)).toBeTruthy();
      }
      for (const useCase of project.useCases ?? []) {
        expect(screen.getByText(useCase)).toBeTruthy();
      }
      for (const item of project.environment ?? []) {
        expect(screen.getByText(item)).toBeTruthy();
      }
      expect(screen.getByText(project.status)).toBeTruthy();
      if (project.distribution) {
        expect(screen.getByText(project.distribution)).toBeTruthy();
      }

      if (project.image) {
        const image = screen.getByRole("img", { name: project.image.alt });
        // With `images.unoptimized: true` the rendered src is the asset
        // path itself; jsdom's next/image stub may wrap it in the
        // percent-encoded optimizer URL, so decode before asserting.
        const renderedSrc = decodeURIComponent(image.getAttribute("src") ?? "");
        expect(renderedSrc).toContain(project.image.src);
        expect(screen.getByText(project.image.caption)).toBeTruthy();
      } else {
        expect(screen.queryByRole("img")).toBeNull();
      }
    },
  );
});
