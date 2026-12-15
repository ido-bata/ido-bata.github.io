import type { Metadata } from "next";
import { css, cx } from "@/styled-system/css";
import { container, grid } from "@/styles/recipes";
import { HomeHero } from "@/components/home/HomeHero";
import { HomeNowPanel } from "@/components/home/HomeNowPanel";
import { HomeProjects } from "@/components/home/HomeProjects";
import { HomeJoin } from "@/components/home/HomeJoin";
import { DISCORD_STATS, DISCORD_STATS_DATE } from "@/content/discord-stats";
import { IDOBATA_TIME } from "@/content/activities";
import { PROJECTS, getProjectPath } from "@/content/projects";
import { getNewsSortedByDateDesc } from "@/content/news";
import { getPublishedPosts } from "@/content/posts";
import { EN_TOP_PATH } from "@/lib/i18n";

/**
 * Language alternates live per page: only the two top pages exist in
 * both locales (Issue #23).
 */
export const metadata: Metadata = {
  alternates: {
    languages: {
      ja: "/",
      en: EN_TOP_PATH,
      "x-default": "/",
    },
  },
};

/**
 * Home (spec §5 third pass).
 *
 * DOM order = the mobile priority (hero → 制作ツール → 参加 → 今の
 * サーバー): on mobile the visual order, the tab order and the reading
 * order are the same, and the updates panel never pushes the primary
 * paths out of the first view. On desktop the panel is placed beside
 * the hero with an explicit grid row — a placement change only, so DOM
 * and tab order stay stable across viewports. There the panel is the
 * supplementary "now" context: the tab flow is hero → tools → join,
 * then the panel.
 */
export default function Home() {
  // news + blog merged, then sorted by date — one chronological list.
  const latest = [
    ...getNewsSortedByDateDesc().map((item) => ({
      date: item.date,
      title: item.title,
      href: "/news",
    })),
    ...getPublishedPosts().map((post) => ({
      date: post.date,
      title: post.title,
      href: `/blog/${post.slug}`,
    })),
  ]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 3);

  return (
    <main id="main" className={cx(container({ size: "content" }), grid({ cols: 12, gap: 8 }))}>
      <div className={css({ gridColumn: { base: "1", md: "1 / span 7" } })}>
        <HomeHero
          id="hero-heading"
          label="samuido の実利サーバー"
          title="いど端"
          sentence="Discord 上で、制作と開発を前に進めるための小さなコミュニティ。"
          joinLabel="Discordに参加"
          memberLine={`メンバー ${DISCORD_STATS.memberCount}人・オンライン ${DISCORD_STATS.onlineCount}人（${DISCORD_STATS_DATE} 時点）`}
        />
      </div>

      <div className={css({ gridColumn: { base: "1", md: "1 / -1" } })}>
        <HomeProjects
          heading="制作ツール"
          entries={PROJECTS.filter((project) => project.category === "tool").map((project) => ({
            name: project.name,
            listLabel: project.listLabel,
            href: getProjectPath(project),
          }))}
          allLabel="すべてのプロジェクト"
          allHref="/projects"
        />
      </div>

      <div className={css({ gridColumn: { base: "1", md: "1 / -1" } })}>
        <HomeJoin
          heading="参加"
          links={[
            { label: "初めての方へ", description: "参加前後に読む案内", href: "/welcome" },
            {
              label: "ルール・ガイドライン",
              description: "参加前に確認しておきたいこと",
              href: "/community/rules",
            },
          ]}
        />
      </div>

      <div className={css({ gridColumn: { base: "1", md: "8 / span 5" }, gridRow: { md: "1" } })}>
        <HomeNowPanel
          id="now-heading"
          heading="今のサーバー"
          latestLabel="最近の更新"
          activity={{
            label: IDOBATA_TIME.name,
            note: `毎日 ${IDOBATA_TIME.time}`,
            href: IDOBATA_TIME.path,
          }}
          latest={latest}
        />
      </div>
    </main>
  );
}
