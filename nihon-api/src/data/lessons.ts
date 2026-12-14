import { IMPORTED_LESSONS } from "./imported-course";

export type LessonDefinition = { id: string; slug: string; title: string; unit: string; previousLessonId?: string };

export const LESSONS: LessonDefinition[] = IMPORTED_LESSONS;
