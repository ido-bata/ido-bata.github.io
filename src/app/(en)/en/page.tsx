import type { Metadata } from "next";
import { cx } from "@/styled-system/css";
import { container } from "@/styles/recipes";
import { HomeHero } from "@/components/home/HomeHero";
import { HomeLatest } from "@/components/home/HomeLatest";
import { HomeProjects } from "@/components/home/HomeProjects";
import { HomeActivities } from "@/components/home/HomeActivities";
import { HomeJoin } from "@/components/home/HomeJoin";
import { DISCORD_STATS, DISCORD_STATS_DATE } from "@/content/discord-stats";
import { CHANNEL_CATEGORIES } from "@/content/channels";
import { IDOBATA_TIME } from "@/content/activities";
import { PROJECTS, getProjectPath } from "@/content/projects";
import { PROJECT_STATUS_TAG_LABELS_EN, getProjectCopyEn } from "@/content/i18n/projects.en";
import { CHANNEL_CATEGORY_LABELS_EN } from "@/content/i18n/channels.en";
import { getNewsSortedByDateDesc } from "@/content/news";
import { getPublishedPosts } from "@/content/posts";
import { formatEnglishDate } from "@/lib/date";
import { englishPageAlternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "ido-bata — a Discord community for making and development",
  description:
    "ido-bata is a small Discord community where people bring works-in-progress to move making and development forward.",
  alternates: englishPageAlternates("/"),
};

/**
 * English top page (Issue #23, restructured to spec §5 of
 * docs/spec/site-redesign-0-7-0.md / issue #173).
 *
 * Structure mirrors the Japanese top page section-for-section (same
 * `src/components/home/` components); the copy comes from this page
 * and the existing en content modules (projects.en / channels.en /
 * activities.en). News entries and blog posts are written in Japanese
 * and are shown verbatim — the destinations carry the language note,
 * and a short note under the list says so here too.
 */
export default function EnglishTopPage() {
  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <HomeHero
        id="en-hero-heading"
        label="A practical Discord community by samuido"
        title="ido-bata"
        sentence="A small community on Discord for moving making and development forward — bring your work-in-progress, ask the person who knows, keep going."
        joinLabel="Join Discord"
        memberLine={`${DISCORD_STATS.memberCount} members · ${DISCORD_STATS.onlineCount} online (as of ${DISCORD_STATS_DATE})`}
      />

      <HomeLatest
        id="en-latest-heading"
        heading="Latest"
        newsLabel="News"
        postsLabel="Blog"
        news={getNewsSortedByDateDesc()
          .slice(0, 3)
          .map((item) => ({
            date: item.date,
            dateLabel: formatEnglishDate(item.date),
            title: item.title,
            tag: item.tags?.[0],
            href: "/en/news",
          }))}
        posts={getPublishedPosts()
          .slice(0, 2)
          .map((post) => ({
            date: post.date,
            dateLabel: formatEnglishDate(post.date),
            title: post.title,
            href: "/en/blog",
          }))}
        note="Announcements and posts are written in Japanese; their titles are shown as published."
      />

      <HomeProjects
        id="en-projects-heading"
        heading="Projects"
        items={PROJECTS.map((project) => ({
          name: project.name,
          summary: getProjectCopyEn(project).summary,
          status: PROJECT_STATUS_TAG_LABELS_EN[project.statusTag],
          href: `/en${getProjectPath(project)}`,
        }))}
      />

      <HomeActivities
        id="en-activities-heading"
        heading="Activities"
        activity={{
          label: `${IDOBATA_TIME.name} (daily ${IDOBATA_TIME.time} JST)`,
          href: "/en/activities/idobata-time",
        }}
        chipsLabel="Channel categories"
        chips={CHANNEL_CATEGORIES.map((category) => ({
          label: CHANNEL_CATEGORY_LABELS_EN[category],
          href: "/en/channels",
        }))}
      />

      <HomeJoin
        id="en-join-heading"
        heading="Join"
        links={[
          {
            label: "New here",
            description: "How to join the server and find your footing on day one.",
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
