import { z } from "zod";
import { numeric } from "./responses.ts";

// A learner's progress with each kanji (GET /kanji/progress, and the progress sent back after an answer).
export const kanjiProgressSchema = z.object({
  kanjiId: z.string(), correctCount: numeric, wrongCount: numeric, total: numeric, accuracy: numeric,
  status: z.enum(["untested", "learning", "mastered"]), lastPracticedAt: z.string().nullable(),
});
export type KanjiProgress = z.output<typeof kanjiProgressSchema>;

export const kanjiProgressResponseSchema = z.object({ progress: z.array(kanjiProgressSchema) });
