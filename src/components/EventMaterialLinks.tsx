import { css } from "@/styled-system/css";
import type { EventRecord } from "@/content/events";

/**
 * External links to one event's published materials.
 *
 * Renders nothing when the event carries neither a slide deck nor a
 * recording (the data contract in `src/content/events.ts` says the fields
 * must be omitted, never filled with a placeholder URL). Every link is a
 * safe external link (`target="_blank"` + `rel="noopener noreferrer"`),
 * matching the rest of the site (e.g. `src/components/DiscordJoinButton.tsx`).
 *
 * Shared by the `/events` list cards (`EventCard.tsx`) and the
 * `/events/<slug>/` detail page.
 */
export function EventMaterialLinks({ event }: { event: EventRecord }) {
  if (!event.slideUrl && !event.recordingUrl) return null;

  return (
    <ul
      aria-label="資料リンク"
      className={css({
        display: "flex",
        flexWrap: "wrap",
        gap: "3",
        margin: 0,
        padding: 0,
        listStyleType: "none",
      })}
    >
      {event.slideUrl ? (
        <li>
          <a
            href={event.slideUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={css({
              color: "accent.DEFAULT",
              textDecoration: "underline",
              textUnderlineOffset: "2px",
            })}
          >
            発表スライド
          </a>
        </li>
      ) : null}
      {event.recordingUrl ? (
        <li>
          <a
            href={event.recordingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={css({
              color: "accent.DEFAULT",
              textDecoration: "underline",
              textUnderlineOffset: "2px",
            })}
          >
            録画
          </a>
        </li>
      ) : null}
    </ul>
  );
}
