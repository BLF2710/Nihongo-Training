// Traveller items unlocked by learning (services/traveller.service.ts): by level or rank, and by a first lesson in a
// course. No database: the learner's standing is passed in.
require("ts-node").register({ transpileOnly: true, compilerOptions: { module: "commonjs" } });
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");

const { lockedParts, saveTravellerLook, TRAVELLER_CHOICES, TRAVELLER_UNLOCKS, DEFAULT_TRAVELLER_LOOK } = require("../src/services/traveller.service");
const travellerLookRepository = require("../src/repositories/traveller-look.repository");
const { getTravellerLook } = require("../src/services/traveller.service");
const { getXPForLevel } = require("../src/services/progression.service");
// The web app's modules are ES modules: its own loader runs them here.
const { createWebModuleLoader } = require("../../nihon-web/scripts/webModules.cjs");
const loadWeb = createWebModuleLoader();
const web = loadWeb(path.resolve(__dirname, "../../nihon-web/src/lib/travellerLook.ts"));
const webUnlocks = loadWeb(path.resolve(__dirname, "../../nihon-web/src/lib/rewardUnlocks.ts"));

const BRONZE_XP = 250, SILVER_XP = 1000;
// Objects made in the web loader's own context are compared as plain data.
const plain = value => (value === undefined ? undefined : JSON.parse(JSON.stringify(value)));
const wearing = parts => ({ ...DEFAULT_TRAVELLER_LOOK, ...parts });
/** A learner with this much XP who has finished a lesson in these courses (both, unless said). */
const at = (xp, startedCourses = ["japanese", "english"]) => ({ xp, startedCourses });

test("the default look and every starting choice are open to a new learner", () => {
  assert.deepEqual(lockedParts(DEFAULT_TRAVELLER_LOOK, at(0, [])), []);
  assert.deepEqual([DEFAULT_TRAVELLER_LOOK.clothes, DEFAULT_TRAVELLER_LOOK.hat, DEFAULT_TRAVELLER_LOOK.accessory], ["plain", "none", "none"]);
  for (const [part, choices] of Object.entries(TRAVELLER_CHOICES)) {
    for (const choice of choices) if (!TRAVELLER_UNLOCKS[part]?.[choice]) assert.deepEqual(lockedParts(wearing({ [part]: choice }), at(0, [])), [], `${part} ${choice}`);
  }
});

test("a level item opens exactly at its level, a rank item at its rank", () => {
  const mask = wearing({ hat: "kitsune" });
  assert.deepEqual(lockedParts(mask, at(getXPForLevel(5) - 1)), ["hat"]);
  assert.deepEqual(lockedParts(mask, at(getXPForLevel(5))), []);
  const silver = wearing({ sash: "silver" });
  assert.deepEqual(lockedParts(silver, at(SILVER_XP - 1)), ["sash"]);
  assert.deepEqual(lockedParts(silver, at(SILVER_XP)), []);
  assert.deepEqual(lockedParts(wearing({ sash: "bronze", accessory: "tanzaku" }), at(BRONZE_XP)), ["accessory"]);
});

test("the first English lesson opens the rogue's outfit; the first Japanese lesson the kimono and Japanese things", () => {
  const kimono = wearing({ clothes: "kimono", hat: "kasa", accessory: "fan" });
  assert.deepEqual(lockedParts(wearing({ clothes: "rogue" }), at(0, ["english"])), []);
  assert.deepEqual(lockedParts(wearing({ clothes: "rogue" }), at(0, ["japanese"])), ["clothes"]);
  assert.deepEqual(lockedParts(kimono, at(0, ["english"])), ["clothes", "hat", "accessory"]);
  assert.deepEqual(lockedParts(kimono, at(0, ["japanese"])), []);
  assert.deepEqual(lockedParts(wearing({ hat: "kitsune" }), at(getXPForLevel(9), ["english"])), ["hat"], "the fox mask needs Japanese too");
});

test("saving a locked item is refused before anything is stored", async () => {
  await assert.rejects(saveTravellerLook(1, wearing({ accessory: "dango" }), async () => at(0)), { status: 403 });
  await assert.rejects(saveTravellerLook(1, wearing({ clothes: "kimono" }), async () => at(0, ["english"])), { status: 403 });
});

test("a saved look shows a choice no longer unlocked as the default (looks saved before a choice was locked)", async t => {
  const saved = wearing({ clothes: "kimono", outfit: "plum", hat: "kasa", accessory: "bundle", hair: "silver" });
  t.mock.method(travellerLookRepository, "findTravellerLook", async () => saved);
  assert.deepEqual(await getTravellerLook(1, async () => at(0, ["english"])), { ...saved, clothes: "plain", hat: "none" });
  assert.deepEqual(await getTravellerLook(1, async () => at(0, ["japanese"])), saved);
});

test("skin and hair are never locked", () => {
  assert.equal(TRAVELLER_UNLOCKS.skin, undefined);
  assert.equal(TRAVELLER_UNLOCKS.hair, undefined);
});

test("the web app offers the same choices with the same unlocks", () => {
  for (const { part, choices } of web.LOOK_PARTS) {
    assert.deepEqual(plain(Object.keys(choices)), [...TRAVELLER_CHOICES[part]], part);
    for (const [id, choice] of Object.entries(choices)) assert.deepEqual(plain(choice.unlock), TRAVELLER_UNLOCKS[part]?.[id], `${part} ${id}`);
  }
});

test("the web app works out level and rank from XP as the API does", () => {
  const { getLevelFromXP, getRankFromXP, RANK_THRESHOLDS } = require("../src/services/progression.service");
  assert.deepEqual(plain(webUnlocks.RANKS), plain(RANK_THRESHOLDS));
  for (let xp = 0; xp <= 25000; xp += 7) {
    assert.equal(webUnlocks.levelFromXp(xp), getLevelFromXP(xp), `level at ${xp}`);
    assert.equal(webUnlocks.rankFromXp(xp), getRankFromXP(xp), `rank at ${xp}`);
  }
});
