import api from "./axios";
import { en as englishLessonWords } from "../i18n/lesson/en";

type XpAward = { level: number; oldLevel: number; rank: string; oldRank: string };
export type LessonCompletion = { completion?: XpAward; achievements?: string[] };

export async function checkLessonAccess(lessonId: string) {
  await api.get(`/lessons/${lessonId}/access`);
}

export async function completeLesson(lessonId: string, challengeScore: number) {
  return (await api.post<LessonCompletion>(`/lessons/${lessonId}/complete`, { challengeScore })).data;
}

/** What finishing a lesson unlocked; the lesson pages word it. */
export type Celebration = { kind: "level"; from: number; to: number } | { kind: "rank"; from: string; to: string } | { kind: "achievement" };

/** The most significant thing a completion unlocked, or null when nothing changed. */
export function celebrationOf({ completion, achievements }: LessonCompletion): Celebration | null {
  if (completion && completion.level > completion.oldLevel) return { kind: "level", from: completion.oldLevel, to: completion.level };
  if (completion && completion.rank !== completion.oldRank) return { kind: "rank", from: completion.oldRank, to: completion.rank };
  if (achievements?.length) return { kind: "achievement" };
  return null;
}

/** The celebration in English, for the Japanese lessons (whose interface is not translated). */
export function completionCelebration(result: LessonCompletion): string | null {
  const celebration = celebrationOf(result);
  return celebration && englishLessonWords.celebration(celebration);
}
