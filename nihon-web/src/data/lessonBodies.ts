import { LESSON_BODY_LOADERS } from "virtual:course-lesson-bodies";
import type { LessonBody, LessonSummary } from "./japaneseN5Lessons";
import { publishedLessonBody } from "./lessonEdits";

export class LessonBodyNotFoundError extends Error {
  constructor(lessonId: string) { super(`No lesson content was found for ${lessonId}.`); this.name = "LessonBodyNotFoundError"; }
}

function isLessonBody(value: unknown): value is LessonBody {
  if (typeof value !== "object" || value === null) return false;
  const { objectives, concept, practice, challenge } = value as Record<string, unknown>;
  return Array.isArray(objectives) && typeof concept === "object" && concept !== null && Array.isArray(practice) && Array.isArray(challenge);
}

/** The lesson-page part of a lesson as learners see it: a published edit if there is one, otherwise the original. */
export async function loadLessonBody(lesson: LessonSummary): Promise<LessonBody> {
  return publishedLessonBody(lesson.id) ?? loadOriginalLessonBody(lesson);
}

/** The lesson-page part as it is in the course files, loaded as one chunk per unit. */
export async function loadOriginalLessonBody(lesson: LessonSummary): Promise<LessonBody> {
  const loadUnit = lesson.unitId ? LESSON_BODY_LOADERS[lesson.unitId] : undefined;
  if (!loadUnit) throw new LessonBodyNotFoundError(lesson.id);
  const body = (await loadUnit()).default[lesson.id];
  if (!isLessonBody(body)) throw new LessonBodyNotFoundError(lesson.id);
  return body;
}
