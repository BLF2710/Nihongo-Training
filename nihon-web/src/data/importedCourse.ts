import { LESSON_SUMMARY_LOADERS } from "virtual:course-lesson-summaries";
import { cachedByKey } from "./cachedByKey";
import type { LessonSummary } from "./japaneseN5Lessons";
import { IMPORTED_UNITS } from "./importedUnits";
import { applyPublishedLessonEdits } from "./lessonEdits";

// The lesson summaries added by scripts/import-course.mjs, for the published units only (importedUnits.ts), loaded one
// level at a time (build-tools/courseLessonSplit.ts): everything but the lesson-page fields (lessonBodies.ts). Each
// loader returns the same promise every time, so pages can wait for it with React's `use`.
export { IMPORTED_UNITS };

const LEVEL_OF_LESSON = new Map(IMPORTED_UNITS.flatMap(unit => unit.lessonIds.map(lessonId => [lessonId, unit.level] as const)));
const PUBLISHED_UNIT_IDS = new Set(IMPORTED_UNITS.map(unit => unit.id));
const NO_LESSONS: Promise<readonly LessonSummary[]> = Promise.resolve([]);

/** The level of a published lesson ("N5", …), if the course has it. */
export const japaneseLevelOfLesson = (lessonId: string): string | undefined => LEVEL_OF_LESSON.get(lessonId);

// The importer validates the lessons before writing them, so the summaries have the LessonSummary shape.
async function loadLevel(level: string): Promise<readonly LessonSummary[]> {
  const loader = LESSON_SUMMARY_LOADERS[level];
  if (!loader) return [];
  const lessons = ((await loader()).default as LessonSummary[]).filter(lesson => lesson.unitId && PUBLISHED_UNIT_IDS.has(lesson.unitId));
  applyPublishedLessonEdits(lessons);
  return lessons;
}

const loadLevelOnce = cachedByKey(loadLevel);

/** A level's published lessons as learners see them (with published edits), in course order. */
export const loadJapaneseLessons = (level: string | undefined): Promise<readonly LessonSummary[]> => level ? loadLevelOnce(level) : NO_LESSONS;

/** Every lesson of the levels the given lessons belong to, in course order. */
export async function loadJapaneseLessonsOf(lessonIds: Iterable<string>): Promise<LessonSummary[]> {
  const wanted = new Set([...lessonIds].flatMap(lessonId => japaneseLevelOfLesson(lessonId) ?? []));
  const levels = Object.keys(LESSON_SUMMARY_LOADERS).filter(level => wanted.has(level));
  return (await Promise.all(levels.map(loadJapaneseLessons))).flat();
}

const loadEveryLevel = cachedByKey(async () => (await Promise.all(Object.keys(LESSON_SUMMARY_LOADERS).map(loadJapaneseLessons))).flat());

/** The whole course, level by level (the lesson editor). */
export const loadAllJapaneseLessons = (): Promise<readonly LessonSummary[]> => loadEveryLevel("all");
