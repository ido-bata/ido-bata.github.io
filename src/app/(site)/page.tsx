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
 * Home (spec §5 of docs/spec/site-redesign-0-7-0.md, issue #173).
 *
 * First viewport = identity (who/what + join) on the left, the server's
 * "now" (the recurring activity + the latest updates) in a panel on the
 * right. Then two compact sections: representative projects and the
 * join links. The full lists live on their own pages.
 */
export default function Home() {
  const latest = [
    ...getNewsSortedByDateDesc()
      .slice(0, 2)
      .map((item) => ({ date: item.date, title: item.title, href: "/news" })),
    ...getPublishedPosts()
      .slice(0, 2)
      .map((post) => ({ date: post.date, title: post.title, href: `/blog/${post.slug}` })),
  ];

  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <div className={cx(grid({ cols: 12, gap: 8 }))}>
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
        <div
          className={css({
            gridColumn: { base: "1", md: "8 / span 5" },
            display: "flex",
            alignItems: "center",
          })}
        >
          <HomeNowPanel
            id="now-heading"
            heading="今のサーバー"
            activityLabel="活動"
            activity={{
              label: IDOBATA_TIME.name,
              note: `毎日 ${IDOBATA_TIME.time}`,
              href: IDOBATA_TIME.path,
            }}
            latestLabel="最近の更新"
            latest={latest}
          />
        </div>
      </div>

      <HomeProjects
        id="projects-heading"
        heading="制作ツール"
        entries={PROJECTS.filter((project) => project.category === "tool").map((project) => ({
          name: project.name,
          listLabel: project.listLabel,
          href: getProjectPath(project),
        }))}
        allLabel="すべてのプロジェクト"
        allHref="/projects"
      />

      <HomeJoin
        id="join-heading"
        heading="参加"
        links={[
          {
            label: "初めての方へ",
            description: "参加前後に読む案内",
            href: "/welcome",
          },
          {
            label: "ルール・ガイドライン",
            description: "参加前に確認しておきたいこと",
            href: "/community/rules",
          },
        ]}
      />
    </main>
  );
}
