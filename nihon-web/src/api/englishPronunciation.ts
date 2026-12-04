import api from "./axios";

// Scored English speaking practice: Azure pronunciation assessment on the server, when it is set up there.
export type EnglishPronunciationStatus = { available: boolean; dailyLimit: number };
export type WeakWord = { word: string; accuracy: number; errorType: string };
export type EnglishPronunciationResult =
  | { status: "assessed"; transcript: string; accuracy: number; fluency: number; completeness: number; passed: boolean; weakWords: WeakWord[] }
  | { status: "no_speech"; message: string };

/** Scoring a short recording takes a few seconds; allow for a slow service. */
const SCORING_TIMEOUT_MS = 45_000;

export const fetchEnglishPronunciationStatus = async (signal?: AbortSignal) =>
  (await api.get<EnglishPronunciationStatus>("/english-pronunciation", { signal })).data;
export const assessEnglishSentence = async (text: string, audio: string) =>
  (await api.post<EnglishPronunciationResult>("/english-pronunciation/assessments", { text, audio }, { timeout: SCORING_TIMEOUT_MS })).data;
