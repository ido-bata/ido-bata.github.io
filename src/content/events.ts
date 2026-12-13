/**
 * Event / study-session log (Issue #32).
 *
 * Data contract for future submissions — append one object per event to
 * `EVENTS`:
 *   - `slug`: URL segment for `/events/<slug>/` (`[a-z0-9-]+`)
 *   - `title`, `date` (ISO `YYYY-MM-DD`), `summary`: required
 *   - `slideUrl` / `recordingUrl`: real, reachable URLs only — omit the
 *     field when the material does not exist (never use a placeholder URL)
 *   - `tags`: labels for the day's topics
 *   - `translations`: optional per-item translation state
 *     (`src/lib/translations.ts`) — records are written in the language
 *     the event was held in; declare (never fabricate) an English
 *     version with `translations: { en: { url } }`
 *
 * No real event has been held/logged yet, so the list ships empty and
 * `/events` renders an honest empty state. Do NOT fabricate entries.
 *
 * The `/events/<slug>/` detail route exists at
 * `src/app/(site)/events/[slug]/page.tsx` (`generateStaticParams` +
 * `dynamicParams = false`), so a static export with zero events builds
 * cleanly (no prerendered detail pages) and the first real event record
 * only needs a new entry appended here.
 */

import type { ItemTranslations } from "@/lib/translations";
export interface EventRecord {
  slug: string;
  title: string;
  date: string;
  summary: string;
  tags?: string[];
  slideUrl?: string;
  recordingUrl?: string;
  /**
   * Per-item translation state (Issue #23). Absent = the record is
   * published in the language it was held in (currently Japanese);
   * see `src/lib/translations.ts`.
   */
  translations?: ItemTranslations;
}

export const EVENTS: readonly EventRecord[] = [];

export function getEventBySlug(slug: string): EventRecord | undefined {
  return EVENTS.find((event) => event.slug === slug);
}

export function getEventsSortedByDateDesc(): EventRecord[] {
  return [...EVENTS].sort((a, b) => b.date.localeCompare(a.date));
}
