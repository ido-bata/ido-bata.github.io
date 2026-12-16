/**
 * English translations for the /projects pages (Issue #23).
 *
 * Mirrors `src/content/projects.ts` entry-for-entry:
 *   - category / status-tag labels and descriptions
 *   - the dev-platform relationship narrative
 *   - per-project copy, keyed by slug: summary / audience / features /
 *     useCases / environment / status / distribution, plus the visible
 *     labels of the project's links (keyed by href — the URLs stay in
 *     the canonical data file).
 *
 * Everything here is a translation of the verified Japanese copy — the
 * honesty boundaries recorded in `projects.ts` (shipped vs. planned,
 * verified vs. unverified) are preserved exactly. The completeness
 * test (`translations.test.ts`) fails if a project, a link or a list
 * entry has no translation.
 */

import {
  DEV_PLATFORM_RELATIONSHIP,
  PROJECTS,
  PROJECT_CATEGORIES,
  PROJECT_STATUS_TAGS,
  type Project,
  type ProjectCategory,
  type ProjectStatusTag,
} from "../projects";

export const PROJECT_CATEGORY_LABELS_EN: Readonly<Record<ProjectCategory, string>> = {
  tool: "Creator tools",
  "dev-platform": "AE development & automation platform",
  community: "Community operations",
};

export const PROJECT_CATEGORY_DESCRIPTIONS_EN: Readonly<Record<ProjectCategory, string>> = {
  tool: "Extensions that directly support production work in After Effects.",
  "dev-platform":
    "Foundations for operating and testing After Effects from code, published as npm packages.",
  community: "Running the ido-bata community, and the development of this website itself.",
};

export const PROJECT_STATUS_TAG_LABELS_EN: Readonly<Record<ProjectStatusTag, string>> = {
  distribution: "Distributed",
  source: "Source available",
  "pre-release": "Pre-release",
};

export const DEV_PLATFORM_RELATIONSHIP_EN: readonly string[] = [
  "ae-devtools provides the development surface (CLI, JSX toolchain and capability catalog); talking to a real After Effects goes through ae-a8n's transport. The CLI pins the ae-a8n version it uses.",
  "ae-test prepares a fresh After Effects session per test through ae-a8n, and lets a test record ae-devtools capability IDs as conformance evidence.",
  "aepic is the native counterpart: a foundation for building AEGP plugins in Rust, separate from the ExtendScript / Node automation stack above; v0.1.0 (the macOS Apple Silicon PoC) is published.",
];

/**
 * English copy of one project. List fields mirror the Japanese list
 * length-for-length so the en detail page renders the same panels.
 */
export interface ProjectCopyEn {
  summary: string;
  /** Short functional label for list rows / the home page. */
  listLabel: string;
  audience: readonly string[];
  features: readonly string[];
  useCases?: readonly string[];
  environment?: readonly string[];
  status: string;
  distribution?: string;
  /** Visible link labels, keyed by the link href (URLs stay canonical). */
  linkLabels: Readonly<Record<string, string>>;
}

