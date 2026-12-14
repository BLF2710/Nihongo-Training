// What XP unlocks (lib/rewardUnlocks.ts): legends on the maps (data/world/legendUnlocks.ts) and traveller items
// (lib/travellerLook.ts), and what a level-up toast says was unlocked (lib/xpRewards.ts).
// Run with --experimental-strip-types (see package.json). Level and rank agreeing with the API's own rules is checked
// on the API side (nihon-api/scripts/test-traveller-unlocks.cjs).
import assert from "node:assert/strict";
import { test } from "node:test";
import { ENGLISH_LEGENDS } from "../src/data/world/englishLegends.ts";
import { JAPANESE_LEGENDS } from "../src/data/world/japaneseLegends.ts";
import { englishLegendRule, hiddenUntil, japaneseLegendRule, LEGEND_UNLOCKABLES } from "../src/data/world/legendUnlocks.ts";
import { isUnlocked, levelFromXp, newlyUnlocked, rankFromXp, STARTING_STANDING, standingFromXp, standingOf, stillToDo, UNLOCK_LABELS, xpForLevel } from "../src/lib/rewardUnlocks.ts";
import { DEFAULT_TRAVELLER_LOOK, isWorn, LOOK_PARTS, lockedParts, TRAVELLER_UNLOCKABLES } from "../src/lib/travellerLook.ts";
import { addReward } from "../src/lib/xpRewards.ts";

const LEGENDS_FROM_THE_START = 3;
const reward = overrides => ({ xpEarned: 10, xp: 10, level: 1, leveledUp: false, rank: "Beginner", rankedUp: false, unlocked: [], ...overrides });

test("level and rank grow with XP: 100 XP is Level 2, 250 XP is Level 3 and Bronze", () => {
  assert.deepEqual([0, 99, 100, 249, 250, 449, 450].map(levelFromXp), [1, 1, 2, 2, 3, 3, 4]);
  assert.deepEqual([0, 249, 250, 999, 1000].map(rankFromXp), ["Beginner", "Beginner", "Bronze", "Bronze", "Silver"]);
  assert.equal(xpForLevel(5), 700);
});

test("a rule opens exactly at its level or rank, and an item without one is open from the start", () => {
  const level4 = { kind: "level", level: 4 }, silver = { kind: "rank", rank: "Silver" };
  assert.equal(isUnlocked(level4, standingOf(3, "Bronze")), false);
  assert.equal(isUnlocked(level4, standingOf(4, "Bronze")), true);
  assert.equal(isUnlocked(silver, standingOf(9, "Bronze")), false);
  assert.equal(isUnlocked(silver, standingOf(6, "Silver")), true);
  assert.equal(isUnlocked(silver, standingOf(9, "Master")), true);
  assert.equal(isUnlocked(undefined, STARTING_STANDING), true);
  assert.equal(standingOf(3, "Not a rank").rank, "Beginner");
  assert.equal(UNLOCK_LABELS.requirement(level4), "Reach Level 4");
  assert.equal(UNLOCK_LABELS.requirement(silver), "Reach Silver rank");
});

test("a first lesson in a course opens its things; an \"all\" rule needs every one of its rules", () => {
  const japanese = { kind: "course", course: "japanese" };
  const mask = { kind: "all", rules: [japanese, { kind: "level", level: 5 }] };
  assert.equal(isUnlocked(japanese, standingOf(9, "Gold", ["english"])), false);
  assert.equal(isUnlocked(japanese, standingOf(1, "Beginner", ["japanese"])), true);
  assert.equal(isUnlocked(mask, standingOf(9, "Gold", ["english"])), false);
  assert.equal(isUnlocked(mask, standingOf(4, "Bronze", ["japanese"])), false);
  assert.equal(isUnlocked(mask, standingOf(5, "Bronze", ["japanese", "english"])), true);
  assert.deepEqual(standingOf(1, "Beginner", ["japanese", "klingon"]).startedCourses, ["japanese"]);
  assert.equal(UNLOCK_LABELS.requirement(japanese), "Finish your first Japanese lesson");
  assert.equal(UNLOCK_LABELS.requirement(mask), "Finish your first Japanese lesson and reach Level 5");
  assert.equal(UNLOCK_LABELS.short(stillToDo(mask, standingOf(1, "Beginner", ["japanese"]))), "Lv 5", "a badge names only what is left");
  assert.equal(UNLOCK_LABELS.short(stillToDo(mask, standingOf(6, "Bronze"))), "JP");
  assert.equal(UNLOCK_LABELS.short(stillToDo(mask, STARTING_STANDING)), "JP · Lv 5");
});

