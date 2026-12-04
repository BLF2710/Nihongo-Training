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

// A Japanese review lesson's reading questions: the kinds of the English course, checked against the passage.
const japaneseReading = require("../src/content/japaneseReading");
const readingLesson = () => structuredClone(editable(lessons.find(lesson => lesson.reading && lesson.reading.text.includes("。"))));
const withReadingQuestion = question => { const content = readingLesson(); content.reading.questions.push(question); return content; };
const firstSentence = text => japaneseReading.japaneseSentences(japaneseReading.japaneseParagraphs(text)[0])[0];

test("the API's reading question kinds are the course's", () => {
  const source = require("node:fs").readFileSync(require("node:path").join(__dirname, "../../shared/course/readingQuestions.ts"), "utf8");
  const listOf = name => [...source.slice(source.indexOf(`${name} = [`)).split("]")[0].matchAll(/"([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual([[...japaneseReading.READING_QUESTION_TYPES], [...japaneseReading.TRUE_FALSE_ANSWERS]], [listOf("READING_QUESTION_TYPES"), listOf("TRUE_FALSE_ANSWERS")]);
});

test("the API splits passages into sentences with the site's own code", () => {
  const fs = require("node:fs"), path = require("node:path");
  // From the bracket constants to the end of japaneseSentences, comments left out.
  const splitterOf = file => {
    const source = fs.readFileSync(path.join(__dirname, file), "utf8");
    const block = source.slice(source.indexOf("const OPENING"), source.indexOf("\n}\n", source.indexOf("function japaneseSentences")));
    return block.split("\n").filter(line => !/^\s*(\/\/|\/\*\*|\*)/.test(line) && line.trim()).join("\n");
  };
  assert.equal(splitterOf("../src/content/japaneseReading.ts"), splitterOf("../../nihon-web/src/lib/japaneseReadingText.ts"));
});

test("a sentence does not end at a 。 inside quotation brackets", () => {
  assert.deepEqual(japaneseReading.japaneseSentences("医者は「かぜでしょう。休んでください」と言いました。明日休みます。"),
    ["医者は「かぜでしょう。休んでください」と言いました。", "明日休みます。"]);
});

test("a multiple-choice reading question keeps its old shape, with no type added", () => {
  const content = readingLesson();
  const result = parseLessonContent(content);
  assert.equal(result.ok, true);
  assert.deepEqual(result.content.reading.questions[0], content.reading.questions[0]);
});

test("a reading passage may ask true / false, gap, order and evidence questions", () => {
  const content = readingLesson();
  const word = content.reading.text.replace(/<[^>]+>/g, "").slice(0, 2);
  content.reading.questions.push(
    { type: "true-false", statement: "The writer is happy.", answer: "not given", explanation: "" },
    { type: "gap", sentence: `___ is in the text.`, answers: [word], explanation: "" },
    { type: "order", prompt: "Put in order.", steps: ["a", "b", "c"], explanation: "" },
    { type: "evidence", prompt: "Which sentence?", paragraph: 1, sentence: 1, explanation: "" },
  );
  const result = parseLessonContent(content);
  assert.equal(result.ok, true, result.ok ? "" : result.errors.join("; "));
  assert.deepEqual(result.content.reading.questions.slice(-4).map(question => question.type), ["true-false", "gap", "order", "evidence"]);
});

/** Where withReadingQuestion() puts its question: after the lesson's own questions, counted from 1. */
const addedQuestion = () => `reading: questions ${readingLesson().reading.questions.length + 1}`;

test("a gap's answer must be in the passage, as written or as read", () => {
  const errors = errorsOf(withReadingQuestion({ type: "gap", sentence: "___", answers: ["ぜったいにない言葉"], explanation: "" }));
  assert.deepEqual(errors, [`${addedQuestion()}: answers: "ぜったいにない言葉" is not in the passage`]);
});

test("an evidence question must point at a sentence the passage has", () => {
  const errors = errorsOf(withReadingQuestion({ type: "evidence", prompt: "Which?", paragraph: 1, sentence: 99, explanation: "" }));
  assert.deepEqual(errors, [`${addedQuestion()}: sentence: the passage has no sentence 99 in paragraph 1`]);
  assert.ok(firstSentence(readingLesson().reading.text));
});

test("an unknown reading question kind is refused", () => {
  assert.deepEqual(errorsOf(withReadingQuestion({ type: "essay", prompt: "Write.", explanation: "" })),
    [`${addedQuestion()}: type: must be one of choice, true-false, gap, order, evidence`]);
});
