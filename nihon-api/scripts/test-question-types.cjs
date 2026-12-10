// Question-bank exercises (services/question-types.ts): the factory and the shown/graded halves. No database.
require("ts-node").register({ transpileOnly: true, compilerOptions: { module: "commonjs" } });
const test = require("node:test");
const assert = require("node:assert/strict");

const { createExercise, parseQuestionContent } = require("../src/services/question-types");

const choice = { type: "multiple_choice", content: { prompt: "水?", options: ["water", "fire"], correctIndex: 0 } };
const scramble = { type: "word_scramble", content: { answer: "ねこ", hint: "cat" } };

test("each stored question becomes an exercise of its own kind", () => {
  assert.deepEqual(createExercise(choice).present(), { type: "multiple_choice", prompt: "水?", options: ["water", "fire"] });
  assert.equal(createExercise(scramble).present().type, "word_scramble");
});

test("a shown question never contains its answer", () => {
  assert.equal(JSON.stringify(createExercise(choice).present()).includes("correctIndex"), false);
});

test("an exercise grades answers with its kind's rules", () => {
  assert.equal(createExercise(choice).grade(0).correct, true);
  assert.equal(createExercise(choice).grade(1).correct, false);
  assert.equal(createExercise(choice).grade("water"), null);
  assert.equal(createExercise(scramble).grade(" ねこ ").correct, true);
});

test("describe puts the given answer into words for the mistake notebook", () => {
  assert.equal(createExercise(choice).describe(1).given, "fire");
});

test("invalid admin input is rejected per kind", () => {
  assert.equal(parseQuestionContent("multiple_choice", { prompt: "x", options: ["only one"], correctIndex: 0 }), null);
  assert.deepEqual(parseQuestionContent("word_scramble", { answer: "ねこ", hint: "cat" }), scramble.content);
});
