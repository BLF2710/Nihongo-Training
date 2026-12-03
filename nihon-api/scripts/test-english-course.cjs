// The English course as the API serves it (src/data/imported-course.ts): its own unlock chain beside the Japanese
// one. No network or database.
require("ts-node").register({ transpileOnly: true, compilerOptions: { module: "commonjs" } });
const test = require("node:test");
const assert = require("node:assert/strict");
const { UNITS } = require("../src/data/units");
const { LESSONS } = require("../src/data/lessons");
const { UNIT_ASSESSMENTS } = require("../src/data/unit-assessments");
const { getUnitAccess } = require("../src/services/unit.service");
const { courseLevelOf } = require("../src/learning/courseLevel");

const englishUnits = UNITS.filter(unit => unit.id.startsWith("english-"));
const NO_UNITS_DONE = new Set();
const FIRST_LEVEL = 1;

test("the live English units are served, A2 Unit 1 first", () => {
  assert.ok(englishUnits.length > 0);
  assert.equal(englishUnits[0].id, "english-a2-unit-1");
});

test("English A2 Unit 1 is open from the start: it waits on no Japanese unit", () => {
  const [first] = englishUnits;
  assert.equal(first.previousUnitId, undefined);
  assert.deepEqual(getUnitAccess(first, FIRST_LEVEL, NO_UNITS_DONE), { allowed: true, reasons: [] });
});

// A level unit, or a track unit ("english-it-unit-2"), belongs to the chain of its level or track.
const chainOf = unit => unit.id.split("-")[1];
const LEVEL_CHAINS = new Set(["a2", "b1", "b2", "c1"]);
const isTrackUnit = unit => !LEVEL_CHAINS.has(chainOf(unit));

test("each English level unit after the first waits on the level unit before it", () => {
  const levelUnits = englishUnits.filter(unit => !isTrackUnit(unit));
  levelUnits.slice(1).forEach((unit, index) => assert.equal(unit.previousUnitId, levelUnits[index].id));
});

test("each topic track starts after the levels' last unit and then waits on its own unit before", () => {
  const lastLevelUnit = englishUnits.filter(unit => !isTrackUnit(unit)).at(-1);
  const tracks = new Set(englishUnits.filter(isTrackUnit).map(chainOf));
  for (const track of tracks) {
    const trackUnits = englishUnits.filter(unit => chainOf(unit) === track);
    assert.equal(trackUnits[0].previousUnitId, lastLevelUnit.id, track);
    trackUnits.slice(1).forEach((unit, index) => assert.equal(unit.previousUnitId, trackUnits[index].id));
  }
});

test("an English unit's lessons open one after another", () => {
  const [first] = englishUnits;
  const lessons = first.lessonIds.map(id => LESSONS.find(lesson => lesson.id === id));
  assert.equal(lessons[0].previousLessonId, undefined);
  lessons.slice(1).forEach((lesson, index) => assert.equal(lesson.previousLessonId, lessons[index].id));
  assert.equal(lessons[0].unit, "English A2 Unit 1");
});

test("every live English unit has its assessment", () => {
  for (const unit of englishUnits) assert.ok(UNIT_ASSESSMENTS.some(assessment => assessment.id === unit.assessmentId), unit.id);
});

test("course levels are read from Japanese and English ids alike", () => {
  assert.deepEqual(["japanese-n5-unit-4", "english-b2-unit-1-…", "practice"].map(courseLevelOf), ["N5", "B2", ""]);
});

test("English listening and speaking may be saved for a unit or a whole level", () => {
  const { isPracticeScope } = require("../src/services/practice-activity.service");
  assert.deepEqual(["english-a2-unit-3", "english-c1", "japanese-n5-unit-1", "english-x9", "N5"].map(scope => isPracticeScope("listening", scope)), [true, true, true, false, false]);
});

test("an English review round may be saved for an English unit or level, never a Japanese one", () => {
  const { isPracticeScope } = require("../src/services/practice-activity.service");
  assert.deepEqual(["english-b1-unit-2", "english-b1", "japanese-n5-unit-1", "N5"].map(scope => isPracticeScope("review", scope)), [true, true, false, false]);
});

