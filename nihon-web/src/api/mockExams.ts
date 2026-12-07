import { z } from "zod";
import api from "./axios";
import { numeric } from "./responses";
import type { MockResult } from "../data/mockExams";

export type SavedMockResult = MockResult & { id: number; level: string; timedOut: boolean; createdAt: string };
/** A saved result as the API sends it; the type is the browser's own grading result (data/mockExams), so this checks
 *  the API against it rather than defining it. */
export const savedMockResultSchema: z.ZodType<SavedMockResult> = z.object({
  correct: numeric, total: numeric, percent: numeric, passed: z.boolean(),
  sections: z.array(z.object({ id: z.string(), title: z.string(), correct: numeric, total: numeric, percent: numeric, reached: z.boolean() })),
  id: numeric, level: z.string(), timedOut: z.boolean(), createdAt: z.string(),
});
export type MockHistory = { results: SavedMockResult[]; attempts: number; bestPercent: number | null; hasPassed: boolean };

/** The server grades the answers itself, saves the result and notes the wrong answers as mistakes. */
export async function submitMockExam(level: string, answers: Record<string, number>, timedOut: boolean) {
  return (await api.post<{ result: SavedMockResult }>(`/mock-exams/${encodeURIComponent(level)}/results`, { answers, timedOut })).data.result;
}

export async function fetchMockHistory(level: string, signal?: AbortSignal) {
  return (await api.get<MockHistory>(`/mock-exams/${encodeURIComponent(level)}/results`, { signal })).data;
}
