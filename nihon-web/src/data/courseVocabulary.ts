import { LESSON_VOCABULARY } from "virtual:course-vocabulary";
import { IMPORTED_UNITS } from "./importedUnits";
import { publishedLessonVocabulary } from "./lessonEdits";

// The words of every published lesson, in course order, without the rest of the course data (importedCourse.ts),
// for code that needs only the words. A published admin edit of a lesson's vocabulary replaces the original.
export type CourseWord = { japanese: string; romaji: string; meaning: string };

export const COURSE_VOCABULARY: CourseWord[] = IMPORTED_UNITS.flatMap(unit => unit.lessonIds.flatMap(lessonId =>
  (publishedLessonVocabulary(lessonId) ?? LESSON_VOCABULARY[lessonId] ?? []).map(([japanese, romaji, meaning]) => ({ japanese, romaji, meaning }))));
