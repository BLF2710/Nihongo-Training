// Reading practice passages (docs/curriculum/english/<level or track>/readings.ts): real texts, adapted to the level
// with a credit, and texts written for the course, a few per unit. Pure: the importer reads the sources, and this
// checks them and turns them into shared/course/english/readings.json.
import { isEnglishTrack, READING_KINDS, READING_LICENCES, READING_QUESTION_TYPES, TRUE_FALSE_ANSWERS } from "../../shared/course/english/schema.ts";
import type { EnglishStage, EnglishUnit, PracticeReading, ReadingQuestion } from "../../shared/course/english/schema.ts";
import { hasBrokenMark, normalizeTypedAnswer, passageSentences, plainReadingText, readingSegments } from "../../shared/course/english/readingText.ts";
import { americanSpellingsIn } from "./britishSpelling.ts";
import { shuffledOptions } from "./optionOrder.ts";
import { questionErrors, textErrors, wordCount } from "./validate.ts";

type OrderQuestion = Extract<ReadingQuestion, { type: "order" }>;
/** A question as it is written: an order question gives its steps in the text's order, and the build shuffles them. */
export type ReadingQuestionSource = Exclude<ReadingQuestion, OrderQuestion> | Omit<OrderQuestion, "shownOrder">;
/** A passage as it is written: `unit` is its unit's number in the stage, `key` names it within the unit. */
export type ReadingSource = Omit<PracticeReading, "id" | "unitId" | "level" | "questions"> & { unit: number; key: string; questions: readonly ReadingQuestionSource[] };
export type StageReadings = { level: EnglishStage; readings: readonly ReadingSource[] };

export type Range = { readonly min: number; readonly max: number };
/** How long a passage is at each stage: short notices and messages at A2, full articles from C1 and in the tracks. */
const WORDS_BY_LEVEL: Readonly<Record<string, Range>> = {
  A2: { min: 100, max: 280 }, B1: { min: 160, max: 360 }, B2: { min: 220, max: 460 }, C1: { min: 280, max: 560 },
};
const TRACK_WORDS: Range = { min: 280, max: 560 };
export const READING_PARAGRAPH_RANGE: Range = { min: 2, max: 8 };
/** A text quoted exactly keeps its author's paragraphs, which in a novel are often single lines of dialogue. */
export const QUOTED_PARAGRAPH_RANGE: Range = { min: 2, max: 40 };
export const READING_QUESTION_RANGE: Range = { min: 3, max: 6 };
/** Different question types a passage must mix, so reading is practised in more than one way. */
export const MIN_QUESTION_TYPES = 2;
export const ORDER_STEP_RANGE: Range = { min: 3, max: 5 };
const GAP = "___";
/** Glossary words a passage must mark, so the learner has words to look up. */
export const MIN_GLOSSARY_WORDS = 3;
const KEY = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const HTTPS = /^https:\/\/\S+$/;

export const wordRangeOf = (level: EnglishStage): Range => (isEnglishTrack(level) ? TRACK_WORDS : WORDS_BY_LEVEL[level]) ?? TRACK_WORDS;
export const readingIdOf = (unitId: string, key: string) => `${unitId}-reading-${key}`;
export const unitIdOf = (level: EnglishStage, number: number) => `english-${level.toLowerCase()}-unit-${number}`;
export const outside = (value: number, range: Range) => value < range.min || value > range.max;

function creditErrors(source: ReadingSource, path: string): string[] {
  const { credit } = source;
  if (!credit) return [];
  return [
    ...(!(credit.licence in READING_LICENCES) ? [`${path}.credit.licence "${credit.licence}" is not one the course may reuse`] : []),
    ...(!HTTPS.test(credit.url) ? [`${path}.credit.url must be an https address`] : []),
  ];
}

/** Marks name glossary words, and every glossary word is marked; used for listening scripts' lines too. */
export function markErrors(source: Pick<ReadingSource, "paragraphs" | "glossary">, path: string): string[] {
  const glossaryWords = source.glossary.map(entry => entry.word.toLowerCase());
  const marked = new Set(source.paragraphs.flatMap(paragraph => readingSegments(paragraph).flatMap(segment => segment.term ? [segment.term.toLowerCase()] : [])));
  return [
    ...source.paragraphs.flatMap((paragraph, index) => hasBrokenMark(paragraph) ? [`${path}.paragraphs[${index}] has a broken [[mark]]`] : []),
    ...[...marked].filter(term => !glossaryWords.includes(term)).map(term => `${path}: "${term}" is marked but not in the glossary`),
    ...glossaryWords.filter(word => !marked.has(word)).map(word => `${path}.glossary: "${word}" is never marked in the text`),
    ...(new Set(glossaryWords).size !== glossaryWords.length ? [`${path}.glossary repeats a word`] : []),
    ...(glossaryWords.length < MIN_GLOSSARY_WORDS ? [`${path}.glossary has ${glossaryWords.length} words (at least ${MIN_GLOSSARY_WORDS})`] : []),
  ];
}

