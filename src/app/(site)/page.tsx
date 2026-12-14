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
import { PROJECTS, PROJECT_STATUS_TAG_LABELS, getProjectPath } from "@/content/projects";
import { getNewsSortedByDateDesc } from "@/content/news";
import { getPublishedPosts } from "@/content/posts";
import { formatJapaneseDate } from "@/lib/date";
import { EN_TOP_PATH } from "@/lib/i18n";

/**
 * Language alternates are declared per page, not in the root layout:
 * only the two top pages exist in both locales in this iteration
 * (Issue #23), so a layout-level claim would advertise an English twin
 * for every Japanese page. When the en tree grows, each page gains its
 * own `alternates.languages` pair.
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
 * The page is a thin composition: the structure lives in
 * `src/components/home/`, the copy and data mapping live here.
 * Sections, top to bottom:
 *   1. Hero — identity + one sentence + the single Discord CTA +
 *      member count. The Discord preview card is deleted (the
 *      2026-03-21 chat post is no longer the first-viewport
 *      centerpiece), and 運営とサイト / 参考ページ moved off the page
 *      (→ /about, nav).
 *   2. 最新情報 — 3 news + 2 blog posts as list rows.
 *   3. 制作ツール — all projects, name + one-line summary + status.
 *   4. 活動 — the recurring activity line + channel category chips.
 *   5. 参加 — newcomer guide + rules, one row each.
 */
export default function Home() {
  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <HomeHero
        id="hero-heading"
        label="samuido の実利サーバー"
        title="いど端"
        sentence="Discord 上で、制作と開発を前に進めるための小さなコミュニティ。"
        joinLabel="Discordに参加"
        memberLine={`メンバー ${DISCORD_STATS.memberCount}人・オンライン ${DISCORD_STATS.onlineCount}人（${DISCORD_STATS_DATE} 時点）`}
      />

      <HomeLatest
        id="latest-heading"
        heading="最新情報"
        newsLabel="お知らせ"
        postsLabel="ブログ"
        news={getNewsSortedByDateDesc()
          .slice(0, 3)
          .map((item) => ({
            date: item.date,
            dateLabel: formatJapaneseDate(item.date),
            title: item.title,
            tag: item.tags?.[0],
            href: "/news",
          }))}
        posts={getPublishedPosts()
          .slice(0, 2)
          .map((post) => ({
            date: post.date,
            dateLabel: formatJapaneseDate(post.date),
            title: post.title,
            href: `/blog/${post.slug}`,
          }))}
      />

      <HomeProjects
        id="projects-heading"
        heading="制作ツール"
        items={PROJECTS.map((project) => ({
          name: project.name,
          summary: project.summary,
          status: PROJECT_STATUS_TAG_LABELS[project.statusTag],
          href: getProjectPath(project),
        }))}
      />

      <HomeActivities
        id="activities-heading"
        heading="活動"
        activity={{
          label: `${IDOBATA_TIME.name}（毎日 ${IDOBATA_TIME.time}）`,
          href: IDOBATA_TIME.path,
        }}
        chipsLabel="チャネルカテゴリ"
        chips={CHANNEL_CATEGORIES.map((category) => ({
          label: category,
          href: "/channels",
        }))}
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
