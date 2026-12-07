import { z } from "zod";
import api from "./axios";
import { numeric, parseResponse } from "./responses";
import type { KanaApiCharacter } from "../data/hiraganaLearning";
import type { KanaScript } from "../lib/kanaReview";

export type KanaAnswerResult = { correct: boolean; correctAnswer: string; type?: KanaScript };

const kanaCharactersSchema = z.object({ characters: z.array(z.object({ id: numeric, kana: z.string(), romaji: z.string() }) satisfies z.ZodType<KanaApiCharacter>) });

export async function fetchKanaCharacters(script: KanaScript, signal?: AbortSignal) {
  const { data } = await api.get<unknown>("/quiz/characters", { params: { type: script }, signal });
  return parseResponse(kanaCharactersSchema, data, "/quiz/characters").characters;
}

/** Sending the same submissionId again replays the saved result instead of counting twice. */
export async function submitKanaAnswer(answer: { type: KanaScript; kanaId: number; answer: string; submissionId: string }) {
  return (await api.post<KanaAnswerResult>("/quiz/answer", answer)).data;
}
