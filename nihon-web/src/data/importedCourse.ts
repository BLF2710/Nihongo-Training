import lessons from "../../../shared/course/lessons.json";
import type { LessonSummary } from "./japaneseN5Lessons";
import { IMPORTED_UNITS } from "./importedUnits";
import { applyPublishedLessonEdits } from "./lessonEdits";

// Content added by scripts/import-course.mjs, for the published units only (importedUnits.ts).
// In the web build lessons.json holds summaries only: the lesson-page fields are split off per unit
// (build-tools/courseLessonSplit.ts, read through lessonBodies.ts).
export { IMPORTED_UNITS };
export const IMPORTED_LESSONS = (lessons as unknown as LessonSummary[]).filter(lesson => IMPORTED_UNITS.some(unit => unit.id === lesson.unitId));
applyPublishedLessonEdits(IMPORTED_LESSONS);