const { ENGLISH_MISTAKE_KEY } = require("../src/repositories/mistake.repository");
const { mistakeKeys, toMistakeCourse } = require("../src/services/mistake.service");

test("English lesson, unit test and A2–C1 mock exam mistakes go to the English notebook", () => {
  const isEnglish = key => new RegExp(ENGLISH_MISTAKE_KEY).test(key);
  const english = [mistakeKeys.lesson("english-a2-unit-1-introductions", "Hello"), mistakeKeys.assessment("english-b1-unit-2-assessment", "q1"), mistakeKeys.mockExam("C1", "q3"),
    mistakeKeys.englishReview("english-a2-unit-1-introductions:word-2")];
  assert.deepEqual(english.map(isEnglish), [true, true, true, true]);
});

test("Japanese lesson, test, review, mock exam, kana and kanji mistakes stay in the Japanese notebook", () => {
  const isEnglish = key => new RegExp(ENGLISH_MISTAKE_KEY).test(key);
  const japanese = [mistakeKeys.lesson("japanese-n5-unit-1-greetings", "こんにちは"), mistakeKeys.assessment("japanese-n5-unit-1-assessment", "q1"),
    mistakeKeys.bank(12), mistakeKeys.mockExam("N5", "q3"), mistakeKeys.kana("hiragana", 4), mistakeKeys.kanji("k1", "meaning")];
  assert.deepEqual(japanese.map(isEnglish), [false, false, false, false, false, false]);
});

test("the notebook's course is japanese, english, or both when not given; anything else is refused", () => {
  assert.deepEqual([toMistakeCourse("english"), toMistakeCourse("japanese"), toMistakeCourse(undefined)], ["english", "japanese", null]);
  assert.throws(() => toMistakeCourse("french"), /Unknown course/);
});

// Topic tracks (docs/ENGLISH.md): after C1, each track is its own chain of units.
const { ENGLISH_LEVEL_IDS, ENGLISH_TRACK_IDS, englishTrackOf } = require("../src/learning/englishStages");
const { previousUnitIdOf } = require("../src/data/imported-course");

test("the API's English levels and tracks are the course's", () => {
  const schema = require("node:fs").readFileSync(require("node:path").join(__dirname, "../../shared/course/english/schema.ts"), "utf8");
  const listOf = name => { const start = schema.indexOf(`${name} = [`); return [...schema.slice(start, schema.indexOf("]", start)).matchAll(/"([^"]+)"/g)].map(match => match[1].toLowerCase()); };
  assert.deepEqual([[...ENGLISH_LEVEL_IDS], [...ENGLISH_TRACK_IDS]], [listOf("ENGLISH_LEVELS"), listOf("ENGLISH_TRACKS")]);
});

test("a track's id names its track, and a level's names none", () => {
  assert.deepEqual(["english-it-unit-2-apis", "english-c1-unit-6", "japanese-n5-unit-1"].map(englishTrackOf), ["it", null, null]);
});

test("a track's level and unit are read from its ids", () => {
  assert.deepEqual(["english-it-unit-2-apis", "english-business-unit-1"].map(courseLevelOf), ["IT", "BUSINESS"]);
});

const chain = ["english-c1-unit-5", "english-c1-unit-6", "english-it-unit-1", "english-it-unit-2", "english-business-unit-1"].map(id => ({ id }));

test("a track's first unit waits on the levels' last unit", () => {
  assert.equal(previousUnitIdOf(chain, 2), "english-c1-unit-6");
});

test("another track's first unit waits on C1 too, not on the track before it", () => {
  assert.equal(previousUnitIdOf(chain, 4), "english-c1-unit-6");
});

test("a later unit of a track waits on the unit before it in the track", () => {
  assert.equal(previousUnitIdOf(chain, 3), "english-it-unit-1");
});

test("a level's unit still waits on the unit before it", () => {
  assert.equal(previousUnitIdOf(chain, 1), "english-c1-unit-5");
});

test("practice and review may be saved for a track or a track's unit", () => {
  const { isPracticeScope } = require("../src/services/practice-activity.service");
  assert.deepEqual(["english-it", "english-it-unit-2", "english-cooking"].flatMap(scope => [isPracticeScope("listening", scope), isPracticeScope("review", scope)]), [true, true, true, true, false, false]);
});
