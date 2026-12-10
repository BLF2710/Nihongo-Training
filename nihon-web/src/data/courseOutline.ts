import { LESSON_OUTLINE } from "virtual:course-outline";
import { IMPORTED_UNITS } from "./importedUnits";
import { publishedOutlineEdit } from "./lessonEdits";

// Every published lesson's id, slug, number, title and words, in course order: the light part of the course
// (build-tools/courseLessonSplit.ts) for code that works across all levels without the rest of the lesson content
// (data/importedCourse.ts). A published admin edit of a lesson's title or words replaces the original.
export type OutlineLesson = (typeof LESSON_OUTLINE)[number];
export type CourseWord = { japanese: string; romaji: string; meaning: string };

const OUTLINE_BY_ID = new Map(LESSON_OUTLINE.map(lesson => [lesson.id, lesson]));

export const COURSE_OUTLINE: OutlineLesson[] = IMPORTED_UNITS.flatMap(unit => unit.lessonIds.flatMap(lessonId => {
  const lesson = OUTLINE_BY_ID.get(lessonId);
  return lesson ? [{ ...lesson, ...publishedOutlineEdit(lessonId) }] : [];
}));

export const COURSE_VOCABULARY: CourseWord[] = COURSE_OUTLINE.flatMap(lesson =>
  lesson.vocabulary.map(([japanese, romaji, meaning]) => ({ japanese, romaji, meaning })));
