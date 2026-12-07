// The kana statistics: counting characters by status, filtering the grid, and stepping through characters.
// Run with --experimental-strip-types (see package.json).
import assert from "node:assert/strict";
import { test } from "node:test";
import { countByStatus, stepCharacter, withStatus } from "../src/lib/kanaStatistics.ts";

const character = (id, status) => ({ id, kana: `k${id}`, romaji: `r${id}`, correctCount: 0, wrongCount: 0, total: 0, accuracy: 0, status });
const CHARACTERS = [character(1, "mastered"), character(2, "learning"), character(3, "learning"), character(4, "untested")];

test("counts how many characters have each status", () => {
  assert.deepEqual(countByStatus(CHARACTERS), { mastered: 1, learning: 2, untested: 1 });
});

test("the grid shows every character, or only those with the chosen status", () => {
  assert.equal(withStatus(CHARACTERS, "all").length, 4);
  assert.deepEqual(withStatus(CHARACTERS, "learning").map(item => item.id), [2, 3]);
});

test("stepping past either end wraps round to the other", () => {
  assert.equal(stepCharacter(CHARACTERS, CHARACTERS[3], "next").id, 1);
  assert.equal(stepCharacter(CHARACTERS, CHARACTERS[0], "previous").id, 4);
  assert.equal(stepCharacter(CHARACTERS, CHARACTERS[1], "next").id, 3);
});

test("a character that isn't among them stays where it is", () => {
  const stranger = character(9, "mastered");
  assert.equal(stepCharacter(CHARACTERS, stranger, "next"), stranger);
});
