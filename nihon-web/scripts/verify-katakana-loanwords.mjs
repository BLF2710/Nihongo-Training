// The loanword market (data/katakana/loanwords.ts, lib/katakana/loanwordQuiz.ts): its words are whole and written in
// katakana, and its quiz asks each word one way round among other words, with exactly one right answer. Run with
// --experimental-strip-types.
import assert from "node:assert/strict";
import { test } from "node:test";
import { LOANWORDS, LOANWORD_THEMES } from "../src/data/katakana/loanwords.ts";
import { CHOICE_COUNT, NotEnoughLoanwordsError, ROUND_LENGTH, isRightChoice, loanwordQuestion, loanwordRound, wordsOfTheme } from "../src/lib/katakana/loanwordQuiz.ts";

/** A steady stand-in for Math.random, so a round can be replayed. */
function seeded(seed) {
  let state = seed;
  return () => { state = (state * 16807) % 2147483647; return (state - 1) / 2147483646; };
}
/** Katakana, with its long-vowel mark and middle dot. */
const KATAKANA = /^[゠-ヿ]+$/u;

test("every loanword is written in katakana alone", () => {
  assert.deepEqual(LOANWORDS.filter(({ katakana }) => !KATAKANA.test(katakana)).map(({ katakana }) => katakana), []);
});

test("every loanword has its romaji, its meanings and where it came from", () => {
  const incomplete = LOANWORDS.filter(word => ["romaji", "english", "vietnamese", "origin"].some(field => word[field].trim() === ""));
  assert.deepEqual(incomplete.map(({ katakana }) => katakana), []);
});

test("no two loanwords share their katakana or their meaning", () => {
  const repeated = key => LOANWORDS.map(word => word[key]).filter((value, index, all) => all.indexOf(value) !== index);
  assert.deepEqual([repeated("katakana"), repeated("english")], [[], []]);
});

test("every theme has enough words to browse, and every word is in a theme the market shows", () => {
  const themes = LOANWORD_THEMES.map(({ id }) => id);
  assert.deepEqual(themes.filter(theme => wordsOfTheme(LOANWORDS, theme).length < CHOICE_COUNT), []);
  assert.deepEqual(LOANWORDS.filter(({ theme }) => !themes.includes(theme)).map(({ katakana }) => katakana), []);
});

test("a theme's words fit on one screen", () => {
  const MOST_ON_SCREEN = 9;
  assert.deepEqual(LOANWORD_THEMES.filter(({ id }) => wordsOfTheme(LOANWORDS, id).length > MOST_ON_SCREEN).map(({ id }) => id), []);
});

test("choosing no theme offers every word", () => {
  assert.equal(wordsOfTheme(LOANWORDS, null).length, LOANWORDS.length);
});

test("a question offers four different words, the answer among them", () => {
  const question = loanwordQuestion(LOANWORDS[0], LOANWORDS, "katakana-to-english", seeded(7));
  const katakana = question.choices.map(choice => choice.katakana);
  assert.deepEqual([katakana.length, new Set(katakana).size, katakana.includes(LOANWORDS[0].katakana)], [CHOICE_COUNT, CHOICE_COUNT, true]);
});

test("a question's other choices come from the answer's own theme first", () => {
  const word = LOANWORDS.find(({ theme }) => theme === "food");
  const question = loanwordQuestion(word, LOANWORDS, "english-to-katakana", seeded(3));
  assert.deepEqual(question.choices.filter(({ theme }) => theme !== "food"), []);
});

test("only the word asked for is the right choice", () => {
  const question = loanwordQuestion(LOANWORDS[5], LOANWORDS, "katakana-to-english", seeded(11));
  assert.deepEqual(question.choices.filter(choice => isRightChoice(question, choice)), [LOANWORDS[5]]);
});

test("a question can't be asked without enough other words to choose from", () => {
  assert.throws(() => loanwordQuestion(LOANWORDS[0], LOANWORDS.slice(0, CHOICE_COUNT - 1), "katakana-to-english", seeded(1)), NotEnoughLoanwordsError);
});

test("a round asks different words, taking turns at each way round", () => {
  const round = loanwordRound(LOANWORDS, LOANWORDS, seeded(5));
  assert.equal(round.length, ROUND_LENGTH);
  assert.equal(new Set(round.map(({ word }) => word.katakana)).size, ROUND_LENGTH);
  assert.deepEqual(round.slice(0, 2).map(({ direction }) => direction), ["katakana-to-english", "english-to-katakana"]);
});

test("a round on a small theme asks each of its words once", () => {
  const words = wordsOfTheme(LOANWORDS, "tech");
  assert.equal(loanwordRound(words, LOANWORDS, seeded(9)).length, words.length);
});

test("the same randomness asks the same round", () => {
  const asked = seed => loanwordRound(LOANWORDS, LOANWORDS, seeded(seed)).map(({ word, choices }) => [word.katakana, choices.map(choice => choice.katakana)]);
  assert.deepEqual(asked(42), asked(42));
});
