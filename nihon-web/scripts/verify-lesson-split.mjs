// Checks that the lesson-page fields (practice, challenge, concept, objectives) are split out of the main bundle
// and still reach the lesson page, one chunk per unit. Run with --experimental-strip-types (see package.json).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { build } from "vite";
import { CourseLessonFormatError, LESSON_BODY_FIELDS, lessonOutline, splitLessons } from "../build-tools/courseLessonSplit.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const courseLessons = JSON.parse(readFileSync(resolve(root, "../shared/course/lessons.json"), "utf8"));
const body = name => ({ objectives: [`${name} goal`], concept: { title: name, text: "", examples: [] }, practice: [], challenge: [] });

const stored = (id, level, extra = {}) => ({ id, unitId: id.split("-")[0], level, slug: id, lessonNumber: 1, title: id, vocabulary: [], ...extra });

test("keeps everything but the lesson-page fields in the summaries, grouped by level", () => {
  const { summariesByLevel } = splitLessons([stored("a-1", "N5", body("a-1")), stored("b-1", "N4", body("b-1")), stored("a-2", "N5", body("a-2"))]);
  assert.deepEqual([...summariesByLevel.keys()], ["N5", "N4"]);
  assert.deepEqual(summariesByLevel.get("N5"), [stored("a-1", "N5"), stored("a-2", "N5")]);
});

test("groups the lesson-page fields by unit and lesson id", () => {
  const { bodiesByUnit } = splitLessons([stored("a-1", "N5", body("a-1")), stored("a-2", "N5", body("a-2")), stored("b-1", "N4", body("b-1"))]);
  assert.deepEqual(Object.fromEntries(bodiesByUnit), { a: { "a-1": body("a-1"), "a-2": body("a-2") }, b: { "b-1": body("b-1") } });
});

test("rejects a lesson without a unit or a level", () => {
  assert.throws(() => splitLessons([{ id: "a-1", level: "N5" }]), CourseLessonFormatError);
  assert.throws(() => splitLessons([{ id: "a-1", unitId: "a" }]), CourseLessonFormatError);
});

test("leaves no lesson-page field in the real course summaries", () => {
  const summaries = [...splitLessons(courseLessons).summariesByLevel.values()].flat();
  assert.equal(summaries.length, courseLessons.length);
  assert.equal(summaries.filter(summary => LESSON_BODY_FIELDS.some(field => field in summary)).length, 0);
});

test("the outline keeps each lesson's place, title and words, and nothing else", () => {
  const vocabulary = [["ほん", "hon", "book"]];
  assert.deepEqual(lessonOutline([stored("a-1", "N5", { vocabulary, grammar: [], ...body("a-1") })]),
    [{ id: "a-1", slug: "a-1", unitId: "a", lessonNumber: 1, title: "a-1", vocabulary }]);
});

test("the outline rejects a malformed vocabulary entry or a lesson without a title", () => {
  assert.throws(() => lessonOutline([stored("a-1", "N5", { vocabulary: [["ほん", "hon"]] })]), CourseLessonFormatError);
  assert.throws(() => lessonOutline([stored("a-1", "N5", { title: undefined })]), CourseLessonFormatError);
});

test("the real course passes the outline check", () => {
  assert.equal(lessonOutline(courseLessons).length, courseLessons.length);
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

test("no page downloads Japanese lesson summaries up front; each level has a chunk of its own", async () => {
  const chunks = await buildChunks();
  // A grammar explanation is only in the summaries (not in the outline).
  const explanationOf = level => JSON.stringify(courseLessons.find(lesson => lesson.level === level && lesson.grammar?.length).grammar[0].explanation).slice(1, -1);
  const [n5, n1] = [explanationOf("N5"), explanationOf("N1")];
  const pages = ["DashboardPage", "VillagePage", "IslandScenePage", "KanaWildsPage", "KanjiPage", "KanjiFlashcardsPage", "SrsReviewPage",
    "SrsDeckPage", "JapaneseN5LessonPage", "GrammarSummaryPage", "StudyReferencePage", "ReadingPage", "SkillPracticePage", "UnitReviewPage", "AdminPage"];
  for (const page of pages) {
    const loaded = staticallyLoaded(chunks, chunks.find(chunk => chunk.name === page));
    assert.ok(loaded.size > 0, `${page} is in the build`);
    const code = [...loaded.values()].map(chunk => chunk.code).join(" ");
    assert.ok(!code.includes(n5) && !code.includes(n1), `${page} does not load lesson summaries up front`);
  }
  assert.ok(chunks.some(chunk => chunk.code.includes(n1) && !chunk.code.includes(n5)), "N1 has a chunk of its own");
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
