import { z } from "zod";
import api from "./axios";
import { maybe, numeric, parseResponse } from "./responses";

const mistakeSourceSchema = z.enum(["lesson", "review", "assessment", "mock_exam", "kana", "kanji"]);
export type MistakeSource = z.infer<typeof mistakeSourceSchema>;
const mistakeBase = z.object({
  id: numeric, source: mistakeSourceSchema, label: z.string(), prompt: z.string(), options: maybe(z.array(z.string())), given: maybe(z.string()),
  wrongCount: numeric, correctStreak: numeric, lastWrongAt: z.string(), resolvedAt: z.string().nullable(),
});
/**
 * A question the learner got wrong. An assessment's mistakes are locked (no right answer, no practice) until the
 * learner passes that assessment, so the notebook can't be used to learn the test's answers.
 */
const mistakeSchema = z.discriminatedUnion("isLocked", [
  mistakeBase.extend({ isLocked: z.literal(true) }),
  mistakeBase.extend({ isLocked: z.literal(false), answer: z.string(), explanation: maybe(z.string()) }),
]);
export const mistakeCountsSchema = z.object({ open: numeric, resolved: numeric, bySource: z.record(mistakeSourceSchema, numeric) });
const notebookSchema = z.object({ mistakes: z.array(mistakeSchema), counts: mistakeCountsSchema, correctInARowToResolve: numeric });
export type Mistake = z.infer<typeof mistakeSchema>;
export type MistakeCounts = z.infer<typeof mistakeCountsSchema>;
export type Notebook = z.infer<typeof notebookSchema>;
/** One challenge question from a finished lesson. */
export type LessonAnswer = { prompt: string; options: string[]; answer: string; given: string; correct: boolean; explanation?: string };

/** One course's notebook: Japanese and English mistakes are kept apart. */
export async function fetchMistakes(status: "open" | "resolved", course: "japanese" | "english", signal?: AbortSignal) {
  return parseResponse(notebookSchema, (await api.get<unknown>("/mistakes", { params: { status, course }, signal })).data, "/mistakes");
}

const characterProgress = z.object({ correctCount: numeric, wrongCount: numeric, total: numeric, accuracy: numeric, status: z.enum(["untested", "learning", "mastered"]) });
const weakKanaSchema = characterProgress.extend({ script: z.enum(["hiragana", "katakana"]), id: numeric, kana: z.string(), romaji: z.string() });
const weakKanjiSchema = characterProgress.extend({ kanjiId: z.string(), character: z.string(), meaning: z.string() });
/** Characters missed at least once and still answered below `weakBelowPercent`, weakest first. */
const weakCharactersSchema = z.object({ kana: z.array(weakKanaSchema), kanji: z.array(weakKanjiSchema), weakBelowPercent: numeric });
export type WeakKana = z.infer<typeof weakKanaSchema>;
export type WeakKanji = z.infer<typeof weakKanjiSchema>;
export type WeakCharacters = z.infer<typeof weakCharactersSchema>;

export async function fetchWeakCharacters(signal?: AbortSignal) {
  const endpoint = "/mistakes/weak-characters";
  return parseResponse(weakCharactersSchema, (await api.get<unknown>(endpoint, { signal })).data, endpoint);
}

export async function practiseMistake(id: number, correct: boolean) {
  return (await api.post<{ correctStreak: number; wrongCount: number; isResolved: boolean }>(`/mistakes/${id}/practice`, { correct })).data;
}

export async function deleteMistake(id: number) {
  await api.delete(`/mistakes/${id}`);
}

export async function recordLessonAnswers(lessonId: string, answers: LessonAnswer[]) {
  await api.post(`/mistakes/lessons/${encodeURIComponent(lessonId)}`, { answers });
}

type ChallengeQuestion = { prompt: string; options: readonly string[]; correct: string; explanation?: string };

/**
 * Sends a finished lesson's challenge answers to the mistake notebook (wrong ones are noted, right ones count
 * toward clearing earlier mistakes). Failure is not shown: the lesson itself is already saved.
 */
export function recordLessonChallenge(lessonId: string, questions: readonly ChallengeQuestion[], answers: Record<number, string>) {
  const answered = questions.flatMap((question, index) => {
    const given = answers[index];
    if (given === undefined) return [];
    const { prompt, options, correct, explanation } = question;
    return [{ prompt, options: [...options], answer: correct, given, correct: given === correct, ...(explanation ? { explanation } : {}) }];
  });
  if (answered.length) void recordLessonAnswers(lessonId, answered).catch(() => { /* see above */ });
}
