// The study assistant per course (services/assistant-courses.ts and the course helper): each course briefs the AI tutor
// for its own language and levels, and the course helper searches only that course's lessons. No database or network.
require("ts-node").register({ transpileOnly: true, compilerOptions: { module: "commonjs" } });
const test = require("node:test");
const assert = require("node:assert/strict");

const { ASSISTANT_COURSES, levelIn } = require("../src/services/assistant-courses");
const { courseHelperProvider } = require("../src/services/assistant-providers");
const { japanese, english } = ASSISTANT_COURSES;
const ask = (course, question) => courseHelperProvider.reply([{ role: "user", content: question }], { learnerName: "Lan", level: course.firstLevel, course });

test("each course briefs the tutor for its own language and the learner's level", () => {
  const japanesePrompt = japanese.systemPrompt("Lan", "N4");
  assert.match(japanesePrompt, /learn Japanese/); assert.match(japanesePrompt, /studying level N4/); assert.match(japanesePrompt, /Learner display name: Lan$/);
  const englishPrompt = english.systemPrompt("Lan", "B1");
  assert.match(englishPrompt, /British English/); assert.match(englishPrompt, /Vietnamese/); assert.match(englishPrompt, /studying level B1/);
  assert.doesNotMatch(englishPrompt, /hiragana|JLPT/);
  assert.match(english.refusal, /your English/); assert.match(japanese.refusal, /your Japanese/);
});

test("a level outside the course falls back to its first level", () => {
  assert.equal(levelIn(english, "B2"), "B2"); assert.equal(levelIn(english, "IT"), "IT");
  assert.equal(levelIn(english, "N3"), "A2", "a Japanese level is not an English one");
  assert.equal(levelIn(japanese, "B1"), "N5"); assert.equal(levelIn(japanese, undefined), "N5");
});

test("the English course helper finds words by English or Vietnamese, and grammar points", async () => {
  assert.match(await ask(english, "What does colleague mean?"), /• colleague \(noun\): .* · đồng nghiệp\. A2 Unit 1, Lesson 1/);
  // Vietnamese typed decomposed (NFD) still matches.
  assert.match(await ask(english, "đồng nghiệp".normalize("NFD")), /colleague/);
  assert.match(await ask(english, "When do I use am, is or are?"), /Grammar\n• Am, is, are/);
});

test("each course helper searches only its own course", async () => {
  assert.match(await ask(japanese, "weather"), /天気|てんき/);
  assert.doesNotMatch(await ask(english, "てんき"), /天気/);
  assert.equal(await ask(english, "zzzzqq"), english.notFound);
  assert.equal(await ask(japanese, "colleague"), japanese.notFound);
});
