import { cachedByKey } from "./cachedByKey";
import type { GrammarPoint, StudyLesson, StudyUnit, VocabularyItem } from "./studyReference";
import { COURSE_OUTLINE } from "./courseOutline";
import { IMPORTED_UNITS, loadJapaneseLessons } from "./importedCourse";
import type { LessonSummary } from "./japaneseN5Lessons";

// Vocabulary and grammar are projected from lesson content, not copied into a second catalog.
type LessonWords = Pick<LessonSummary, "id" | "slug" | "title" | "lessonNumber" | "vocabulary">;
/** A study lesson without its grammar: what the whole-course word lists use (the outline has no grammar). */
export type WordLesson = Omit<StudyLesson, "grammar">;
export type WordUnit = Omit<StudyUnit, "lessons"> & { lessons: WordLesson[] };

function wordLessonOf(lesson: LessonWords, unitId: string, index: number): WordLesson {
  const vocabulary: VocabularyItem[] = lesson.vocabulary.map(([japanese, romaji, meaning]) => ({
    id: `${lesson.id}:${japanese}`, unitId, lessonId: lesson.id, japanese, romaji, meaning,
  }));
  return { id: lesson.id, number: lesson.lessonNumber ?? index + 1, title: lesson.title, href: `/lessons/japanese/${lesson.slug}`, vocabulary };
}

const grammarOf = (lesson: LessonSummary, unitId: string): GrammarPoint[] => (lesson.grammar ?? []).map((point, pointIndex) => ({
  ...point, id: `${lesson.id}:grammar-${pointIndex + 1}`, unitId, lessonId: lesson.id,
}));

/** Every published unit with its lessons' words, from the course outline: available without loading any level. */
export const JAPANESE_WORD_UNITS: WordUnit[] = IMPORTED_UNITS.map(({ id, number, title }) => ({
  id, number, title,
  lessons: COURSE_OUTLINE.filter(lesson => lesson.unitId === id).map((lesson, index) => wordLessonOf(lesson, id, index)),
}));

/** One level's units with their lessons' words and grammar. */
export function studyUnitsOf(level: string, lessons: readonly LessonSummary[]): StudyUnit[] {
  return IMPORTED_UNITS.filter(unit => unit.level === level).map(({ id, number, title }) => ({
    id, number, title,
    lessons: lessons.filter(lesson => lesson.unitId === id).map((lesson, index) => ({ ...wordLessonOf(lesson, id, index), grammar: grammarOf(lesson, id) })),
  }));
}

/** A level's study units, loaded with the level's lessons; the same promise every time (for React's `use`). */
export const loadJapaneseStudyUnits = cachedByKey(async level => studyUnitsOf(level, await loadJapaneseLessons(level)));
