// Checks that the lesson-page fields (practice, challenge, concept, objectives) are split out of the main bundle
// and still reach the lesson page, one chunk per unit. Run with --experimental-strip-types (see package.json).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { build } from "vite";
import { CourseLessonFormatError, LESSON_BODY_FIELDS, lessonVocabulary, splitLessons } from "../build-tools/courseLessonSplit.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const courseLessons = JSON.parse(readFileSync(resolve(root, "../shared/course/lessons.json"), "utf8"));
const body = name => ({ objectives: [`${name} goal`], concept: { title: name, text: "", examples: [] }, practice: [], challenge: [] });

test("keeps everything but the lesson-page fields in the summaries", () => {
  const { summaries } = splitLessons([{ id: "a-1", unitId: "a", title: "First", vocabulary: [], ...body("a-1") }]);
  assert.deepEqual(summaries, [{ id: "a-1", unitId: "a", title: "First", vocabulary: [] }]);
});

test("groups the lesson-page fields by unit and lesson id", () => {
  const { bodiesByUnit } = splitLessons([{ id: "a-1", unitId: "a", ...body("a-1") }, { id: "a-2", unitId: "a", ...body("a-2") }, { id: "b-1", unitId: "b", ...body("b-1") }]);
  assert.deepEqual(Object.fromEntries(bodiesByUnit), { a: { "a-1": body("a-1"), "a-2": body("a-2") }, b: { "b-1": body("b-1") } });
});

test("rejects a lesson without a unit", () => {
  assert.throws(() => splitLessons([{ id: "a-1" }]), CourseLessonFormatError);
});

test("leaves no lesson-page field in the real course summaries", () => {
  const { summaries } = splitLessons(courseLessons);
  assert.equal(summaries.filter(summary => LESSON_BODY_FIELDS.some(field => field in summary)).length, 0);
});

test("keeps each lesson's vocabulary by lesson id", () => {
  const vocabulary = [["ほん", "hon", "book"]];
  assert.deepEqual(lessonVocabulary([{ id: "a-1", unitId: "a", vocabulary }, { id: "a-2", unitId: "a" }]), { "a-1": vocabulary, "a-2": [] });
});

test("rejects a malformed vocabulary entry", () => {
  assert.throws(() => lessonVocabulary([{ id: "a-1", unitId: "a", vocabulary: [["ほん", "hon"]] }]), CourseLessonFormatError);
});

test("the real course vocabulary passes the check", () => {
  assert.equal(Object.keys(lessonVocabulary(courseLessons)).length, courseLessons.length);
});

// One production build, shared by the bundle checks below.
let built;
const buildChunks = () => built ??= build({ root, logLevel: "silent", build: { write: false } })
  .then(output => (Array.isArray(output) ? output : [output]).flatMap(result => result.output).filter(file => file.type === "chunk"));
// A chunk and everything it imports statically: what is downloaded before that code runs.
function staticallyLoaded(chunks, start) {
  const loaded = new Map();
  const collect = chunk => { if (!chunk || loaded.has(chunk.fileName)) return; loaded.set(chunk.fileName, chunk); chunk.imports.forEach(name => collect(chunks.find(item => item.fileName === name))); };
  collect(start);
  return loaded;
}

test("the code loaded at startup has no course content; titles load with the course and explanations in unit chunks", async () => {
  const lesson = courseLessons.find(item => item.challenge.length > 0);
  const explanation = JSON.stringify(lesson.challenge[0].explanation).slice(1, -1);
  const chunks = await buildChunks();
  const startup = staticallyLoaded(chunks, chunks.find(chunk => chunk.isEntry));
  const startupCode = [...startup.values()].map(chunk => chunk.code).join(" ");
  const title = JSON.stringify(lesson.title).slice(1, -1);
  assert.ok(!startupCode.includes(title), "the lesson title is not loaded at startup");
  assert.ok(chunks.some(chunk => !startup.has(chunk.fileName) && chunk.code.includes(title)), "a lazily loaded chunk has the title");
  assert.ok(!startupCode.includes(explanation), "the challenge explanation is not loaded at startup");
  assert.ok(chunks.some(chunk => chunk.name === lesson.unitId && chunk.code.includes(explanation)), "the unit chunk has it");
});

test("the dashboard, the village and the Kana Wilds pages don't download the course summaries", async () => {
  const chunks = await buildChunks();
  const course = chunks.find(chunk => chunk.name === "importedCourse");
  assert.ok(course, "the course data has its own chunk");
  for (const page of ["DashboardPage", "VillagePage", "IslandScenePage", "KanaWildsPage", "WildRoutePage"]) {
    const loaded = staticallyLoaded(chunks, chunks.find(chunk => chunk.name === page));
    assert.ok(loaded.size > 0, `${page} is in the build`);
    assert.ok(!loaded.has(course.fileName), `${page} does not load the course data`);
  }
});

test("an English study page downloads its own level's lessons, not the whole English course", async () => {
  const chunks = await buildChunks();
  const englishLessons = JSON.parse(readFileSync(resolve(root, "../shared/course/english/lessons.json"), "utf8"));
  const titleOf = level => JSON.stringify(englishLessons.find(lesson => lesson.level === level).title).slice(1, -1);
  for (const page of ["EnglishReadingPage", "EnglishLessonPage", "EnglishFlashcardsPage"]) {
    const code = [...staticallyLoaded(chunks, chunks.find(chunk => chunk.name === page)).values()].map(chunk => chunk.code).join(" ");
    assert.ok(!code.includes(titleOf("A2")) && !code.includes(titleOf("C1")), `${page} does not load English lessons up front`);
  }
  assert.ok(chunks.some(chunk => chunk.code.includes(titleOf("C1")) && !chunk.code.includes(titleOf("A2"))), "each level has a chunk of its own");
});

test("the dashboard loads the kanji list only with the kanji progress, and the kanji page loads stroke data apart", async () => {
  const chunks = await buildChunks();
  const loadedBy = page => [...staticallyLoaded(chunks, chunks.find(chunk => chunk.name === page)).values()];
  const hasModule = (chunk, path) => Object.keys(chunk.modules).some(id => id.replaceAll("\\", "/").endsWith(path));
  assert.ok(!loadedBy("DashboardPage").some(chunk => hasModule(chunk, "shared/kanji.json")), "the dashboard does not load the kanji list up front");
  assert.ok(!loadedBy("KanjiPage").some(chunk => hasModule(chunk, "src/data/kanjiStrokes.json")), "the kanji page does not load stroke data up front");
  assert.ok(chunks.some(chunk => hasModule(chunk, "src/data/kanjiStrokes.json")), "the stroke data is still in the build");
  assert.ok(chunks.some(chunk => hasModule(chunk, "shared/kanji.json")), "the kanji list is still in the build");
});
