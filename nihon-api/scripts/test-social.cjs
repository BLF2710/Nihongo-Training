// Friend streaks and friend challenge results. No network or database.
require("ts-node").register({ transpileOnly: true, compilerOptions: { module: "commonjs" } });
const test = require("node:test");
const assert = require("node:assert/strict");

const { friendStreak } = require("../src/social/friendStreak");
const { challengeOutcome } = require("../src/social/challengeOutcome");

const TODAY = "2026-10-27";

test("counts the days in a row both friends studied, ending today", () => {
  assert.equal(friendStreak(["2026-10-25", "2026-10-26", TODAY], ["2026-10-25", "2026-10-26", TODAY], TODAY), 3);
});

test("a shared run that ended yesterday still counts while today is not over", () => {
  assert.equal(friendStreak(["2026-10-25", "2026-10-26"], ["2026-10-25", "2026-10-26", TODAY], TODAY), 2);
});

test("a day only one friend studied breaks the friend streak", () => {
  assert.equal(friendStreak(["2026-10-24", "2026-10-25", "2026-10-26", TODAY], ["2026-10-24", "2026-10-26", TODAY], TODAY), 2);
});

test("is 0 when the last shared day was before yesterday", () => {
  assert.equal(friendStreak(["2026-10-24"], ["2026-10-24"], TODAY), 0);
});

test("crosses month boundaries", () => {
  assert.equal(friendStreak(["2026-09-30", "2026-10-01"], ["2026-09-30", "2026-10-01"], "2026-10-01"), 2);
});

test("the higher score wins a challenge and equal scores tie", () => {
  assert.deepEqual([challengeOutcome(120, 80), challengeOutcome(3, 5), challengeOutcome(4, 4)], ["won", "lost", "tied"]);
});

// ---- Friend request and leaderboard time rules (the current time is passed in)
const { DECLINE_COOL_DOWN_MS, isInDeclineCoolDown, leaderboardPeriod } = require("../src/social/friendRequests");
const DECLINED = new Date("2026-10-27T09:00:00Z");

test("a declined request can't be sent again until a day has passed", () => {
  assert.equal(isInDeclineCoolDown(DECLINED, new Date(DECLINED.getTime() + DECLINE_COOL_DOWN_MS - 1)), true);
  assert.equal(isInDeclineCoolDown(DECLINED, new Date(DECLINED.getTime() + DECLINE_COOL_DOWN_MS)), false);
});

test("a request that was never answered has no cool-down", () => {
  assert.equal(isInDeclineCoolDown(null, DECLINED), false);
});

test("the leaderboard covers the seven days up to now", () => {
  assert.deepEqual(leaderboardPeriod(new Date("2026-10-27T12:00:00Z")), { from: new Date("2026-10-20T12:00:00Z"), to: new Date("2026-10-27T12:00:00Z") });
});
