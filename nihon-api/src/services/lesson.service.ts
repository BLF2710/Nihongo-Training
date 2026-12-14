import { LESSONS } from "../data/lessons";
import type { LessonDefinition } from "../data/lessons";
import { isLessonCompleted } from "../repositories/lesson-progress.repository";

export { LESSONS };
export type { LessonDefinition };

export const findLesson = (lessonId: unknown) => LESSONS.find(item => item.id === lessonId);

/** A lesson's own requirement: the lesson before it is completed. XP and level never lock a lesson. */
export function getLessonAccess(lesson: LessonDefinition, previousLessonCompleted: boolean) {
  const reasons: string[] = [];
  if (lesson.previousLessonId && !previousLessonCompleted) reasons.push("Complete the previous lesson");
  return { allowed: reasons.length === 0, reasons };
}

export async function canUserAccessLesson(userId: number, lesson: LessonDefinition) {
  const previousLessonCompleted = lesson.previousLessonId ? await isLessonCompleted(userId, lesson.previousLessonId) : false;
  return getLessonAccess(lesson, previousLessonCompleted);
}
