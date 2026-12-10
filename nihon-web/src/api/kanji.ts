import api from "./axios";
import { kanjiProgressResponseSchema, type KanjiProgress } from "./kanjiSchemas";
import { parseResponse } from "./responses";
export type { KanjiProgress };
export type KanjiQuestion = {
  id: string; kanjiId: string; character: string; kind: "meaning" | "reading" | "vocabulary";
  display: string; prompt: string; options: string[];
};
export type KanjiAnswer = { correct: boolean; correctAnswer: string; progress: KanjiProgress };
export async function fetchKanjiProgress(signal?: AbortSignal) {
  const { data } = await api.get<unknown>("/kanji/progress", { signal });
  return parseResponse(kanjiProgressResponseSchema, data, "/kanji/progress").progress;
}
export async function startKanjiPractice(size: number, kanjiId?: string) {
  return (await api.post<{ questions: KanjiQuestion[] }>("/kanji/practice", { size, kanjiId })).data.questions;
}
export async function answerKanji(questionId: string, answerIndex: number) {
  return (await api.post<KanjiAnswer>("/kanji/answer", { questionId, answerIndex })).data;
}

/** The learner's own flashcard list: kanji ids in the order they were added. */
export async function fetchKanjiFlashcards(signal?: AbortSignal) {
  return (await api.get<{ kanjiIds: string[] }>("/kanji/flashcards", { signal })).data.kanjiIds;
}
export async function addKanjiFlashcard(kanjiId: string) {
  return (await api.put<{ kanjiIds: string[] }>(`/kanji/flashcards/${encodeURIComponent(kanjiId)}`)).data.kanjiIds;
}
export async function removeKanjiFlashcard(kanjiId: string) {
  return (await api.delete<{ kanjiIds: string[] }>(`/kanji/flashcards/${encodeURIComponent(kanjiId)}`)).data.kanjiIds;
}
