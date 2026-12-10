// Observer: the event channel and the LessonCompleted subscribers. No network or database.
require("ts-node").register({ transpileOnly: true, compilerOptions: { module: "commonjs" } });
const test = require("node:test");
const assert = require("node:assert/strict");

const { EventChannel } = require("../src/events/eventChannel");
const { collectOutcomes, lessonCompletedChannel, LessonXpMissingError } = require("../src/events/lessonCompleted");
const { XP_RULES } = require("../src/gamification/xpRules");

const award = amount => ({ awarded: true, amount, oldXp: 0, xp: amount, oldLevel: 1, level: 1, oldRank: "a", rank: "a" });

test("handlers run in subscription order and their results come back in that order", async () => {
  const channel = new EventChannel();
  const seen = [];
  channel.subscribe(async event => { seen.push(`first ${event}`); return 1; });
  channel.subscribe(async event => { seen.push(`second ${event}`); return 2; });
  assert.deepEqual(await channel.publish("x"), [1, 2]);
  assert.deepEqual(seen, ["first x", "second x"]);
});

test("an unsubscribed handler no longer hears events", async () => {
  const channel = new EventChannel();
  const unsubscribe = channel.subscribe(async () => "gone");
  channel.subscribe(async () => "kept");
  unsubscribe();
  assert.deepEqual(await channel.publish("x"), ["kept"]);
});

test("a failing handler stops the rest and the publisher sees the error", async () => {
  const channel = new EventChannel();
  let reached = false;
  channel.subscribe(async () => { throw new RangeError("boom"); });
  channel.subscribe(async () => { reached = true; });
  await assert.rejects(channel.publish("x"), RangeError);
  assert.equal(reached, false);
});

function fakeLearner() {
  const calls = [];
  return {
    calls,
    awardXp: async (userId, amount, source, referenceId) => { calls.push(`xp ${source} ${referenceId}`); return award(amount); },
    evaluateAchievements: async () => { calls.push("achievements"); return ["first_lesson"]; },
  };
}

test("a finished lesson pays its XP before achievements are checked", async () => {
  const learner = fakeLearner();
  const outcomes = await lessonCompletedChannel(learner).publish({ userId: 7, lessonId: "n5-1", score: 80 });
  assert.deepEqual(learner.calls, ["xp lesson_completion n5-1", "achievements"]);
  const { completion, challenge, achievements } = collectOutcomes(outcomes);
  assert.equal(completion.amount, XP_RULES.lesson_completion.amount);
  assert.equal(challenge, null);
  assert.deepEqual(achievements, ["first_lesson"]);
});

test("a perfect score also pays the challenge bonus once per lesson", async () => {
  const learner = fakeLearner();
  const { challenge } = collectOutcomes(await lessonCompletedChannel(learner).publish({ userId: 7, lessonId: "n5-1", score: 100 }));
  assert.equal(challenge.amount, XP_RULES.lesson_challenge.amount);
  assert.ok(learner.calls.includes("xp lesson_challenge n5-1:perfect"));
});

test("outcomes without lesson XP are a wiring error", () => {
  assert.throws(() => collectOutcomes([{ kind: "achievements", ids: [] }]), LessonXpMissingError);
});
