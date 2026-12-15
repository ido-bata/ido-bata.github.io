import type { Metadata } from "next";
import { css, cx } from "@/styled-system/css";
import { container, grid } from "@/styles/recipes";
import { HomeHero } from "@/components/home/HomeHero";
import { HomeNowPanel } from "@/components/home/HomeNowPanel";
import { HomeProjects } from "@/components/home/HomeProjects";
import { HomeJoin } from "@/components/home/HomeJoin";
import { PROJECTS, getProjectPath } from "@/content/projects";
import { getProjectCopyEn } from "@/content/i18n/projects.en";
import { DISCORD_STATS, DISCORD_STATS_DATE } from "@/content/discord-stats";
import { IDOBATA_TIME } from "@/content/activities";
import { getNewsSortedByDateDesc } from "@/content/news";
import { getPublishedPosts } from "@/content/posts";
import { englishPageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "ido-bata — a Discord community for making and development",
  description:
    "ido-bata is a small Discord community where people bring works-in-progress to move making and development forward.",
  alternates: englishPageAlternates("/"),
};

/**
 * English top page (mirrors the Japanese one, spec §5 third pass).
 *
 * DOM order = the mobile priority (hero → Projects → Join → Now), with
 * the panel placed beside the hero on desktop via an explicit grid row.
 *
 * Destination language policy (Issue #23 contract, same as the /en/blog
 * list): posts have no English editions — each post row links to the
 * Japanese article and carries the "Japanese only" chip. News and the
 * activity link to their existing /en pages.
 */
export default function EnglishTopPage() {
  // news + blog merged, then sorted by date — one chronological list.
  const latest = [
    ...getNewsSortedByDateDesc().map((item) => ({
      date: item.date,
      title: item.title,
      href: "/en/news",
    })),
    ...getPublishedPosts().map((post) => ({
      date: post.date,
      title: post.title,
      // Posts are Japanese-only (Issue #23): link the Japanese article,
      // never a non-existent /en/blog/<slug>.
      href: `/blog/${post.slug}`,
      tag: "Japanese only",
    })),
  ]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 3);

  return (
    <main id="main" className={cx(container({ size: "content" }), grid({ cols: 12, gap: 8 }))}>
      <div className={css({ gridColumn: { base: "1", md: "1 / span 7" } })}>
        <HomeHero
          id="en-hero-heading"
          label="A practical Discord community by samuido"
          title="ido-bata"
          sentence="A small community on Discord for moving making and development forward — bring your work-in-progress, ask the person who knows, keep going."
          joinLabel="Join Discord"
          memberLine={`${DISCORD_STATS.memberCount} members · ${DISCORD_STATS.onlineCount} online (as of ${DISCORD_STATS_DATE})`}
        />
      </div>

      <div className={css({ gridColumn: { base: "1", md: "1 / -1" } })}>
        <HomeProjects
          heading="Projects"
          entries={PROJECTS.filter((project) => project.category === "tool").map((project) => ({
            name: project.name,
            listLabel: getProjectCopyEn(project).listLabel,
            href: `/en${getProjectPath(project)}`,
          }))}
          allLabel="All projects"
          allHref="/en/projects"
        />
      </div>

      <div className={css({ gridColumn: { base: "1", md: "1 / -1" } })}>
        <HomeJoin
          heading="Join"
          links={[
            {
              label: "New here",
              description: "Joining steps and the server rules.",
              href: "/en/welcome",
            },
            {
              label: "Server rules",
              description: "What to check before joining.",
              href: "/en/community/rules",
            },
          ]}
        />
      </div>

      <div className={css({ gridColumn: { base: "1", md: "8 / span 5" }, gridRow: { md: "1" } })}>
        <HomeNowPanel
          id="en-now-heading"
          heading="Now"
          latestLabel="Updates"
          activity={{
            label: IDOBATA_TIME.name,
            note: `daily ${IDOBATA_TIME.time} JST`,
            href: "/en/activities/idobata-time",
          }}
          latest={latest}
        />
      </div>
    </main>
  );
}
