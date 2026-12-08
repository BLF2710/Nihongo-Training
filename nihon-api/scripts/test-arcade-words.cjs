// The English Arcade's words (src/learning/arcadeWords.ts): the course's vocabulary by level, words fit for Word
// Scramble, rounds and scrambled letters. No network or database.
require("ts-node").register({ transpileOnly: true, compilerOptions: { module: "commonjs" } });
const test = require("node:test");
const assert = require("node:assert/strict");
const { ALL_LEVELS, MAX_ROUND_WORDS, arcadeWords, drawWords, isArcadeLevel, isScrambleWord, scrambleLetters } = require("../src/learning/arcadeWords");
const englishLessons = require("../../shared/course/english/lessons.json");

const word = (name, definition = `a thing called ${name.length}`) => ({ word: name, definition, vietnamese: `nghĩa của ${name}` });
const lesson = (id, title, ...words) => ({ id, title, vocabulary: words });
const lessons = [
  lesson("english-a2-unit-1-meeting-people", "Meeting People", word("introduce"), word("surname")),
  lesson("english-a2-unit-2-daily-life", "Daily Life", word("commute"), word("Surname")),
  lesson("english-it-unit-1-life-online", "Life Online", word("password"), word("log in")),
];
const seeded = (seed = 1) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

test("the Arcade takes a level, a topic track or all of them", () => {
  assert.deepEqual(["all", "a2", "c1", "it", "society", "A2", "n5", "", 3].map(isArcadeLevel), [true, true, true, true, true, false, false, false, false]);
});

test("a level's words come from its own lessons, named by the lesson that first teaches them", () => {
  assert.deepEqual(arcadeWords(lessons, "a2").map(item => [item.word, item.category, item.level]),
    [["introduce", "Meeting People", "a2"], ["surname", "Meeting People", "a2"], ["commute", "Daily Life", "a2"]]);
  assert.deepEqual(arcadeWords(lessons, "it").map(item => item.word), ["password", "log in"]);
});

test("all levels together list each word once", () => {
  assert.deepEqual(arcadeWords(lessons, ALL_LEVELS).map(item => item.word), ["introduce", "surname", "commute", "password", "log in"]);
});

test("Word Scramble asks single words whose clue doesn't contain them", () => {
  assert.deepEqual([word("password"), word("log in"), word("map"), word("internationally"), word("commute", "to commute is to travel to work")].map(isScrambleWord),
    [true, false, false, false, false]);
});

test("a round numbers its words from 1 and never asks for more than the limit", () => {
  const pool = Array.from({ length: 40 }, (_, index) => ({ ...word(`word${index}`), category: "c", level: "a2" }));
  const round = drawWords(pool, 100, seeded());
  assert.equal(round.length, MAX_ROUND_WORDS);
  assert.deepEqual(round.map(item => item.id), Array.from({ length: MAX_ROUND_WORDS }, (_, index) => index + 1));
  assert.equal(new Set(round.map(item => item.word)).size, MAX_ROUND_WORDS);
});

test("a round is as long as the pool when the pool is short", () => {
  assert.equal(drawWords(arcadeWords(lessons, "it"), 8, seeded()).length, 2);
});

test("scrambled letters are the word's own letters in another order", () => {
  for (const name of ["password", "surname", "ab"]) {
    const letters = scrambleLetters(name, seeded(7));
    assert.notEqual(letters.join(""), name.toUpperCase());
    assert.deepEqual([...letters].sort(), name.toUpperCase().split("").sort());
  }
});

test("letters that can't be reordered are left as they are", () => {
  assert.deepEqual(scrambleLetters("aaaa", seeded()), ["A", "A", "A", "A"]);
});

test("every level and track of the course gives the Arcade enough words for both games", () => {
  for (const level of ["a2", "b1", "b2", "c1", "it", "business", "academic", "life", "earth", "society"]) {
    const words = arcadeWords(englishLessons, level);
    assert.ok(words.length >= MAX_ROUND_WORDS, `${level}: ${words.length} words`);
    assert.ok(words.filter(isScrambleWord).length >= MAX_ROUND_WORDS, `${level}: ${words.filter(isScrambleWord).length} scramble words`);
  }
});
