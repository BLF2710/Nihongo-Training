import { z } from "zod";
import api from "./axios";
import { numeric, parseResponse } from "./responses";

export type SrsGrade = "again" | "hard" | "good" | "easy";
export type SrsItemType = "vocabulary" | "kanji";
export type SrsItem = { itemType: SrsItemType; itemId: string };
/** A card due today; `intervals` is the wait (ms) until it returns for each grade. */
export type SrsQueueCard = SrsItem & { isNew: boolean; repetitions: number; lapses: number; intervals: Record<SrsGrade, number> };
export const srsSummarySchema = z.object({
  total: numeric, newCards: numeric, dueNow: numeric, dueToday: numeric, learned: numeric, mature: numeric, reviewedToday: numeric,
  /** Studied cards due within the next day that can be reviewed ahead, and hidden cards (left out of reviews). */
  dueSoon: numeric, suspended: numeric,
  /** New cards still allowed today, and reviews plus new cards ready now. */
  newToday: numeric, dueTotal: numeric,
});
export type SrsSummary = z.infer<typeof srsSummarySchema>;

/** Each course has its own deck: English words, or Japanese words and Kanji. */
export type SrsCourse = "japanese" | "english";

/** The server accepts at most this many cards per request. */
const ENROLMENT_BATCH = 500;

export async function fetchSrsSummary(signal?: AbortSignal, course: SrsCourse = "japanese") {
  return parseResponse(srsSummarySchema, (await api.get<unknown>("/srs/summary", { signal, params: { course } })).data, "/srs/summary");
}

/** Today's cards, or with `ahead` the studied cards due within the next day. */
export async function fetchSrsQueue(signal?: AbortSignal, options: { ahead?: boolean; course?: SrsCourse } = {}) {
  const params = { course: options.course ?? "japanese", ...(options.ahead ? { ahead: 1 } : {}) };
  return (await api.get<{ cards: SrsQueueCard[]; newLimit: number }>("/srs/queue", { signal, params })).data;
}

export type DeckStatus = "new" | "learning" | "mature" | "suspended";
export type DeckCardState = SrsItem & { status: DeckStatus; dueAt: string | null; intervalDays: number; repetitions: number; lapses: number };

export async function fetchSrsDeck(signal?: AbortSignal, course: SrsCourse = "japanese") {
  return (await api.get<{ cards: DeckCardState[] }>("/srs/cards", { signal, params: { course } })).data.cards;
}

/** Hides a card from reviews (it stays in the deck with its progress) or shows it again. */
export async function setCardSuspended(item: SrsItem, suspended: boolean) {
  await api.patch(`/srs/cards/${item.itemType}/${encodeURIComponent(item.itemId)}`, { suspended });
}

/** Adds cards to the learner's deck; cards already there keep their schedule. */
export async function enrollSrsItems(items: SrsItem[]) {
  let added = 0;
  for (let start = 0; start < items.length; start += ENROLMENT_BATCH) {
    added += (await api.post<{ added: number }>("/srs/cards", { items: items.slice(start, start + ENROLMENT_BATCH) })).data.added;
  }
  return added;
}

export async function reviewSrsCard(item: SrsItem, grade: SrsGrade, options: { ahead?: boolean } = {}) {
  const body = { itemType: item.itemType, itemId: item.itemId, grade, ...(options.ahead ? { ahead: true } : {}) };
  return (await api.post<{ dueAt: string; intervalDays: number; intervals: Record<SrsGrade, number> }>("/srs/reviews", body)).data;
}
