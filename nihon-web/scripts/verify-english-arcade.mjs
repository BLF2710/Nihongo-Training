// The English Arcade's rules (src/lib/englishArcade.ts): points, bonus time, accuracy, shuffling and Word Scramble's
// letter tiles. Run with --experimental-strip-types (see package.json).
import assert from "node:assert/strict";
import { test } from "node:test";
import { accuracyPercent, isSpelledRight, matchPoints, scramblePoints, shuffled, spelledWord, tileForKey, withBonusTime } from "../src/lib/englishArcade.ts";

const seeded = (seed = 1) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const COMMUTE = ["E", "M", "U", "T", "O", "C", "M"];

test("a match is worth more the longer the combo before it", () => {
  assert.deepEqual([0, 1, 2, 3].map(matchPoints), [100, 150, 200, 250]);
});

test("a spelled word is worth more the longer the streak before it", () => {
  assert.deepEqual([0, 1, 4].map(scramblePoints), [150, 200, 350]);
});

test("bonus time never carries the clock more than 30 seconds past the chosen duration", () => {
  assert.equal(withBonusTime(20, 15, 60), 35);
  assert.equal(withBonusTime(85, 15, 60), 90);
});

test("accuracy is a whole percentage, and nothing tried is 0", () => {
  assert.deepEqual([accuracyPercent(2, 3), accuracyPercent(5, 5), accuracyPercent(0, 0)], [67, 100, 0]);
});

test("shuffling keeps every item and leaves the original alone", () => {
  const items = [1, 2, 3, 4, 5, 6];
  const result = shuffled(items, seeded(3));
  assert.deepEqual([...result].sort(), items);
  assert.notDeepEqual(result, items);
  assert.deepEqual(items, [1, 2, 3, 4, 5, 6]);
});

test("a typed letter takes the first unused tile showing it, in either case", () => {
  assert.equal(tileForKey("m", COMMUTE, []), 1);
  assert.equal(tileForKey("M", COMMUTE, [1]), 6);
  assert.equal(tileForKey("m", COMMUTE, [1, 6]), null);
});

test("keys that aren't one letter pick nothing", () => {
  assert.deepEqual(["Backspace", "Enter", "x"].map(key => tileForKey(key, COMMUTE, [])), [null, null, null]);
});

test("the answer is the picked letters in picking order, checked without case", () => {
  const picked = [5, 4, 1, 6, 2, 3, 0];
  assert.equal(spelledWord(COMMUTE, picked), "COMMUTE");
  assert.ok(isSpelledRight(COMMUTE, picked, "commute"));
  assert.ok(!isSpelledRight(COMMUTE, [0, 1, 2, 3, 4, 5, 6], "commute"));
});
