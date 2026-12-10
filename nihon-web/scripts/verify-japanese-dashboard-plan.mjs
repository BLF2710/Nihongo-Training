// What the Japanese dashboard suggests (lib/japaneseDashboard.ts) and where the learner stands (lib/courseTrail.ts).
// Run with --experimental-strip-types.
import assert from "node:assert/strict";
import { test } from "node:test";
import { lessonTrail, trailPosition, unitPath } from "../src/lib/courseTrail.ts";
import { japaneseFocusUnit, japaneseNextStep, japaneseTodayPlan, MAX_PLAN_ITEMS } from "../src/lib/japaneseDashboard.ts";

const lesson = (slug, completed = false, allowed = true) => ({ slug, title: `Lesson ${slug}`, allowed, completed });
const unit = (number, changes = {}) => ({
  id: `japanese-n5-unit-${number}`, number, title: `Unit ${number}`, allowed: true, completed: false,
  assessmentUnlocked: false, assessmentPassed: false, lessons: [lesson(`n5-unit-${number}-one`), lesson(`n5-unit-${number}-two`, false, false)], ...changes,
});
const NO_KANJI = { mastered: null, total: 0 };

test("the next step is the first open lesson of the first unfinished unit", () => {
  const step = japaneseNextStep([unit(1, { completed: true }), unit(2)]);
  assert.deepEqual([step.kind, step.href], ["lesson", "/lessons/japanese/n5-unit-2-one"]);
});

test("once a unit's lessons are done, the next step is its assessment", () => {
  const step = japaneseNextStep([unit(1, { assessmentUnlocked: true })]);
  assert.deepEqual([step.kind, step.href], ["assessment", "/quizzes/japanese-n5-unit-1"]);
});

test("a finished level, a level without units and a level with nothing open each say so", () => {
  assert.equal(japaneseNextStep([unit(1, { completed: true })]).kind, "level-complete");
  assert.equal(japaneseNextStep([]).kind, "no-units");
  assert.equal(japaneseNextStep([unit(1, { allowed: false })]).kind, "nothing-open");
});

test("the unit to practise is the one being worked on, else the last one opened", () => {
  assert.equal(japaneseFocusUnit([unit(1, { completed: true }), unit(2), unit(3, { allowed: false })])?.number, 2);
  assert.equal(japaneseFocusUnit([unit(1, { completed: true }), unit(2, { completed: true })])?.number, 2);
});

test("today's plan is the next lesson, a unit review, a skill that changes by day, and kanji", () => {
  const units = [unit(1, { completed: true }), unit(2)];
  const plan = day => japaneseTodayPlan({ step: japaneseNextStep(units), focus: japaneseFocusUnit(units), kanji: NO_KANJI, day, level: "N5" }).map(item => item.href);
  assert.deepEqual(plan(0), ["/lessons/japanese/n5-unit-2-one", "/review?unit=japanese-n5-unit-2", "/listening?unit=japanese-n5-unit-2", "/learn/kanji?level=N5"]);
  assert.equal(plan(1)[2], "/speaking?unit=japanese-n5-unit-2");
  assert.ok(plan(0).length <= MAX_PLAN_ITEMS);
});

test("with no unit open the plan reviews kana, and kanji practice follows the first mastered kanji", () => {
  const plan = japaneseTodayPlan({ step: japaneseNextStep([]), focus: undefined, kanji: { mastered: 3, total: 103 }, day: 0, level: "N5" });
  assert.deepEqual(plan.map(item => item.kind), ["review-kana", "kanji"]);
  assert.equal(plan[1].href, "/learn/kanji/practice");
});

test("the unit path marks finished units, the current unit, open units and locked ones", () => {
  const units = [unit(1, { completed: true }), unit(2), unit(3), unit(4, { allowed: false })];
  assert.deepEqual(unitPath(units, "japanese-n5-unit-2").map(item => item.status), ["done", "current", "open", "locked"]);
  assert.deepEqual(unitPath(units, null).map(item => item.status), ["done", "open", "open", "locked"]);
});

test("a lesson trail marks the first open, unfinished lesson as current and knows its place", () => {
  const trail = lessonTrail({ lessons: [lesson("a", true), lesson("b"), lesson("c", false, false), { ...lesson("d"), isPlaceholder: true }] });
  assert.deepEqual(trail.map(item => item.status), ["done", "current", "locked"]);
  assert.equal(trailPosition(trail), 2);
  assert.equal(trailPosition(lessonTrail({ lessons: [lesson("a", true)] })), 0);
});
