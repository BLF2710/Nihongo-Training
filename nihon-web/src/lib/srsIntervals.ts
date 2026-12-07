import { en } from "../i18n/study/en.ts";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const MONTH = 30 * DAY;
const YEAR = 365 * DAY;

/** A wait until the next review in the largest unit that fits it, rounded for a button (years to one decimal). */
export type IntervalAmount = { unit: "minutes" | "hours" | "days" | "months" | "years"; amount: number };

export function intervalOf(ms: number): IntervalAmount {
  if (ms < HOUR) return { unit: "minutes", amount: Math.max(1, Math.round(ms / MINUTE)) };
  if (ms < DAY) return { unit: "hours", amount: Math.round(ms / HOUR) };
  if (ms < MONTH) return { unit: "days", amount: Math.round(ms / DAY) };
  if (ms < YEAR) return { unit: "months", amount: Math.round(ms / MONTH) };
  return { unit: "years", amount: Math.round(ms / YEAR * 10) / 10 };
}

/** The wait in English, for the pages that are not translated: "10 min", "5 h", "3 d", "2 mo", "1.5 y". */
export const formatInterval = (ms: number): string => en.flashcards.interval(intervalOf(ms));
