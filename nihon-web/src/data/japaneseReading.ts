import type { ReadingQuestion } from "../../../shared/course/readingQuestions.ts";
import { japaneseParagraphs } from "../lib/japaneseReadingText";
import { toReadingQuestions } from "../lib/japaneseReadingQuestions";
import { cachedByKey } from "./cachedByKey";
import { loadJapaneseLessons } from "./importedCourse";
import type { LessonSummary, ReadingPassage } from "./japaneseN5Lessons";

/** A review lesson's passage as the Reading page shows it: its lines as paragraphs and its questions ready to ask. */
export type UnitReading = Omit<ReadingPassage, "questions"> & {
  id: string; unitId: string; unitNumber: number; lessonTitle: string; lessonHref: string;
  paragraphs: readonly string[]; questions: readonly ReadingQuestion[];
};

// Reading passages belong to lessons; this is the same content grouped for the Reading screen. Built from lessons
// with their published admin edits (data/importedCourse.ts), so an edited passage shows here as edited.
export const readingsOf = (lessons: readonly LessonSummary[]): UnitReading[] => lessons.flatMap(lesson => {
  if (!lesson.reading) return [];
  const id = `${lesson.id}:reading`;
  return [{
    ...lesson.reading, id, unitId: lesson.unitId ?? `japanese-n5-unit-${lesson.unitNumber ?? 1}`, unitNumber: lesson.unitNumber ?? 1,
    lessonTitle: lesson.title, lessonHref: `/lessons/japanese/${lesson.slug}`,
    paragraphs: japaneseParagraphs(lesson.reading.text), questions: toReadingQuestions(lesson.reading.questions, id),
  }];
});

/** A level's reading passages; the same promise every time (for React's `use`). */
export const loadJapaneseReadings = cachedByKey(async level => readingsOf(await loadJapaneseLessons(level)));
