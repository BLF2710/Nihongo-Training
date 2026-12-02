// Validation of lesson content edited in the admin area. No network or database.
require("ts-node").register({ transpileOnly: true, compilerOptions: { module: "commonjs" } });
const test = require("node:test");
const assert = require("node:assert/strict");
const lessons = require("../../shared/course/lessons.json");
const { parseLessonContent } = require("../src/content/lessonContent");

const EDITABLE = ["title", "titleJp", "objectives", "vocabulary", "concept", "examples", "dialogue", "grammar", "reading", "practice", "challenge"];
const editable = lesson => Object.fromEntries(EDITABLE.filter(key => lesson[key] !== undefined).map(key => [key, lesson[key]]));
const sample = () => structuredClone(editable(lessons[0]));
const errorsOf = content => { const result = parseLessonContent(content); assert.equal(result.ok, false); return result.errors; };

test("every lesson in the course is valid content as it stands", () => {
  const failures = lessons.map(lesson => [lesson.id, parseLessonContent(editable(lesson))]).filter(([, result]) => !result.ok);
  assert.deepEqual(failures.map(([id, result]) => [id, result.errors.slice(0, 3)]), []);
});

test("returns the content trimmed and in NFC form", () => {
  const content = sample(); content.title = "  Café talk  ";
  const result = parseLessonContent(content);
  assert.equal(result.ok, true); assert.equal(result.content.title, "Café talk"); assert.equal(result.content.title, "Café talk".normalize("NFC"));
});

test("the correct answer must be one of the options", () => {
  const content = sample(); content.practice[0].correct = "not an option";
  assert.deepEqual(errorsOf(content), ["practice 1: correct answer: must be one of the options"]);
});

test("reports every problem at once, with where it is", () => {
  const content = sample(); content.title = ""; content.vocabulary[1] = ["only", "two"]; content.challenge = [];
  assert.deepEqual(errorsOf(content), ["title: is required", "word 2: must have 3 parts", "challenge: needs at least 1"]);
});

test("a question needs at least two different options", () => {
  const content = sample(); content.practice[0].options = ["a", "a"]; content.practice[0].correct = "a";
  assert.deepEqual(errorsOf(content), ["practice 1: options: must all be different"]);
});

test("romaji may be empty but the word and meaning may not", () => {
  const content = sample(); content.vocabulary[0] = ["猫", "", ""];
  assert.deepEqual(errorsOf(content), ["word 1: meaning: is required"]);
});

test("rejects text that is far too long", () => {
  const content = sample(); content.concept.text = "あ".repeat(3001);
  assert.deepEqual(errorsOf(content), ["concept: text: must be at most 3000 characters"]);
});

test("an export applied to the course files replaces the edited fields and lists lessons it can't change", () => {
  const { applyLessonEdits } = require("../../scripts/course-import/apply-lesson-edits.mjs");
  const [first, second] = lessons;
  const edit = { ...editable(first), title: "Edited", grammar: undefined };
  const result = applyLessonEdits([first, second], { [first.id]: edit, "japanese-n5-unit-1-introductions": editable(first) });
  assert.equal(result.lessons[0].title, "Edited"); assert.equal(result.lessons[0].slug, first.slug, "ids, slugs and units are kept");
  assert.equal("grammar" in result.lessons[0], false, "a field the edit removed is removed");
  assert.equal(result.lessons[1], second, "other lessons are untouched");
  assert.deepEqual([result.applied, result.missing], [[first.id], ["japanese-n5-unit-1-introductions"]]);
});

// English lessons, checked by the English course's rules.
const englishLessons = require("../../shared/course/english/lessons.json");
const { ENGLISH_PARTS_OF_SPEECH, isEnglishLessonId, parseEnglishLessonContent } = require("../src/content/englishLessonContent");
const ENGLISH_EDITABLE = ["title", "titleVi", "objectives", "vocabulary", "grammar", "examples", "dialogue", "practice", "challenge", "reading"];
const englishEditable = lesson => Object.fromEntries(ENGLISH_EDITABLE.filter(key => lesson[key] !== undefined).map(key => [key, lesson[key]]));
const englishSample = () => structuredClone(englishEditable(englishLessons[0]));
const englishErrorsOf = content => { const result = parseEnglishLessonContent(content); assert.equal(result.ok, false); return result.errors; };

test("every English lesson in the course is valid content as it stands", () => {
  const failures = englishLessons.map(lesson => [lesson.id, parseEnglishLessonContent(englishEditable(lesson))]).filter(([, result]) => !result.ok);
  assert.deepEqual(failures.map(([id, result]) => [id, result.errors.slice(0, 3)]), []);
});

test("English lessons are told apart by their id", () => {
  assert.deepEqual([isEnglishLessonId(englishLessons[0].id), isEnglishLessonId(lessons[0].id)], [true, false]);
});

