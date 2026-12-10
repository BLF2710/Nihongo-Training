import type { LessonDefinition } from "../data/lessons";
import { collectOutcomes, lessonCompletedChannel } from "../events/lessonCompleted";
import { saveLessonScore } from "../repositories/lesson-progress.repository";
import { HttpError } from "../utils/http-error";
import { evaluateAchievements } from "./achievement.service";
import { summarizeReward } from "./gamification.service";
import { canAccessCourseLesson } from "./unit.service";
import { awardXP } from "./xp.service";

const lessonCompleted = lessonCompletedChannel({ awardXp: awardXP, evaluateAchievements });

/**
 * Saves a finished lesson and announces it; the subscribers pay its XP (at most once per lesson)
 * and grant achievements. Returns what the learner earned.
 */
export async function completeLesson(userId: number, lesson: LessonDefinition, submission: { challengeScore?: unknown }) {
  const access = await canAccessCourseLesson(userId, lesson);
  if (!access.allowed) throw new HttpError(403, "Lesson is locked", { reasons: access.reasons });
  const score = Number(submission.challengeScore);
  if (!Number.isInteger(score) || score < 0 || score > 100) throw new HttpError(400, "Challenge score must be between 0 and 100");
  await saveLessonScore(userId, lesson.id, score);
  const { completion, challenge, achievements } = collectOutcomes(await lessonCompleted.publish({ userId, lessonId: lesson.id, score }));
  const reward = await summarizeReward(userId, { awards: [completion, challenge], achievements, startXp: completion.oldXp });
  return { completion, challenge, reward };
}

