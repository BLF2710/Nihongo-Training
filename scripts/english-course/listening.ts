// Listening practice scripts (docs/curriculum/english/<level or track>/listening.ts): conversations, announcements,
// messages and talks written for the course, read aloud on the site in a browser voice per speaker. Pure: the importer
// reads the sources, and this checks them and turns them into shared/course/english/listening.json.
import { isEnglishTrack, LISTENING_KINDS, SPEAKER_VOICES } from "../../shared/course/english/schema.ts";
import type { EnglishStage, EnglishUnit, ListeningQuestion, PracticeListening } from "../../shared/course/english/schema.ts";
import { plainReadingText } from "../../shared/course/english/readingText.ts";
import { americanSpellingsIn } from "./britishSpelling.ts";
import { shuffledOptions } from "./optionOrder.ts";
import { MIN_QUESTION_TYPES, markErrors, outside, questionText, READING_QUESTION_RANGE, readingQuestionErrors, shownOrderOf, unitIdOf } from "./readings.ts";
import type { Range, ReadingQuestionSource } from "./readings.ts";
import { textErrors, wordCount } from "./validate.ts";

/** A question as it is written: an order question gives its steps in the script's order, and the build shuffles them. */
export type ListeningQuestionSource = Exclude<ReadingQuestionSource, { type: "evidence" }>;
/** A script as it is written: `unit` is its unit's number in the stage, `key` names it within the unit. */
export type ListeningSource = Omit<PracticeListening, "id" | "unitId" | "level" | "questions"> & { unit: number; key: string; questions: readonly ListeningQuestionSource[] };
export type StageListening = { level: EnglishStage; scripts: readonly ListeningSource[] };

/** How long a script is at each stage, in spoken words: about one to three minutes at a learner's pace. */
const WORDS_BY_LEVEL: Readonly<Record<string, Range>> = {
  A2: { min: 100, max: 260 }, B1: { min: 150, max: 350 }, B2: { min: 200, max: 450 }, C1: { min: 250, max: 550 },
};
const TRACK_WORDS: Range = { min: 250, max: 550 };
export const LISTENING_LINE_RANGE: Range = { min: 3, max: 40 };
export const SPEAKER_RANGE: Range = { min: 1, max: 4 };
const KEY = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export const listeningWordRangeOf = (level: EnglishStage): Range => (isEnglishTrack(level) ? TRACK_WORDS : WORDS_BY_LEVEL[level]) ?? TRACK_WORDS;
export const listeningIdOf = (unitId: string, key: string) => `${unitId}-listening-${key}`;
const lineTexts = (source: ListeningSource) => source.lines.map(line => line.text);

function speakerErrors(source: ListeningSource, path: string): string[] {
  const names = source.speakers.map(speaker => speaker.name);
  const speaking = new Set(source.lines.map(line => line.speaker));
  return [
    ...(outside(names.length, SPEAKER_RANGE) ? [`${path} has ${names.length} speakers (${SPEAKER_RANGE.min}–${SPEAKER_RANGE.max})`] : []),
    ...(new Set(names).size !== names.length ? [`${path}: two speakers share a name`] : []),
    ...source.speakers.filter(speaker => !SPEAKER_VOICES.includes(speaker.voice)).map(speaker => `${path}: ${speaker.name}'s voice "${String(speaker.voice)}" is not known`),
    ...[...speaking].filter(name => !names.includes(name)).map(name => `${path}: "${name}" speaks but is not one of the speakers`),
    ...names.filter(name => !speaking.has(name)).map(name => `${path}: ${name} never speaks`),
  ];
}

function questionErrors(source: ListeningSource, path: string): string[] {
  const types = new Set(source.questions.map(question => question.type));
  return [
    ...(outside(source.questions.length, READING_QUESTION_RANGE) ? [`${path} has ${source.questions.length} questions (${READING_QUESTION_RANGE.min}–${READING_QUESTION_RANGE.max})`] : []),
    ...(types.size < MIN_QUESTION_TYPES ? [`${path} uses one question type (mix at least ${MIN_QUESTION_TYPES})`] : []),
    ...source.questions.flatMap((question, index) => readingQuestionErrors(question, lineTexts(source), `${path}.questions[${index}]`)),
  ];
}

function shapeErrors(source: ListeningSource, level: EnglishStage, path: string): string[] {
  const words = wordCount(source.lines.map(line => plainReadingText(line.text)).join(" "));
  const range = listeningWordRangeOf(level);
  const english = [source.title, source.setting, ...source.lines.map(line => plainReadingText(line.text)), ...source.questions.flatMap(questionText)].join(" ");
  return [
    ...(!KEY.test(source.key) ? [`${path}.key "${source.key}" must be lower-case words joined by hyphens`] : []),
    ...(!LISTENING_KINDS.includes(source.kind) ? [`${path}.kind "${source.kind}" is not known`] : []),
    ...(outside(words, range) ? [`${path} has ${words} words (${range.min}–${range.max} at ${level})`] : []),
    ...(outside(source.lines.length, LISTENING_LINE_RANGE) ? [`${path} has ${source.lines.length} lines (${LISTENING_LINE_RANGE.min}–${LISTENING_LINE_RANGE.max})`] : []),
    ...americanSpellingsIn(english).map(spelling => `${path}: American spelling (${spelling})`),
  ];
}

/** Every problem in a stage's scripts: each must belong to one of the stage's live units, have a unique key there,
 *  speakers who all speak, a level-sized script whose marks name its glossary, and questions that can be answered by ear. */
export function listeningSourceErrors(stage: StageListening, units: readonly EnglishUnit[], path: string): string[] {
  const ids = stage.scripts.map(source => listeningIdOf(unitIdOf(stage.level, source.unit), source.key));
  return [
    ...(new Set(ids).size !== ids.length ? [`${path}: two scripts of one unit share a key`] : []),
    ...stage.scripts.flatMap((source, index) => {
      const at = `${path}.scripts[${index}]`;
      const unit = units.find(item => item.id === unitIdOf(stage.level, source.unit));
      return [
        ...(!unit?.published ? [`${at}: ${stage.level} Unit ${source.unit} is not a live unit`] : []),
        ...textErrors(source, at), ...shapeErrors(source, stage.level, at), ...speakerErrors(source, at),
        ...markErrors({ paragraphs: lineTexts(source), glossary: source.glossary }, at), ...questionErrors(source, at),
      ];
    }),
  ];
}

/** A question as the site reads it: choice options and order steps are shuffled, the same way every build. */
function builtQuestion(question: ListeningQuestionSource, place: string): ListeningQuestion {
  switch (question.type) {
    case "choice": return { ...question, options: shuffledOptions(question.options, place) };
    case "order": return { ...question, shownOrder: shownOrderOf(question.steps, place) };
    default: return question;
  }
}

/** A stage's scripts as the site reads them, in unit order. */
export function buildListening(stage: StageListening): PracticeListening[] {
  return [...stage.scripts].sort((a, b) => a.unit - b.unit).map(({ unit, key, questions, ...script }) => {
    const unitId = unitIdOf(stage.level, unit), id = listeningIdOf(unitId, key);
    return { ...script, id, unitId, level: stage.level, questions: questions.map((question, index) => builtQuestion(question, `${id}/${index}`)) };
  });
}