// Read as text: the schema is an ES module, which this CommonJS test can't require.
test("the API's parts of speech are the English course's", () => {
  const schema = require("node:fs").readFileSync(require("node:path").join(__dirname, "../../shared/course/english/schema.ts"), "utf8");
  const list = schema.match(/PARTS_OF_SPEECH = \[([^\]]*)\]/)[1];
  assert.deepEqual([...ENGLISH_PARTS_OF_SPEECH], [...list.matchAll(/"([^"]+)"/g)].map(match => match[1]));
});

test("an English word needs IPA between slashes and a known part of speech", () => {
  const content = englishSample(); content.vocabulary[0].ipa = "kæsl"; content.vocabulary[0].partOfSpeech = "thing";
  assert.deepEqual(englishErrorsOf(content), ["word 1: IPA: must be written between slashes, like /ˈkæsl/", `word 1: part of speech: must be one of: ${ENGLISH_PARTS_OF_SPEECH.join(", ")}`]);
});

test("an English example's Vietnamese must not just repeat the English", () => {
  const content = englishSample(); content.examples[0].vietnamese = content.examples[0].english;
  assert.deepEqual(englishErrorsOf(content), ["example 1: the Vietnamese is the same as the English"]);
});

test("an English question has three or four options", () => {
  const content = englishSample(); content.practice[0].options = [content.practice[0].correct, "other"];
  assert.deepEqual(englishErrorsOf(content), ["practice 1: options: needs 3 or 4"]);
});

test("an English lesson needs four practice and five challenge questions", () => {
  const content = englishSample(); content.practice = content.practice.slice(0, 3); content.challenge = content.challenge.slice(0, 4);
  assert.deepEqual(englishErrorsOf(content), ["practice: needs at least 4", "challenge: needs at least 5"]);
});

// A topic track lesson's reading, checked by the importer's rules (englishReading.ts keeps a copy of them).
const { ENGLISH_READING_KINDS, MIN_MARKED_TERMS, READING_PARAGRAPHS, READING_WORDS, readingSegments } = require("../src/content/englishReading");
const trackLesson = englishLessons.find(lesson => lesson.reading);
const trackSample = () => structuredClone(englishEditable(trackLesson));

test("the API's reading kinds and limits are the English course's", () => {
  const read = file => require("node:fs").readFileSync(require("node:path").join(__dirname, "../..", file), "utf8");
  const kinds = read("shared/course/english/schema.ts").match(/READING_KINDS = \[([^\]]*)\]/)[1];
  assert.deepEqual([...ENGLISH_READING_KINDS], [...kinds.matchAll(/"([^"]+)"/g)].map(match => match[1]));
  const validate = read("scripts/english-course/validate.ts");
  const range = name => validate.match(new RegExp(`${name} = \{ min: ([0-9]+), max: ([0-9]+) \}`)).slice(1).map(Number);
  assert.deepEqual([range("READING_WORDS"), range("READING_PARAGRAPHS"), Number(validate.match(/MIN_MARKED_TERMS = ([0-9]+)/)[1])],
    [[READING_WORDS.min, READING_WORDS.max], [READING_PARAGRAPHS.min, READING_PARAGRAPHS.max], MIN_MARKED_TERMS]);
});

// Read as text, like the schema: the course's markup is an ES module.
test("the API reads a reading's marks with the course's pattern", () => {
  const markOf = file => require("node:fs").readFileSync(require("node:path").join(__dirname, "..", file), "utf8").match(/const MARK = .*/)[0];
  assert.equal(markOf("src/content/englishReading.ts"), markOf("../shared/course/english/readingText.ts"));
});

test("a reading's marks are cut out of its text, with the word the sentence shows", () => {
  assert.deepEqual(readingSegments("We [[reach for|reach for]] our [[phones|phone]]."),
    [{ text: "We " }, { text: "reach for", term: "reach for" }, { text: " our " }, { text: "phones", term: "phone" }, { text: "." }]);
});

test("a track lesson's reading is kept when it is edited", () => {
  const content = trackSample(); content.reading.title = "A new title";
  const result = parseEnglishLessonContent(content);
  assert.equal(result.ok && result.content.reading.title, "A new title");
});

test("a reading may only mark the lesson's own words", () => {
  const content = trackSample(); content.reading.paragraphs[0] += " [[blockchain]]";
  assert.deepEqual(englishErrorsOf(content), ['reading: marks "blockchain", which is not one of the lesson\'s words']);
});

test("a reading that is too short or has a broken mark is reported", () => {
  const content = trackSample(); content.reading.paragraphs = ["Too [[short.", "Two", "Three"];
  assert.deepEqual(englishErrorsOf(content), ["reading: needs 220–520 words (it has 4)", "reading: paragraph 1 has a broken [[mark]]", `reading: marks 0 of the lesson's words (at least ${MIN_MARKED_TERMS})`]);
});

test("a reading needs a known kind", () => {
  const content = trackSample(); content.reading.kind = "poem";
  assert.deepEqual(englishErrorsOf(content), [`reading: kind: must be one of: ${ENGLISH_READING_KINDS.join(", ")}`]);
});
