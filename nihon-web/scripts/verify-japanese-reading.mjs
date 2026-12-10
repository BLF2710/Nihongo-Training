// The Japanese Reading page's question logic (lib/japaneseReadingText.ts, lib/japaneseReadingQuestions.ts) and the
// imported reading passages (shared/course/lessons.json). Run with --experimental-strip-types.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import { japaneseParagraphs, japanesePassageSentences, japaneseSentences, normalizeJapaneseAnswer } from "../src/lib/japaneseReadingText.ts";
import { normalisedMatcher } from "../src/lib/answerMatching.ts";
const JAPANESE_ANSWERS = normalisedMatcher(normalizeJapaneseAnswer);
import { shuffledSteps, toReadingQuestion, toReadingQuestions } from "../src/lib/japaneseReadingQuestions.ts";
import { checkEvidence, checkGap, checkOrder } from "../src/lib/readingQuestions.ts";

const require = createRequire(import.meta.url);
const importerSplitter = require("../../scripts/course-import/japaneseSentences.cjs");
const lessons = JSON.parse(readFileSync(new URL("../../shared/course/lessons.json", import.meta.url), "utf8"));
const readings = lessons.filter(lesson => lesson.reading).map(lesson => ({ id: lesson.id, ...lesson.reading }));
const RUBY = /<ruby>(.*?)<rt>(.*?)<\/rt><\/ruby>/g;

const SAMPLE = "アナさんへ\n医者{いしゃ}は「かぜでしょう。休{やす}んでください」と言{い}いました。くすりを買{か}いました！本当{ほんとう}？\nけん";

test("a sentence ends at 。！？ but not inside quotation brackets", () => {
  assert.deepEqual(japaneseSentences(japaneseParagraphs(SAMPLE)[1]), ["医者{いしゃ}は「かぜでしょう。休{やす}んでください」と言{い}いました。", "くすりを買{か}いました！", "本当{ほんとう}？"]);
});

test("the site splits passages exactly as the course importer does", () => {
  for (const text of [SAMPLE, ...readings.map(reading => reading.text)]) {
    const site = japaneseParagraphs(text).map(japaneseSentences);
    const importer = importerSplitter.japaneseParagraphs(text).map(importerSplitter.japaneseSentences);
    assert.deepEqual(site, importer);
  }
});

test("sentences are numbered from 1 within each paragraph", () => {
  const places = japanesePassageSentences(japaneseParagraphs(SAMPLE)).map(({ paragraph, sentence }) => `${paragraph}.${sentence}`);
  assert.deepEqual(places, ["1.1", "2.1", "2.2", "2.3", "3.1"]);
});

test("typed answers ignore full-width letters, spaces, the bare-kanji joiner and final punctuation", () => {
  assert.equal(normalizeJapaneseAnswer(" ＡＢＣ 二十分⁠。"), "abc二十分");
  assert.equal(normalizeJapaneseAnswer("のみもの！"), normalizeJapaneseAnswer("のみもの"));
});

test("a gap accepts any listed spelling", () => {
  const question = { type: "gap", sentence: "___が止まって", answers: ["地下鉄⁠", "ちかてつ"], explanation: "" };
  assert.equal(checkGap(question, "地下鉄", JAPANESE_ANSWERS).isCorrect, true);
  assert.equal(checkGap(question, "ちかてつ。", JAPANESE_ANSWERS).isCorrect, true);
  assert.equal(checkGap(question, "でんしゃ", JAPANESE_ANSWERS).isCorrect, false);
});

test("an order question is never offered in the right order, and always the same way", () => {
  const steps = ["a", "b", "c", "d"];
  for (const seed of ["x", "y", "passage/3", "japanese-n4-unit-1-review/3"]) {
    const shown = shuffledSteps(steps, seed);
    assert.notDeepEqual(shown, steps);
    assert.deepEqual([...shown].sort(), steps);
    assert.deepEqual(shuffledSteps(steps, seed), shown);
  }
});

test("a stored question without a type is multiple choice", () => {
  const stored = { prompt: "Why?", options: ["a", "b"], correct: "a", explanation: "" };
  assert.equal(toReadingQuestion(stored, "seed").type, "choice");
});

test("a stored order question gets a shown order and is answered by its steps", () => {
  const question = toReadingQuestion({ type: "order", prompt: "Order", steps: ["a", "b", "c"], explanation: "" }, "seed");
  assert.equal(checkOrder(question, ["a", "b", "c"]).isCorrect, true);
  assert.equal(checkOrder(question, question.shownOrder).isCorrect, false);
});

test("every imported reading's gap answers appear in its passage", () => {
  for (const reading of readings) {
    const forms = [reading.text.replace(RUBY, "$1"), reading.text.replace(RUBY, "$2")].map(normalizeJapaneseAnswer);
    for (const question of reading.questions.filter(item => item.type === "gap")) {
      for (const answer of question.answers) assert.ok(forms.some(form => form.includes(normalizeJapaneseAnswer(answer))), `${reading.id}: "${answer}"`);
    }
  }
});

test("every imported reading's evidence points at a sentence of its passage", () => {
  for (const reading of readings) {
    const sentences = japanesePassageSentences(japaneseParagraphs(reading.text));
    for (const question of reading.questions.filter(item => item.type === "evidence")) {
      assert.equal(checkEvidence(question, sentences, question).isCorrect, true, `${reading.id}: ${question.prompt}`);
      assert.ok(sentences.some(item => item.paragraph === question.paragraph && item.sentence === question.sentence), `${reading.id}: ${question.prompt}`);
    }
  }
});

test("every imported reading asks the new kinds as well as multiple choice", () => {
  for (const reading of readings) {
    const kinds = new Set(toReadingQuestions(reading.questions, reading.id).map(question => question.type));
    assert.ok(kinds.has("choice") && kinds.size >= 3, `${reading.id}: ${[...kinds].join(", ")}`);
  }
});
