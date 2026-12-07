import { READING_LICENCES } from "../../../shared/course/english/schema.ts";
import type { EnglishLesson, GlossaryWord, PracticeReading, Reading, ReadingCredit, ReadingQuestion } from "../../../shared/course/english/schema.ts";
import { plainReadingText } from "../../../shared/course/english/readingText.ts";

// The Reading page's passages: the practice readings (real texts adapted to the level, and texts written for the
// course) and the articles of topic-track lessons, read again with their questions. Pure.

export type ReadingPassage = Reading & {
  id: string; unitId: string; glossary: readonly GlossaryWord[]; questions: readonly ReadingQuestion[]; credit?: ReadingCredit;
  /** The track lesson the article comes from, for a link back to it. */
  lesson?: { title: string; slug: string };
};

/** Where a passage comes from, for its label in the list. */
export type PassageOrigin = "real" | "written" | "lesson";
export const originOf = (passage: ReadingPassage): PassageOrigin => passage.credit ? "real" : passage.lesson ? "lesson" : "written";
const ORIGIN_ORDER: Readonly<Record<PassageOrigin, number>> = { real: 0, written: 1, lesson: 2 };

/** A track lesson's article as a passage, with the lesson's words as its glossary and its practice (multiple choice) as
 *  its questions. */
export function passageOfLesson(lesson: EnglishLesson): ReadingPassage | null {
  if (!lesson.reading) return null;
  return { ...lesson.reading, id: `${lesson.id}:reading`, unitId: lesson.unitId, glossary: lesson.vocabulary, questions: lesson.practice.map(question => ({ type: "choice", ...question })), lesson: { title: lesson.title, slug: lesson.slug } };
}

type ReadingPassagesInput = { practiceReadings: readonly PracticeReading[]; lessons: readonly EnglishLesson[] };

/** Every passage of the given units, open from the start (reading is practice, not a step of the course): the practice
 *  readings and the articles of track lessons. Real texts come first in each unit, then written ones, then lesson
 *  articles; `lessons` and `practiceReadings` are in course order. */
export function readingPassagesOf({ practiceReadings, lessons }: ReadingPassagesInput): ReadingPassage[] {
  const unitOrder = [...new Set([...practiceReadings.map(reading => reading.unitId), ...lessons.map(lesson => lesson.unitId)])];
  const passages: ReadingPassage[] = [...practiceReadings, ...lessons.flatMap(lesson => passageOfLesson(lesson) ?? [])];
  const rank = (passage: ReadingPassage) => unitOrder.indexOf(passage.unitId) * 10 + ORIGIN_ORDER[originOf(passage)];
  return passages.map((passage, index) => ({ passage, index })).sort((a, b) => rank(a.passage) - rank(b.passage) || a.index - b.index).map(({ passage }) => passage);
}

export const passageWordCount = (passage: Reading) => passage.paragraphs.map(plainReadingText).join(" ").split(/\s+/).filter(Boolean).length;

/** How a real text is credited: whether it was adapted, the licence (linked where it has a page) and the notice the
 *  licence asks for. The licence's name and notice stay in English, as the licence words them. */
export function creditLineOf(credit: ReadingCredit) {
  const licence = READING_LICENCES[credit.licence];
  return { isAdapted: credit.isAdapted, licenceName: licence.name, licenceUrl: licence.url, notice: licence.notice };
}

/** The glossary entry of a marked term, matched without regard to case. */
export const glossaryWordOf = (glossary: readonly GlossaryWord[], term: string | null) =>
  term ? glossary.find(word => word.word.toLowerCase() === term.toLowerCase()) : undefined;