export const PROJECT_COPY_EN: Readonly<Record<string, ProjectCopyEn>> = {
  "layer-note": {
    summary:
      "An extension that attaches notes to After Effects layers and manages them inside the project.",
    listLabel: "Attach notes to After Effects layers",
    audience: [
      "Individuals and teams working in After Effects",
      "Anyone who wants layer intent and progress notes organised inside the project",
    ],
    features: [
      "Save per-layer notes inside the project and edit them later",
      "Review and edit properties and expressions in a list",
      "Search, tidy up and validate from a single panel",
    ],
    useCases: [
      "Leave intent or revision notes on layers and come back to them later",
      "Re-check the properties and expressions in a comp as a list",
      "Search notes and layers to find them quickly",
    ],
    environment: [
      "After Effects CC 2024 or later",
      "Windows / macOS Intel",
      "macOS Apple Silicon (see the repository for setup steps)",
    ],
    status:
      "The source code is published on GitHub. It is not distributed through GitHub Releases at this time. For installation steps, check the documentation in the repository.",
    distribution:
      "No GitHub Releases distribution yet. You get the source and build it in your own development environment (see the repository's documentation).",
    linkLabels: {
      "https://github.com/ido-bata/Ae_LayerNote": "View source on GitHub",
      "https://github.com/ido-bata/Ae_LayerNote/blob/main/docs/users.md": "Read the usage guide",
    },
  },
  "server-bot": {
    summary:
      "A bot that supports Discord operations for the ido-bata server. It currently runs the schedule of the Idobata focus time.",
    listLabel: "Discord bot running the Idobata Time sessions",
    audience: ["The ido-bata server operators", "Anyone running a Discord community"],
    features: [
      "Announces the start of work and break sessions in voice and text",
      "Runs the session from either a voice channel or a stage channel",
      "Provides the foundation for server-management features such as reaction roles",
      "Has a consent-based registration mechanism (activity / presence / profile / message history)",
    ],
    useCases: [
      "Run it as the timekeeper of the nightly Idobata focus time",
      "Automate sign-ups for roles with reaction roles",
    ],
    environment: [
      "Node.js 22 (run with tsx, packages managed with Bun)",
      "Docker / Docker Compose (exposes /health for healthchecks)",
    ],
    status:
      "The focus-time timekeeper runs every day. Reaction roles are used depending on the server's settings. The latest release is v0.2.0 (2026-09-21).",
    distribution:
      "A bot operated inside the server; there is no distribution package. The source is published on GitHub.",
    linkLabels: {
      "https://github.com/ido-bata/ido-bata-server-bot": "View source on GitHub",
      "https://github.com/ido-bata/ido-bata-server-bot/releases": "Check the releases",
      "/activities/idobata-time": "See the Idobata Time timetable",
    },
  },
  "ty-plus": {
    summary:
      "A free, open-source, local-first CEP extension that gives presets and tools a home inside the After Effects workspace.",
    listLabel: "Organise your After Effects workspace",
    audience: [
      "Creators who want to organise the After Effects workspace for themselves",
      "Anyone who wants presets and scripts to stay callable later",
    ],
    features: [
      "Organise and invoke presets and scripts from the workspace",
      "Customise tiles, widgets, panel layouts and appearance",
      "Core features work offline; no sign-in or subscription required",
      "Stable / Beta / Insider release channels can be selected (checks for updates only — it never installs automatically)",
    ],
    useCases: [
      "Keep frequently used presets in the workspace and call them instantly",
      "Keep distributed scripts together inside the panel",
      "Use the panel offline without signing in",
    ],
    environment: [
      "Windows x64 / macOS (CEP extension)",
      "Install the ZXP from GitHub Releases with a ZXP installer",
    ],
    status:
      "The latest stable version is v0.13.1. Download the ZXP from GitHub Releases and install it manually.",
    distribution:
      "Download the ZXP from GitHub Releases and install it with a CEP-capable ZXP installer (no automatic installation). Information is also available on the official site.",
    linkLabels: {
      "https://github.com/ido-bata/ty-plus": "View source on GitHub",
      "https://github.com/ido-bata/ty-plus/releases": "Check the releases",
      "https://ty-plus-web.rebuild-up-up.workers.dev/": "Visit the official site",
      "https://github.com/ido-bata/ty-plus/blob/main/docs/user-guide/installation/index.md":
        "Read the usage guide",
    },
  },
  "ae-devtools": {
    summary:
      "A development foundation for handling After Effects script and extension development from VSCode and AI coding agents. The CLI and JSX toolchain are published.",
    listLabel: "Operate and test AE from code",
    audience: [
      "Developers writing scripts and extensions for After Effects",
      "Anyone who wants to drive After Effects development from VSCode or an AI coding agent",
    ],
    features: [
      "A jsx-toolchain that builds / checks / lints / resolves (with source maps) TypeScript into ExtendScript ES3 JSX",
      "ae-devtools doctor / discover / inspect / execute / verify commands (fake sessions need no After Effects; real sessions go through ae-a8n)",
      "Verification via the capability catalog and the conformance gate (fake-level and real-host verification are recorded separately)",
      "A minimal inspect / execute / verify surface through ae-devtools-mcp (stdio MCP)",
    ],
    useCases: [
      "Build and inspect scripts written in TypeScript into ExtendScript ES3",
      "Confirm the CLI's behaviour with a fake session that needs no After Effects",
      "Run minimal inspections and executions from an AI coding agent over MCP",
    ],
    environment: [
      "Node.js (CLI / MCP server)",
      "Real-host verified environment: macOS arm64 / After Effects 26.5 (Windows and CEP/UXP real-host verification not performed)",
    ],
    status:
      "@ido-bata/ae-devtools-cli 0.8.0 is published (GitHub release v0.8.0, 2026-11-23). The VSCode extension is a scaffold verified at fake level only; acceptance testing in a real editor has not been performed. The Language Server is not implemented.",
    distribution:
      "Available from npm (@ido-bata/ae-devtools-cli) and GitHub Releases (v0.8.0). Other projects can use it via npm install.",
    linkLabels: {
      "https://github.com/ido-bata/ae-devtools": "View source on GitHub",
      "https://github.com/ido-bata/ae-devtools/releases": "Check the releases",
      "https://www.npmjs.com/package/@ido-bata/ae-devtools-cli": "View on npm",
      "https://github.com/ido-bata/ae-devtools/blob/main/packages/ae-devtools-cli/README.md":
        "Read the CLI usage guide",
      "/projects/ae-a8n": "See ae-a8n",
      "/projects/ae-test": "See ae-test",
      "/projects/aepic": "See aepic",
    },
  },
  "ae-a8n": {
    summary:
      "A library for driving a real After Effects from Node.js: open projects, apply effects, set parameters and render frames as PNG.",
    listLabel: "Drive After Effects from Node.js",
    audience: [
      "Developers who want to automate After Effects from Node.js",
      "Anyone using ae-test or ae-devtools and wanting to drive After Effects underneath",
    ],
    features: [
      "Operate projects, comps, layers, effects (match names) and parameters",
      "Render a specified frame as PNG and return it with the result file path",
      "Return typed errors with traces",
      "Session ownership management (only quits the After Effects instance it launched, never discards unsaved work unasked)",
      "ae-a8n doctor — a read-only environment diagnosis that reports missing items with how to fix them",
    ],
    useCases: [
      "Automate a fixed pipeline (open project → apply effects → render) with a script",
      "Provide a fresh After Effects session for each ae-test test",
      "Check missing environment items with doctor before use",
    ],
    environment: [
      "Node.js 22 or later",
      "macOS: verified on real hosts with After Effects 2026 / 2027 (arm64)",
      "Windows: real-host verification of the script-invocation path exists from earlier releases (not verified in 0.7.0)",
    ],
    status:
      "Published as an early 0.x release with a scoped guarantee (latest v0.7.0, 2026-12-02). The API may change before 1.0.0. GUI operation is experimental and the ae-a8n setup command is not implemented.",
    distribution:
      "Installable from npm (@ido-bata/ae-a8n). v0.7.0 is also published on GitHub Releases.",
    linkLabels: {
      "https://github.com/ido-bata/ae-a8n": "View source on GitHub",
      "https://github.com/ido-bata/ae-a8n/releases": "Check the releases",
      "https://www.npmjs.com/package/@ido-bata/ae-a8n": "View on npm",
      "https://github.com/ido-bata/ae-a8n/blob/main/docs/quickstart.md": "Read the quickstart",
      "/projects/ae-devtools": "See ae-devtools",
      "/projects/ae-test": "See ae-test",
    },
  },
  "ae-test": {
    summary:
      "A framework for testing After Effects plugins and scripts Playwright-style: each test gets a fresh After Effects session, asserts on values, typed errors and rendering results, and leaves traces.",
    listLabel: "Test AE plugins and scripts Playwright-style",
    audience: [
      "Developers of After Effects plugins and scripts",
      "Anyone who wants to run After Effects tests continuously",
    ],
    features: [
      "Launches a fresh After Effects session per test and cleans up afterwards (via ae-a8n)",
      "expect / expectFrame assertions: values, typed errors, and PNG frame size / snapshot comparison",
      "Keeps test traces and rendering results as artifacts",
      "Tests can record ae-devtools capability IDs as conformance evidence",
      "Two execution modes: a fake host that runs without After Effects, and a real host that uses the real application",
    ],
    useCases: [
      "Verify frames before and after applying an effect with PNG snapshot comparison",
      "Run CI on the fake host and verify on a real host manually",
      "Leave test evidence against ae-devtools capabilities",
    ],
    environment: [
      "Node.js 22 or later (TypeScript specs: 22.18+ / 24+)",
      "Fake host: no After Effects needed (any OS)",
      "Real host: macOS (real After Effects, manual runs). Windows is not supported today",
    ],
    status:
      "@ido-bata/ae-test 1.3.0 is published on npm (latest as of 2026-12-04). No GitHub Releases are published. Real-host verification is macOS manual runs only; Windows is not supported.",
    distribution:
      "Install from npm (@ido-bata/ae-test). The ae-a8n dependency is bundled with its version pinned.",
    linkLabels: {
      "https://github.com/ido-bata/ae-test": "View source on GitHub",
      "https://www.npmjs.com/package/@ido-bata/ae-test": "View on npm",
      "https://github.com/ido-bata/ae-test/blob/main/docs/api.md": "Read the API reference",
      "/projects/ae-a8n": "See ae-a8n",
      "/projects/ae-devtools": "See ae-devtools",
    },
  },
  aepic: {
    summary:
      "A framework and template foundation for building After Effects AEGP dockable-panel plugins in Rust. v0.1.0 is published, and on macOS Apple Silicon scaffolding, building, installing and testing run as one command sequence.",
    listLabel: "Build AEGP panel plugins in Rust",
    audience: [
      "Developers who want to build After Effects plugins in Rust",
      "Teams who want to advance native plugin development with AI assistance",
    ],
    features: [
      "aepic CLI: new (scaffold from a template) / build (--install, --release, --e2e) / test (--unit, --e2e) / doctor",
      "Panel runtime: embeds a CPUI into an After Effects dockable panel and integrates with AEGP menus and commands",
      "A TypeScript → ExtendScript ES3 bridge with generated typed Rust stubs (three routes: CPUI state / direct AEGP / typed ExtendScript)",
      "Project templates with aepic.toml as the single source of configuration (smoke tests included; dependency resolution independent of the output path)",
      "aepic doctor: diagnoses the After Effects SDK, the application itself and build support tools (the SDK is not bundled)",
    ],
    useCases: [
      "Create a plugin project from the template with aepic new and go all the way to installing it into After Effects with aepic build --install",
      "Run smoke tests against a real, background-launched After Effects with aepic test --e2e",
      "Check with aepic doctor whether your machine has the SDK and build environment",
    ],
    environment: [
      "v0.1.0 (PoC) targets macOS Apple Silicon first (E2E verification on AE 2027 recorded in the release notes)",
      "Rust + Bun (versions pinned with mise)",
      "The After Effects SDK is not bundled with the repository (resolved locally via aepic doctor / AESDK_ROOT)",
      "Windows / universal binary / notarization / hot reload are planned after the PoC",
      "Effect plugins (PF / pixel processing) are out of scope",
    ],
    status:
      "v0.1.0 is published (2026-12-13). It is a macOS Apple Silicon PoC where aepic new / build --install / test work, verified end to end on a real AE 2027. Windows, notarization and hot reload are planned after the PoC.",
    distribution:
      "The CLI can be installed with cargo install --git https://github.com/ido-bata/aepic --tag v0.1.0 aepic-cli (no repository checkout needed). v0.1.0 is also published on GitHub Releases.",
    linkLabels: {
      "https://github.com/ido-bata/aepic": "View source on GitHub",
      "https://github.com/ido-bata/aepic/releases": "Check the releases",
      "https://github.com/ido-bata/aepic/blob/main/docs/aepic-design-v0.1.md":
        "Read the design document",
      "https://github.com/ido-bata/aepic/blob/main/docs/development.md":
        "Read the development guide",
      "/projects/ae-devtools": "See ae-devtools",
      "/projects/ae-a8n": "See ae-a8n",
    },
  },
  website: {
    summary:
      "The official ido-bata website. It is a static Next.js site published on GitHub Pages — the page you are reading is part of it.",
    listLabel: "This website itself (Next.js static export)",
    audience: [
      "ido-bata members and people considering joining",
      "Anyone following the ido-bata projects and activities",
    ],
    features: [
      "Community guides (new here / rules / FAQ / channel listing)",
      "Project, activity and announcement listings",
      "Server statistics display",
      "Built as a static site and served from GitHub Pages",
    ],
    useCases: [
      "Check the rules and FAQ before joining",
      "Look up the public status and usage of the projects",
      "Check the timetable of daily activities (such as focus time)",
    ],
    environment: [
      "Next.js 16 (App Router, static export) + Bun + Panda CSS",
      "GitHub Pages (https://ido-bata.github.io/)",
    ],
    status: "v0.5.0 is published (released 2026-12-13). The source is published on GitHub.",
    distribution:
      "Published as a website (https://ido-bata.github.io/). The source code is also published on GitHub.",
    linkLabels: {
      "https://github.com/ido-bata/ido-bata.github.io": "View source on GitHub",
      "https://ido-bata.github.io/": "Visit the site",
      "https://github.com/ido-bata/ido-bata.github.io/releases": "Check the releases",
      "/about": "See the About page",
      "/welcome": "See the New here page",
    },
  },
};

