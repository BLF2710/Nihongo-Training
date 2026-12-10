import { readFileSync } from "node:fs";
import type { Plugin } from "vite";

// The Japanese course (shared/course/lessons.json) is split three ways for the web build, so a page downloads only
// what it shows. The file itself stays whole: the API, the importer and the scripts read all of it.
// - the outline: every lesson's id, slug, unit, number, title and words, for code that works across the whole course
//   (the review deck, the kanji pages, Kana Wilds);
// - the summaries, one chunk per level: everything but the lesson-page fields, for the pages of one level;
// - the lesson-page fields (practice, challenge, concept, objectives), one chunk per unit, for the lesson page.
export const LESSON_BODY_FIELDS = ["objectives", "concept", "practice", "challenge"] as const;

export const LESSON_OUTLINE_MODULE = "virtual:course-outline";
export const LESSON_SUMMARIES_MODULE = "virtual:course-lesson-summaries";
export const LESSON_BODIES_MODULE = "virtual:course-lesson-bodies";
const LEVEL_SUMMARY_PREFIX = "virtual:course-lesson-summary/";
const UNIT_BODY_PREFIX = "virtual:course-lesson-body/";
const RESOLVED_PREFIX = "\0";

type StoredLesson = { id: string; unitId: string; level: string } & Record<string, unknown>;
export type LessonBodies = Record<string, Record<string, unknown>>;
export type VocabularyEntry = [japanese: string, romaji: string, meaning: string];
export type OutlineLesson = { id: string; slug: string; unitId: string; lessonNumber: number; title: string; vocabulary: VocabularyEntry[] };
export type SplitLessons = { summariesByLevel: Map<string, Record<string, unknown>[]>; bodiesByUnit: Map<string, LessonBodies> };

export class CourseLessonFormatError extends Error {}

function toStoredLesson(value: unknown, index: number): StoredLesson {
  if (typeof value !== "object" || value === null) throw new CourseLessonFormatError(`lessons.json item ${index} is not an object`);
  const { id, unitId, level } = value as Record<string, unknown>;
  if (typeof id !== "string" || typeof unitId !== "string") throw new CourseLessonFormatError(`lessons.json item ${index} has no id or unitId`);
  if (typeof level !== "string") throw new CourseLessonFormatError(`lesson ${id} has no level`);
  return { ...value, id, unitId, level };
}

function storedLessons(lessons: unknown): StoredLesson[] {
  if (!Array.isArray(lessons)) throw new CourseLessonFormatError("lessons.json is not a list");
  return lessons.map(toStoredLesson);
}

/** The summaries grouped by level and the lesson-page fields grouped by unit, both in file order. */
export function splitLessons(lessons: unknown): SplitLessons {
  const summariesByLevel = new Map<string, Record<string, unknown>[]>();
  const bodiesByUnit = new Map<string, LessonBodies>();
  for (const lesson of storedLessons(lessons)) {
    const summary: Record<string, unknown> = { ...lesson };
    const body: Record<string, unknown> = {};
    for (const field of LESSON_BODY_FIELDS) { body[field] = lesson[field]; delete summary[field]; }
    summariesByLevel.set(lesson.level, [...(summariesByLevel.get(lesson.level) ?? []), summary]);
    bodiesByUnit.set(lesson.unitId, { ...bodiesByUnit.get(lesson.unitId), [lesson.id]: body });
  }
  return { summariesByLevel, bodiesByUnit };
}

const isVocabularyEntry = (value: unknown): value is VocabularyEntry =>
  Array.isArray(value) && value.length === 3 && value.every(part => typeof part === "string");

function toOutlineLesson(lesson: StoredLesson): OutlineLesson {
  const { id, slug, unitId, lessonNumber, title, vocabulary = [] } = lesson;
  if (typeof slug !== "string" || typeof title !== "string" || typeof lessonNumber !== "number") throw new CourseLessonFormatError(`lesson ${id} has no slug, title or lesson number`);
  if (!Array.isArray(vocabulary) || !vocabulary.every(isVocabularyEntry)) throw new CourseLessonFormatError(`lesson ${id} has a malformed vocabulary list`);
  return { id, slug, unitId, lessonNumber, title, vocabulary };
}

/** Every lesson's outline in file order, checked so the web code can rely on its shape. */
export const lessonOutline = (lessons: unknown): OutlineLesson[] => storedLessons(lessons).map(toOutlineLesson);

function loadersModule(name: string, prefix: string, keys: string[]): string {
  const entries = keys.map(key => `  ${JSON.stringify(key)}: () => import(${JSON.stringify(prefix + key)}),`);
  return `export const ${name} = {\n${entries.join("\n")}\n};\n`;
}

const isVirtual = (source: string) => [LESSON_OUTLINE_MODULE, LESSON_SUMMARIES_MODULE, LESSON_BODIES_MODULE].includes(source)
  || source.startsWith(LEVEL_SUMMARY_PREFIX) || source.startsWith(UNIT_BODY_PREFIX);

export function courseLessonSplit(lessonsFile: string): Plugin {
  const readJson = (): unknown => JSON.parse(readFileSync(lessonsFile, "utf8"));
  const read = () => splitLessons(readJson());
  const moduleOf = (source: string): string => {
    if (source === LESSON_OUTLINE_MODULE) return `export const LESSON_OUTLINE = ${JSON.stringify(lessonOutline(readJson()))};\n`;
    if (source === LESSON_SUMMARIES_MODULE) return loadersModule("LESSON_SUMMARY_LOADERS", LEVEL_SUMMARY_PREFIX, [...read().summariesByLevel.keys()]);
    if (source === LESSON_BODIES_MODULE) return loadersModule("LESSON_BODY_LOADERS", UNIT_BODY_PREFIX, [...read().bodiesByUnit.keys()]);
    if (source.startsWith(LEVEL_SUMMARY_PREFIX)) return `export default ${JSON.stringify(read().summariesByLevel.get(source.slice(LEVEL_SUMMARY_PREFIX.length)) ?? [])};\n`;
    return `export default ${JSON.stringify(read().bodiesByUnit.get(source.slice(UNIT_BODY_PREFIX.length)) ?? {})};\n`;
  };
  return {
    name: "course-lesson-split",
    enforce: "pre",
    resolveId: source => isVirtual(source) ? RESOLVED_PREFIX + source : null,
    load(id) {
      if (!id.startsWith(RESOLVED_PREFIX) || !isVirtual(id.slice(RESOLVED_PREFIX.length))) return null;
      this.addWatchFile(lessonsFile);
      return moduleOf(id.slice(RESOLVED_PREFIX.length));
    },
  };
}
