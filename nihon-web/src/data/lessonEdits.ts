import type { PublishedLessonEdits } from "../api/lessonEdits";
import type { LessonBody, LessonSummary } from "./japaneseN5Lessons";
import { receivePublishedEnglishEdits } from "./englishLessonEdits.ts";

// Lesson content published from the admin area replaces the built-in content. The site receives it at start-up
// (lib/startupLessonEdits.ts) without loading the course, so the course data stays out of the start-up code; the
// course applies it as it loads (data/importedCourse.ts) by changing the shared lesson objects in place, so every
// page derived from them shows the edit.
const SUMMARY_FIELDS = ["title", "titleJp", "vocabulary", "examples", "dialogue", "grammar", "reading"] as const;
const BODY_FIELDS = ["objectives", "concept", "practice", "challenge"] as const;

type PublishedLessonContent = PublishedLessonEdits["lessons"][string];

const received = new Map<string, PublishedLessonContent>();
const bodyOverrides = new Map<string, LessonBody>();
const originals = new Map<string, Partial<LessonSummary>>();

// Object.fromEntries loses the key types; the entries are exactly the picked fields.
function pick<T extends object, K extends keyof T>(source: T, fields: readonly K[]): Pick<T, K> {
  return Object.fromEntries(fields.filter(field => source[field] !== undefined).map(field => [field, source[field]])) as Pick<T, K>;
}

/** Keeps the published edits for the courses to apply as they load. Call once, before the app's pages are imported. */
export function receivePublishedLessonEdits(edits: PublishedLessonEdits) {
  for (const [lessonId, content] of Object.entries(edits.lessons)) received.set(lessonId, content);
  receivePublishedEnglishEdits(edits.englishLessons ?? {});
}

/** Applies the received edits to the course's lessons, in place. Called once by the course data as it loads. */
export function applyPublishedLessonEdits(lessons: readonly LessonSummary[]) {
  for (const lesson of lessons) {
    const content = received.get(lesson.id);
    if (!content) continue;
    originals.set(lesson.id, structuredClone(pick(lesson, SUMMARY_FIELDS)));
    Object.assign(lesson, pick(content, SUMMARY_FIELDS));
    bodyOverrides.set(lesson.id, pick(content, BODY_FIELDS));
  }
}

/** The published lesson-page content of an edited lesson, if it has been edited. */
export const publishedLessonBody = (lessonId: string): LessonBody | undefined => bodyOverrides.get(lessonId);

/** The title and words of a lesson's published edit, if it has one. Readable before the course loads (data/courseOutline.ts). */
export function publishedOutlineEdit(lessonId: string): Partial<Pick<LessonSummary, "title" | "vocabulary">> {
  const content = received.get(lessonId);
  return content ? pick(content, ["title", "vocabulary"]) : {};
}

/** A lesson's summary fields as they are in the course files, before any published edit. */
export function originalLessonSummary(lesson: LessonSummary): Partial<LessonSummary> {
  return originals.get(lesson.id) ?? pick(lesson, SUMMARY_FIELDS);
}