function shapeErrors(source: ReadingSource, level: EnglishStage, path: string): string[] {
  const words = wordCount(source.paragraphs.map(plainReadingText).join(" "));
  const range = wordRangeOf(level);
  const paragraphs = source.credit && !source.credit.isAdapted ? QUOTED_PARAGRAPH_RANGE : READING_PARAGRAPH_RANGE;
  const english = [source.title, ...source.paragraphs.map(plainReadingText), ...source.questions.flatMap(questionText)].join(" ");
  return [
    ...(!KEY.test(source.key) ? [`${path}.key "${source.key}" must be lower-case words joined by hyphens`] : []),
    ...(!READING_KINDS.includes(source.kind) ? [`${path}.kind "${source.kind}" is not known`] : []),
    ...(outside(words, range) ? [`${path} has ${words} words (${range.min}–${range.max} at ${level})`] : []),
    ...(outside(source.paragraphs.length, paragraphs) ? [`${path} has ${source.paragraphs.length} paragraphs (${paragraphs.min}–${paragraphs.max})`] : []),
    ...(outside(source.questions.length, READING_QUESTION_RANGE) ? [`${path} has ${source.questions.length} questions (${READING_QUESTION_RANGE.min}–${READING_QUESTION_RANGE.max})`] : []),
    ...(new Set(source.questions.map(question => question.type)).size < MIN_QUESTION_TYPES ? [`${path} uses one question type (mix at least ${MIN_QUESTION_TYPES})`] : []),
    ...source.questions.flatMap((question, index) => readingQuestionErrors(question, source.paragraphs, `${path}.questions[${index}]`)),
    ...americanSpellingsIn(english).map(spelling => `${path}: American spelling (${spelling})`),
  ];
}

/** The English a learner reads in a question, for the spelling check. */
export function questionText(question: ReadingQuestionSource): string[] {
  switch (question.type) {
    case "choice": return [question.prompt, ...question.options];
    case "true-false": return [question.statement];
    case "gap": return [question.sentence, ...question.answers];
    case "order": return [question.prompt, ...question.steps];
    case "evidence": return [question.prompt];
  }
}

/** A question's own rules: a gap once in its sentence and filled from the text, steps to order, a sentence that exists. */
export function readingQuestionErrors(question: ReadingQuestionSource, paragraphs: readonly string[], path: string): string[] {
  if (!READING_QUESTION_TYPES.includes(question.type)) return [`${path}.type "${String(question.type)}" is not known`];
  const text = normalizeTypedAnswer(paragraphs.map(plainReadingText).join(" "));
  switch (question.type) {
    case "choice": return questionErrors(question, path);
    case "true-false": return TRUE_FALSE_ANSWERS.includes(question.answer) ? [] : [`${path}.answer must be true, false or not given`];
    case "gap": return [
      ...(question.sentence.split(GAP).length !== 2 ? [`${path}.sentence must have one gap (${GAP})`] : []),
      ...(!question.answers.length ? [`${path} has no answer`] : []),
      ...question.answers.filter(answer => !text.includes(normalizeTypedAnswer(answer))).map(answer => `${path}: the answer "${answer}" is not in the text`),
    ];
    case "order": return [
      ...(outside(question.steps.length, ORDER_STEP_RANGE) ? [`${path} has ${question.steps.length} steps (${ORDER_STEP_RANGE.min}–${ORDER_STEP_RANGE.max})`] : []),
      ...(new Set(question.steps).size !== question.steps.length ? [`${path} repeats a step`] : []),
    ];
    case "evidence": return passageSentences(paragraphs).some(at => at.paragraph === question.paragraph && at.sentence === question.sentence)
      ? [] : [`${path}: paragraph ${question.paragraph} has no sentence ${question.sentence}`];
  }
}

/** Every problem in a stage's passages: each must belong to one of the stage's live units, have a unique key there,
 *  a level-sized text whose marks name its glossary, questions that can be answered, and a credit if it is real. */
export function readingSourceErrors(stage: StageReadings, units: readonly EnglishUnit[], path: string): string[] {
  const ids = stage.readings.map(source => readingIdOf(unitIdOf(stage.level, source.unit), source.key));
  return [
    ...(new Set(ids).size !== ids.length ? [`${path}: two passages of one unit share a key`] : []),
    ...stage.readings.flatMap((source, index) => {
      const at = `${path}.readings[${index}]`;
      const unit = units.find(item => item.id === unitIdOf(stage.level, source.unit));
      return [
        ...(!unit?.published ? [`${at}: ${stage.level} Unit ${source.unit} is not a live unit`] : []),
        ...textErrors(source, at), ...shapeErrors(source, stage.level, at), ...markErrors(source, at), ...creditErrors(source, at),
      ];
    }),
  ];
}

/** Steps offered in a shuffled order that is never already the right one. */
export function shownOrderOf(steps: readonly string[], place: string): string[] {
  const shuffled = shuffledOptions(steps, place);
  return shuffled.every((step, index) => step === steps[index]) ? [...shuffled.slice(1), shuffled[0]] : shuffled;
}

/** A question as the site reads it: choice options and order steps are shuffled, the same way every build. */
function builtQuestion(question: ReadingQuestionSource, place: string): ReadingQuestion {
  switch (question.type) {
    case "choice": return { ...question, options: shuffledOptions(question.options, place) };
    case "order": return { ...question, shownOrder: shownOrderOf(question.steps, place) };
    default: return question;
  }
}

/** A stage's passages as the site reads them, in unit order. */
export function buildReadings(stage: StageReadings): PracticeReading[] {
  return [...stage.readings].sort((a, b) => a.unit - b.unit).map(({ unit, key, questions, ...passage }) => {
    const unitId = unitIdOf(stage.level, unit), id = readingIdOf(unitId, key);
    return { ...passage, id, unitId, level: stage.level, questions: questions.map((question, index) => builtQuestion(question, `${id}/${index}`)) };
  });
}
