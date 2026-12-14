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
 * English top page (mirrors the Japanese one, spec §5 of
 * docs/spec/site-redesign-0-7-0.md): identity + join on the left, the
 * server's "now" (activity + latest updates) in a panel on the right.
 * News titles and posts are written in Japanese; the destinations
 * carry the language note.
 */
export default function EnglishTopPage() {
  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <div className={cx(grid({ cols: 12, gap: 8 }))}>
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
        <div
          className={css({
            gridColumn: { base: "1", md: "8 / span 5" },
            display: "flex",
            alignItems: "center",
          })}
        >
          <HomeNowPanel
            id="en-now-heading"
            heading="Now"
            activityLabel="Activity"
            activity={{
              label: IDOBATA_TIME.name,
              note: `daily ${IDOBATA_TIME.time} JST`,
              href: IDOBATA_TIME.path,
            }}
            latestLabel="Updates"
            latest={[
              ...getNewsSortedByDateDesc()
                .slice(0, 2)
                .map((item) => ({
                  date: item.date,
                  title: item.title,
                  href: "/en/news",
                })),
              ...getPublishedPosts()
                .slice(0, 1)
                .map((post) => ({
                  date: post.date,
                  title: post.title,
                  href: `/en/blog/${post.slug}`,
                })),
            ]}
          />
        </div>
      </div>

      <HomeProjects
        id="en-projects-heading"
        heading="Projects"
        entries={PROJECTS.filter((project) => project.category === "tool").map((project) => ({
          name: project.name,
          listLabel: getProjectCopyEn(project).listLabel,
          href: `/en${getProjectPath(project)}`,
        }))}
        allLabel="All projects"
        allHref="/en/projects"
      />

      <HomeJoin
        id="en-join-heading"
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
    </main>
  );
}
