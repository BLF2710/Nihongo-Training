import type { StudyUnit } from "./studyReference";
import { IMPORTED_LESSONS, IMPORTED_UNITS } from "./importedCourse";

// Vocabulary and grammar are projected from lesson content, not copied into a second catalog.
export const JAPANESE_STUDY_UNITS: StudyUnit[] = IMPORTED_UNITS.map(({ id, number, title }) => ({
  id, number, title,
  lessons: IMPORTED_LESSONS.filter(lesson => lesson.unitId === id).map((lesson, index) => ({
    id: lesson.id, number: lesson.lessonNumber ?? index + 1, title: lesson.title,
    href: `/lessons/japanese/${lesson.slug}`,
    vocabulary: lesson.vocabulary.map(([japanese, romaji, meaning]) => ({
      id: `${lesson.id}:${japanese}`, unitId: id, lessonId: lesson.id, japanese, romaji, meaning,
    })),
    grammar: (lesson.grammar ?? []).map((point, pointIndex) => ({
      ...point, id: `${lesson.id}:grammar-${pointIndex + 1}`, unitId: id, lessonId: lesson.id,
    })),
  })),
}));
