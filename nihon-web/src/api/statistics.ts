import { z } from "zod";
import api from "./axios";
import type { EnglishPracticeRow } from "../lib/englishStudy";
import type { CourseLanguage } from "../lib/courseLevel";
import type { CharacterStat } from "../lib/kanaReview";
import { mistakeCountsSchema } from "./mistakes";
import { savedMockResultSchema } from "./mockExams";
import { maybe, numeric, parseResponse } from "./responses";
import { srsSummarySchema } from "./srs";

const characterStatSchema: z.ZodType<CharacterStat> = z.object({
  id: numeric, kana: z.string(), romaji: z.string(), correctCount: numeric, wrongCount: numeric, total: numeric, accuracy: numeric,
  status: z.enum(["mastered", "learning", "untested"]),
});
const modeStatsSchema = z.object({ totalCorrect: numeric, totalWrong: numeric, totalAnswers: numeric, accuracy: numeric, characters: z.array(characterStatSchema) });
const gameTypeStatsSchema = z.object({ gameType: z.string(), gamesPlayed: numeric, highScore: numeric, avgAccuracy: numeric, totalPoints: numeric });
const recentGameSchema = z.object({ gameType: z.string(), score: numeric, accuracy: numeric, difficulty: z.string(), timeTakenSeconds: numeric, playedAt: z.string() });
const englishStatsSchema = z.object({
  totalGames: numeric, totalPoints: numeric, avgAccuracy: numeric, bestScore: numeric,
  byGameType: z.array(gameTypeStatsSchema), recentGames: z.array(recentGameSchema),
});
const statisticsSchema = z.object({
  totalCorrect: numeric, totalWrong: numeric, totalAnswers: numeric, accuracy: numeric,
  hiragana: maybe(modeStatsSchema), katakana: maybe(modeStatsSchema), english: englishStatsSchema.nullish(),
});
export type ModeStats = z.infer<typeof modeStatsSchema>;
export type GameTypeStats = z.infer<typeof gameTypeStatsSchema>;
export type RecentGame = z.infer<typeof recentGameSchema>;
export type EnglishStats = z.infer<typeof englishStatsSchema>;
export type StatisticsResponse = z.infer<typeof statisticsSchema>;

export async function fetchStatistics() {
  return parseResponse(statisticsSchema, (await api.get<unknown>("/statistics")).data, "/statistics");
}

const learningOverviewSchema = z.object({
  studyTime: z.object({ days: z.array(z.object({ day: z.string(), seconds: numeric })), goalMinutes: numeric, totalSeconds: numeric, daysGoalMet: numeric }),
  lessons: z.object({ completed: numeric, weeks: z.array(z.object({ week: z.string(), lessons: numeric, averageScore: numeric.nullable() })) }),
  assessments: z.array(z.object({ unitId: z.string(), level: z.string(), number: numeric, title: z.string(), bestScore: numeric, isPassed: z.boolean() })),
  /** The Japanese course's Kanji; null for the English course. */
  kanji: z.object({ total: numeric, mastered: numeric, learning: numeric, untested: numeric }).nullable(),
  srs: srsSummarySchema.extend({ days: z.array(z.object({ day: z.string(), reviews: numeric, remembered: numeric })) }),
  mistakes: mistakeCountsSchema,
  mockExams: z.array(savedMockResultSchema),
  practice: z.array(z.object({ kind: z.string(), sessions: numeric, answered: numeric, correct: numeric })),
  speaking: z.array(z.object({ level: z.string(), attempts: numeric, bestScore: numeric, tasksMet: numeric })),
});
/** Everything beyond Kana and the arcade for one course, from the server: study time (shared by both courses), lessons,
 *  tests, Kanji, reviews, mistakes and practice. */
export type LearningOverview = z.infer<typeof learningOverviewSchema>;

export async function fetchLearningOverview(signal?: AbortSignal, course: CourseLanguage = "japanese") {
  const endpoint = `/statistics/overview?course=${course}`;
  return parseResponse(learningOverviewSchema, (await api.get<unknown>(endpoint, { signal })).data, endpoint);
}

/** The English course's listening, speaking and review rounds, per kind and level. */
export async function fetchEnglishPractice(signal?: AbortSignal) {
  return (await api.get<{ sessions: EnglishPracticeRow[] }>("/statistics/english-practice", { signal })).data.sessions;
}
