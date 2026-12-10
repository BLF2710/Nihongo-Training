import { enrollSrsItems } from "../api/srs";
import type { CourseUnit } from "../api/units";
import { getUserHandle } from "./authStorage";

// Kept apart from srsDeck.ts so the pages that only keep the deck in step (dashboard, village) don't download the
// course and Kanji data: srsDeck.ts is loaded only when there are new lessons to send.
const completedLessonIds = (units: CourseUnit[]) => new Set(units.flatMap(unit => unit.lessons.filter(lesson => lesson.completed).map(lesson => lesson.id)));
const syncedKey = () => `srs-deck:${getUserHandle() ?? ""}`;

/**
 * Adds the words and Kanji of every completed lesson to the review deck. Sent again only when the set of
 * completed lessons changes (remembered in this browser; the server ignores cards it already has).
 */
export async function syncDeck(units: CourseUnit[]): Promise<number> {
  const completed = completedLessonIds(units);
  const fingerprint = [...completed].sort().join(",");
  let synced: string | null = null;
  try { synced = localStorage.getItem(syncedKey()); } catch { /* treated as never synced */ }
  if (!completed.size || synced === fingerprint) return 0;
  const { deckItemsFor } = await import("./srsDeck");
  const added = await enrollSrsItems(deckItemsFor(completed));
  try { localStorage.setItem(syncedKey(), fingerprint); } catch { /* the next visit sends the deck again */ }
  return added;
}
