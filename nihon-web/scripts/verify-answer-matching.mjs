// Answer matchers (src/lib/answerMatching.ts, src/lib/romaji.ts). Run with --experimental-strip-types (see package.json).
import assert from "node:assert/strict";
import { test } from "node:test";
import { exactMatcher, matchesAny, normalisedMatcher } from "../src/lib/answerMatching.ts";
import { romajiMatcher } from "../src/lib/romaji.ts";

test("the exact matcher ignores case, outer spaces and Unicode composition", () => {
  assert.equal(exactMatcher.matches("Café", " café "), true);
  assert.equal(exactMatcher.matches("cafe", "café"), false);
});

test("a normalised matcher compares with the language's own normalisation", () => {
  const ignoreFullStops = normalisedMatcher(text => text.replace(/。$/, ""));
  assert.equal(ignoreFullStops.matches("ちかてつ", "ちかてつ。"), true);
  assert.equal(ignoreFullStops.matches("ちかてつ", "でんしゃ"), false);
});

test("the romaji matcher accepts every romanisation system", () => {
  assert.equal(romajiMatcher.matches("shi", "si"), true);
  assert.equal(romajiMatcher.matches("ju", "JYU"), true);
  assert.equal(romajiMatcher.matches("shi", "chi"), false);
  assert.equal(romajiMatcher.matches("ka", " Ka "), true);
});

test("matchesAny accepts any of several answers", () => {
  assert.equal(matchesAny(exactMatcher, ["Diary", "journal"], "JOURNAL"), true);
  assert.equal(matchesAny(exactMatcher, ["Diary"], "book"), false);
});
