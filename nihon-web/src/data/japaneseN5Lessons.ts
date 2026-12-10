import type { StoredReadingQuestion } from "../../../shared/course/readingQuestions.ts";
import { IMPORTED_LESSONS } from "./importedCourse";
export type Question = { prompt: string; options: string[]; correct: string; explanation: string };
/** A review lesson's passage; its questions may be of any reading kind (shared/course/readingQuestions.ts). */
export type ReadingPassage = { genre: string; text: string; translation: string; questions: StoredReadingQuestion[] };
export type LessonSummary = { unitId?: string; level?: string; isReview?: boolean; titleJp?: string; reading?: ReadingPassage; unitNumber?: number; lessonNumber?: number; grammar?: { title: string; pattern: string; explanation: string; examples: { japanese: string; romaji: string; meaning: string }[]; notes?: string[] }[]; id: string; slug: string; title: string; vocabulary: [string, string, string][]; examples: [string, string][]; dialogue: [string, string, string, string][] };
// Read only by the lesson page; for imported units it is loaded on demand (see lessonBodies.ts).
export type LessonBody = { objectives: string[]; concept: { title: string; text: string; examples: string[] }; practice: Question[]; challenge: Question[] };
export type N5Lesson = LessonSummary & LessonBody;

export const N5_LESSONS: LessonSummary[] = IMPORTED_LESSONS;
