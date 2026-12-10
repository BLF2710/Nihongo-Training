import { ENGLISH_LEVEL_LOADERS } from "virtual:english-course-levels";
import units from "../../../shared/course/english/units.json";
import type { EnglishLesson, EnglishUnit } from "../../../shared/course/english/schema.ts";
import { withPublishedEnglishEdit } from "./englishLessonEdits";

// The English course's lessons and units, written by scripts/import-english-course.ts, which validates every lesson
// against shared/course/english/schema.ts before writing them (hence the casts below). The units are small and always
// here; the lessons are loaded one level or topic track at a time (build-tools/englishCourseSplit.ts). Each loader
// returns the same promise every time, so pages can wait for it with React's `use`.
export const ENGLISH_UNITS = units as unknown as readonly EnglishUnit[];

const LEVEL_OF_LESSON = new Map(ENGLISH_UNITS.flatMap(unit => unit.lessonIds.map(lessonId => [lessonId, unit.level] as const)));

/** The level or topic track a lesson belongs to, if the course has the lesson. */
export const englishLevelOfLesson = (lessonId: string): string | undefined => LEVEL_OF_LESSON.get(lessonId);

const NO_LESSONS: Promise<readonly EnglishLesson[]> = Promise.resolve([]);
const fileLessonsByLevel = new Map<string, Promise<readonly EnglishLesson[]>>();
const lessonsByLevel = new Map<string, Promise<readonly EnglishLesson[]>>();

// A failed load is forgotten, so the next attempt (a retry, another visit) tries again.
function cached(cache: Map<string, Promise<readonly EnglishLesson[]>>, key: string, load: () => Promise<readonly EnglishLesson[]>) {
  const known = cache.get(key);
  if (known) return known;
  const loading = load();
  cache.set(key, loading);
  loading.catch(() => cache.delete(key));
  return loading;
}

/** A level's lessons as they are in the course files, before any edit published from the admin area. */
export function loadEnglishFileLessons(level: string): Promise<readonly EnglishLesson[]> {
  const loader = ENGLISH_LEVEL_LOADERS[level];
  if (!loader) return NO_LESSONS;
  return cached(fileLessonsByLevel, level, () => loader().then(module => module.default as EnglishLesson[]));
}

/** A level's lessons as learners see them, with published edits. */
export function loadEnglishLessons(level: string): Promise<readonly EnglishLesson[]> {
  return cached(lessonsByLevel, level, () => loadEnglishFileLessons(level).then(lessons => lessons.map(withPublishedEnglishEdit)));
}

/** Every lesson of the levels the given lessons belong to, as learners see them. */
export async function loadEnglishLessonsOf(lessonIds: Iterable<string>): Promise<EnglishLesson[]> {
  const levels = new Set([...lessonIds].flatMap(lessonId => englishLevelOfLesson(lessonId) ?? []));
  return (await Promise.all([...levels].map(loadEnglishLessons))).flat();
}

let allFileLessons: Promise<readonly EnglishLesson[]> | undefined;

/** The whole course as it is in the course files, in file order (the lesson editor). */
export function loadAllEnglishFileLessons(): Promise<readonly EnglishLesson[]> {
  if (allFileLessons) return allFileLessons;
  const loading = Promise.all(Object.keys(ENGLISH_LEVEL_LOADERS).map(loadEnglishFileLessons)).then(levels => levels.flat());
  allFileLessons = loading;
  loading.catch(() => { if (allFileLessons === loading) allFileLessons = undefined; });
  return loading;
}
