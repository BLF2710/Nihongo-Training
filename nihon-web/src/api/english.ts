import api from "./axios";
import type { EnglishCourseLevel } from "../lib/courseLevel";

/** A level or topic track as the course's ids carry it (`a2`, `it`), or every one of them. */
export type ArcadeLevel = "all" | Lowercase<EnglishCourseLevel>;

export type MatchPair = {
  id: number;
  word: string;
  definition: string;
  category: string;
  level: string;
};

export type ScrambleQuestion = {
  id: number;
  wordLength: number;
  scrambledLetters: string[];
  originalWord: string;
  definition: string;
  /** The word's Vietnamese meaning. */
  hint: string;
  category: string;
  level: string;
};

export type GameScore = {
  gameType: string;
  sessionId: string | null;
  score: number;
  accuracy: number;
  difficulty: string;
  timeTakenSeconds: number;
};

export async function fetchMatchPairs(level: ArcadeLevel, count: number) {
  return (await api.get<{ pairs: MatchPair[] }>("/english/games/match", { params: { level, count } })).data.pairs;
}

export async function fetchScrambleQuestions(level: ArcadeLevel, count: number) {
  return (await api.get<{ questions: ScrambleQuestion[] }>("/english/games/scramble", { params: { level, count } })).data.questions;
}

export async function submitGameScore(score: GameScore) {
  await api.post("/english/games/score", score);
}
