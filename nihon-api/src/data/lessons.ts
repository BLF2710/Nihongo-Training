import { IMPORTED_LESSONS } from "./imported-course";

export type LessonDefinition = { id: string; slug: string; title: string; unit: string; previousLessonId?: string; minimumLevel?: number; minimumRank?: string };

export const LESSONS: LessonDefinition[] = IMPORTED_LESSONS;