/**
 * English copy for one project. Every list in `PROJECT_COPY_EN` is
 * length-checked against the Japanese data, so a new feature / audience
 * entry added to `projects.ts` without a translation fails loudly here.
 */
export function getProjectCopyEn(project: Project): ProjectCopyEn {
  const copy = PROJECT_COPY_EN[project.slug];
  if (!copy) {
    throw new Error(`Missing English copy for project: ${project.slug}`);
  }
  if (copy.audience.length !== project.audience.length) {
    throw new Error(`audience copy out of sync for project: ${project.slug}`);
  }
  if (copy.features.length !== project.features.length) {
    throw new Error(`features copy out of sync for project: ${project.slug}`);
  }
  if (project.useCases?.length && copy.useCases?.length !== project.useCases.length) {
    throw new Error(`useCases copy out of sync for project: ${project.slug}`);
  }
  if (project.environment?.length && copy.environment?.length !== project.environment.length) {
    throw new Error(`environment copy out of sync for project: ${project.slug}`);
  }
  if (!!project.distribution !== !!copy.distribution) {
    throw new Error(`distribution copy out of sync for project: ${project.slug}`);
  }
  for (const link of [...project.links, ...(project.relatedLinks ?? [])]) {
    if (!copy.linkLabels[link.href]) {
      throw new Error(`Missing English label for link ${link.href} of project: ${project.slug}`);
    }
  }
  return copy;
}

/** Sanity check used by the unit tests (throws on any drift). */
export function assertProjectTranslationsComplete(): void {
  for (const category of PROJECT_CATEGORIES) {
    if (!PROJECT_CATEGORY_LABELS_EN[category] || !PROJECT_CATEGORY_DESCRIPTIONS_EN[category]) {
      throw new Error(`Missing English copy for project category: ${category}`);
    }
  }
  for (const tag of PROJECT_STATUS_TAGS) {
    if (!PROJECT_STATUS_TAG_LABELS_EN[tag]) {
      throw new Error(`Missing English label for project status tag: ${tag}`);
    }
  }
  if (DEV_PLATFORM_RELATIONSHIP_EN.length !== DEV_PLATFORM_RELATIONSHIP.length) {
    throw new Error("DEV_PLATFORM_RELATIONSHIP_EN out of sync with the Japanese narrative");
  }
  for (const project of PROJECTS) {
    getProjectCopyEn(project);
  }
}