for (const [map, legends, ruleOf] of [["Japanese", JAPANESE_LEGENDS, japaneseLegendRule], ["English", ENGLISH_LEGENDS, englishLegendRule]]) {
  test(`${map} legends: a few from the start, then one more each level, with no level skipped`, () => {
    const levels = legends.map(legend => ruleOf(legend.id).level).sort((a, b) => a - b);
    assert.equal(levels.filter(level => level === 1).length, LEGENDS_FROM_THE_START);
    const later = levels.filter(level => level > 1);
    assert.deepEqual(later, later.map((_, index) => index + 2));
    assert.equal(legends.filter(legend => hiddenUntil(ruleOf(legend.id), STARTING_STANDING) === null).length, LEGENDS_FROM_THE_START);
  });
}

test("every legend on both maps can be named by the level-up toast", () => {
  const ids = new Set(LEGEND_UNLOCKABLES.map(item => item.id));
  for (const legend of [...JAPANESE_LEGENDS, ...ENGLISH_LEGENDS]) assert.ok(ids.has(`legend:${legend.id}`), legend.id);
  assert.equal(ids.size, JAPANESE_LEGENDS.length + ENGLISH_LEGENDS.length);
});

test("a new learner's traveller wears plain clothes and nothing locked; skin and hair are never locked", () => {
  assert.deepEqual(lockedParts(DEFAULT_TRAVELLER_LOOK, STARTING_STANDING), []);
  assert.deepEqual([DEFAULT_TRAVELLER_LOOK.clothes, DEFAULT_TRAVELLER_LOOK.hat, DEFAULT_TRAVELLER_LOOK.accessory], ["plain", "none", "none"]);
  assert.deepEqual(lockedParts({ ...DEFAULT_TRAVELLER_LOOK, hat: "kitsune" }, STARTING_STANDING), ["hat"]);
  for (const group of LOOK_PARTS.filter(item => item.part === "skin" || item.part === "hair")) {
    assert.ok(Object.values(group.choices).every(choice => !("unlock" in choice)), group.part);
  }
});

test("the first English lesson opens the rogue's outfit, the first Japanese lesson the kimono and the straw hat", () => {
  const wearing = parts => ({ ...DEFAULT_TRAVELLER_LOOK, ...parts });
  const english = standingFromXp(0, ["english"]), japanese = standingFromXp(0, ["japanese"]);
  assert.deepEqual(lockedParts(wearing({ clothes: "rogue" }), english), []);
  assert.deepEqual(lockedParts(wearing({ clothes: "kimono", hat: "kasa" }), english), ["clothes", "hat"]);
  assert.deepEqual(lockedParts(wearing({ clothes: "kimono", hat: "kasa" }), japanese), []);
  assert.deepEqual(lockedParts(wearing({ clothes: "rogue" }), japanese), ["clothes"]);
});

test("the kimono's colour and obi are offered only with the kimono on", () => {
  for (const clothes of ["plain", "rogue"]) assert.deepEqual(LOOK_PARTS.filter(({ part }) => !isWorn({ ...DEFAULT_TRAVELLER_LOOK, clothes }, part)).map(({ part }) => part), ["outfit", "sash"]);
  assert.ok(LOOK_PARTS.every(({ part }) => isWorn({ ...DEFAULT_TRAVELLER_LOOK, clothes: "kimono" }, part)));
});

test("levelling up names exactly what it unlocked, including levels skipped over in one go", () => {
  const all = [...LEGEND_UNLOCKABLES, ...TRAVELLER_UNLOCKABLES];
  const ids = change => newlyUnlocked(all, change).map(item => item.id);
  assert.deepEqual(ids({ fromXp: 0, toXp: 99 }), []);
  assert.deepEqual(ids({ fromXp: 90, toXp: 100 }), ["legend:kappa", "legend:sherwood", "traveller:outfit:sakura"]);
  const jump = ids({ fromXp: 90, toXp: 265 });
  for (const id of ["legend:kappa", "legend:moon-rabbit", "legend:white-horse", "traveller:sash:bronze"]) assert.ok(jump.includes(id), id);
  assert.equal(jump.includes("traveller:accessory:dango"), false);
});

test("a Japanese thing that also needs a level is named only for a learner who has started Japanese", () => {
  const all = [...LEGEND_UNLOCKABLES, ...TRAVELLER_UNLOCKABLES];
  const toLevel4 = { fromXp: xpForLevel(4) - 1, toXp: xpForLevel(4) };
  assert.equal(newlyUnlocked(all, { ...toLevel4, startedCourses: ["english"] }).some(item => item.id === "traveller:accessory:dango"), false);
  assert.equal(newlyUnlocked(all, { ...toLevel4, startedCourses: ["japanese"] }).some(item => item.id === "traveller:accessory:dango"), true);
});

test("the toast remembers the XP before the first reward and after the last", () => {
  const toast = addReward(addReward(null, reward({ xpEarned: 20, xp: 90 })), reward({ xpEarned: 30, xp: 120, leveledUp: true, level: 2 }));
  assert.deepEqual([toast.fromXp, toast.toXp], [70, 120]);
});
