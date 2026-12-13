import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { css, cx } from "@/styled-system/css";
import { container, section, stack } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { EventMaterialLinks } from "@/components/EventMaterialLinks";
import { EVENTS, getEventBySlug } from "@/content/events";
import { formatJapaneseDate } from "@/lib/date";
import { TranslationBadge } from "@/components/TranslationBadge";

type EventPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

/**
 * `output: "export"` requires a dynamic route to prerender at least one
 * param even when the registry is empty (the
 * "returned an empty array from generateStaticParams()" build error is
 * NOT PPR-gated in 16.3.5). With no events we emit a sentinel param
 * that falls through `getEventBySlug` into `notFound()` below, so the
 * route exports a single 404 page instead of breaking the build.
 */
export function generateStaticParams() {
  if (EVENTS.length === 0) {
    return [{ slug: "empty" }];
  }
  return EVENTS.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: EventPageProps): Promise<Metadata> {
  const event = getEventBySlug((await params).slug);
  if (!event) return {};
  return {
    title: event.title,
    description: event.summary,
  };
}

export default async function EventPage({ params }: EventPageProps) {
  const { slug } = await params;
  const event = getEventBySlug(slug);
  if (!event) notFound();

  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb
        items={[
          { href: "/", label: "ホーム" },
          { href: "/events/", label: "イベント" },
          { label: event.title },
        ]}
      />
      <article className={cx(section({ variant: "flow" }))}>
        <time
          dateTime={event.date}
          className={css({ color: "fg.subtle", fontFamily: "mono", fontSize: "sm" })}
        >
          {formatJapaneseDate(event.date)}
        </time>
        {/* Per-item translation state (Issue #23, src/lib/translations.ts). */}
        <div>
          <TranslationBadge item={event} />
        </div>
        <h1
          className={css({
            fontSize: { base: "3xl", md: "4xl" },
            fontWeight: "bold",
            lineHeight: "tight",
            letterSpacing: "-0.02em",
            margin: 0,
          })}
        >
          {event.title}
        </h1>
        <p
          className={css({
            margin: 0,
            fontSize: "md",
            color: "fg.muted",
            lineHeight: "relaxed",
          })}
        >
          {event.summary}
        </p>
        {event.tags && event.tags.length > 0 ? (
          <ul
            aria-label="話題タグ"
            className={css({
              display: "flex",
              flexWrap: "wrap",
              gap: "2",
              margin: 0,
              padding: 0,
              listStyleType: "none",
            })}
          >
            {event.tags.map((tag) => (
              <li
                key={tag}
                className={css({
                  display: "inline-flex",
                  alignItems: "center",
                  bg: "bg.muted",
                  color: "fg.muted",
                  borderRadius: "full",
                  paddingInline: "3",
                  paddingBlock: "1",
                  fontSize: "xs",
                  fontWeight: "medium",
                })}
              >
                {tag}
              </li>
            ))}
          </ul>
        ) : null}

        {event.slideUrl || event.recordingUrl ? (
          <div className={cx(stack({ gap: 2 }))}>
            <h2
              className={css({
                fontSize: "lg",
                fontWeight: "semibold",
                lineHeight: "tight",
                margin: 0,
              })}
            >
              資料・録画
            </h2>
            <EventMaterialLinks event={event} />
          </div>
        ) : (
          <p
            className={css({
              margin: 0,
              fontSize: "sm",
              color: "fg.subtle",
              lineHeight: "relaxed",
            })}
          >
            このイベントの資料・録画はまだ公開されていません。
          </p>
        )}
      </article>
    </main>
  );
}
