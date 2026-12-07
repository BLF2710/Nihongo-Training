import { z } from "zod";
import api from "./axios";
import { numeric, parseResponse } from "./responses";

const xpSources = ["lesson_completion", "lesson_challenge", "assessment", "quiz", "game", "review", "mistake", "kanji",
  "practice", "mock_exam", "mock_exam_pass", "speaking_test", "daily_goal", "achievement", "streak"] as const;
const xpSourceSchema = z.enum(xpSources);
const activitySourceSchema = z.enum(xpSources).exclude(["achievement", "streak"]);
const achievementCategorySchema = z.enum(["lessons", "units", "review", "kanji", "streaks", "tests", "friends", "levels"]);
export type XpSource = z.infer<typeof xpSourceSchema>;
export type ActivitySource = z.infer<typeof activitySourceSchema>;
export type AchievementCategory = z.infer<typeof achievementCategorySchema>;

const levelProgressSchema = z.object({ level: numeric, currentLevelXp: numeric, nextLevelXp: numeric, progressXp: numeric, progressPercent: numeric });
const rankSchema = z.object({ name: z.string(), xp: numeric });
const achievementSchema = z.object({
  id: z.string(), title: z.string(), description: z.string(), xpReward: numeric, category: achievementCategorySchema, icon: z.string(),
  goal: numeric, progress: numeric, earnedAt: z.string().nullable(),
});
const todayActivitySchema = z.object({ source: activitySourceSchema, amount: numeric, dailyCap: numeric.nullable(), earned: numeric });
const gamificationSchema = z.object({
  xp: numeric, level: levelProgressSchema, rank: z.string(), nextRank: rankSchema.nullable(), ranks: z.array(rankSchema),
  streak: z.object({ current: numeric, longest: numeric }),
  today: z.object({ date: z.string(), xp: numeric, activities: z.array(todayActivitySchema) }),
  achievements: z.array(achievementSchema),
  recent: z.array(z.object({ source: xpSourceSchema, amount: numeric, createdAt: z.string() })),
});
export type LevelProgress = z.infer<typeof levelProgressSchema>;
export type Rank = z.infer<typeof rankSchema>;
export type Achievement = z.infer<typeof achievementSchema>;
export type TodayActivity = z.infer<typeof todayActivitySchema>;
export type Gamification = z.infer<typeof gamificationSchema>;

export async function fetchGamification(signal?: AbortSignal) {
  const endpoint = "/profile/me/gamification";
  return parseResponse(gamificationSchema, (await api.get<unknown>(endpoint, { signal })).data, endpoint);
}
