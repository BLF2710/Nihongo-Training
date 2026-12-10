// The unit review builder (src/lib/reviewSession.ts): which kinds of question a round holds, its size and the reserve.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createRequire } from "node:module";
import { resolve } from "node:path";

const require = createRequire(import.meta.url);
const { createWebModuleLoader, WEB_ROOT } = require("./webModules.cjs");
const { ReviewSessionBuilder, REVIEW_SIZE } = createWebModuleLoader()(resolve(WEB_ROOT, "src/lib/reviewSession.ts"));

const seeded = (seed = 1) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const words = Array.from({ length: 12 }, (_, i) => ({ id: `w${i}`, japanese: `ことば${i}`, romaji: `kotoba${i}`, meaning: `word ${i}` }));
const sentences = Array.from({ length: 8 }, (_, i) => ({ id: `s${i}`, japanese: `ぶん${i}`, meaning: `sentence ${i}` }));
const unit = { unitId: "u1", number: 1, title: "Unit 1", vocabulary: words, sentences, dialogues: [] };
const bank = count => Array.from({ length: count }, (_, i) => ({ id: `bank:${i}`, type: "multiple_choice", prompt: `q${i}`, options: ["a", "b"] }));
const kinds = round => round.items.map(item => item.kind).sort();
const count = (round, kind) => round.items.filter(item => item.kind === kind).length;

test("without speech, a round is vocabulary and bank questions only", () => {
  const round = new ReviewSessionBuilder(unit).withBankQuestions(bank(20)).build(seeded());
  assert.equal(round.items.length, REVIEW_SIZE);
  assert.deepEqual([...new Set(kinds(round))], ["bank", "vocabulary"]);
});

test("listening and speaking are added when the device can do them", () => {
  const round = new ReviewSessionBuilder(unit).withBankQuestions(bank(20)).withListening().withSpeaking().build(seeded());
  assert.equal(round.items.length, REVIEW_SIZE);
  assert.equal(count(round, "listening"), 2);
  assert.equal(count(round, "speaking"), 2);
});

test("a unit with few bank questions is filled up with vocabulary", () => {
  const round = new ReviewSessionBuilder(unit).withBankQuestions(bank(3)).build(seeded());
  assert.equal(count(round, "bank"), 3);
  assert.equal(round.items.length, REVIEW_SIZE);
});

test("a chosen size is respected and leftover bank questions become the reserve", () => {
  const round = new ReviewSessionBuilder(unit).withBankQuestions(bank(30)).ofSize(20).build(seeded());
  assert.equal(round.items.length, 20);
  assert.ok(round.reserve.some(item => item.kind === "bank"));
});

test("no question appears twice", () => {
  const round = new ReviewSessionBuilder(unit).withBankQuestions(bank(5)).withListening().withSpeaking().build(seeded());
  const ids = [...round.items, ...round.reserve].map(item => item.id);
  assert.equal(new Set(ids).size, ids.length);
});
