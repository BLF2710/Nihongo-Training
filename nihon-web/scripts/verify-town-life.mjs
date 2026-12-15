// Life on the islands (lib/world/townLife.ts and lib/world/creatures.ts): residents walking their rounds and doing
// their jobs, and the small creatures. Run with --experimental-strip-types (see package.json).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { GIVE_WAY_DISTANCE, ResidentLife, STROLL_SPEED, roundProblems, tilesBetween } from "../src/lib/world/townLife.ts";
import { AWAY_SECONDS, BIRD_SCARE_DISTANCE, FLIGHT_SECONDS, Forager, GroundBird, creaturesAt } from "../src/lib/world/creatures.ts";

/** A steady stand-in for Math.random, the same every run. */
function steadyRandom(seed = 1) {
  let value = seed;
  return () => { value = (value * 16807) % 2147483647; return (value - 1) / 2147483646; };
}

const FAR_AWAY = { x: 100, y: 100 };
const sweeper = {
  id: "sweeper", model: "villager",
  round: [
    { tile: { x: 2, y: 2 }, facing: "down", activity: "sweep", seconds: 4 },
    { tile: { x: 6, y: 2 }, facing: "up", activity: "stand", seconds: 2 },
  ],
};

test("a resident starts at their first stop, doing its job", () => {
  assert.deepEqual(new ResidentLife(sweeper).pose, { position: { x: 2.5, y: 2.5 }, facing: "down", motion: "sweep" });
});

test("once the job is done they walk on towards the next stop, facing it", () => {
  const life = new ResidentLife(sweeper);
  const pose = life.update(4 + 1, FAR_AWAY);
  assert.deepEqual([pose.motion, pose.facing, pose.position.x], ["walk", "right", 2.5 + STROLL_SPEED]);
});

test("arriving at a stop they turn the way it faces and do its job", () => {
  const life = new ResidentLife(sweeper);
  const pose = life.update(4 + 4 / STROLL_SPEED + 0.5, FAR_AWAY);
  assert.deepEqual(pose, { position: { x: 6.5, y: 2.5 }, facing: "up", motion: "stand" });
});

test("after the last stop they walk back to the first", () => {
  const life = new ResidentLife(sweeper);
  life.update(4 + 4 / STROLL_SPEED + 2 + 1, FAR_AWAY);
  assert.deepEqual([life.pose.motion, life.pose.facing], ["walk", "left"]);
});

test("a walking resident stops and faces the traveller standing close in front", () => {
  const life = new ResidentLife(sweeper);
  life.update(4.2, FAR_AWAY);
  const ahead = { x: life.pose.position.x + GIVE_WAY_DISTANCE - 0.2, y: 2.5 };
  const before = life.pose.position;
  const pose = life.update(1, ahead);
  assert.deepEqual([pose.motion, pose.facing, pose.position], ["idle", "right", before]);
});

test("the traveller behind a resident doesn't stop them", () => {
  const life = new ResidentLife(sweeper);
  life.update(4.2, FAR_AWAY);
  const behind = { x: life.pose.position.x - 1, y: 2.5 };
  assert.equal(life.update(0.1, behind).motion, "walk");
});

test("a resident with one stop stays at it", () => {
  const keeper = { id: "keeper", model: "villager", round: [{ tile: { x: 1, y: 1 }, facing: "left", activity: "hammer", seconds: 0 }] };
  assert.deepEqual(new ResidentLife(keeper).update(30, FAR_AWAY), { position: { x: 1.5, y: 1.5 }, facing: "left", motion: "hammer" });
});

test("starting partway staggers residents with the same round", () => {
  const late = new ResidentLife(sweeper, { stop: 1, seconds: 1 });
  assert.deepEqual([late.pose.position, late.update(1.5, FAR_AWAY).motion], [{ x: 6.5, y: 2.5 }, "walk"]);
});

test("the tiles between two stops on a row are walked in order", () => {
  assert.deepEqual(tilesBetween({ x: 3, y: 1 }, { x: 1, y: 1 }), [{ x: 3, y: 1 }, { x: 2, y: 1 }, { x: 1, y: 1 }]);
});

test("a round that cuts diagonally or through a wall is reported", () => {
  const isBlocked = (x, y) => x === 4 && y === 2;
  assert.equal(roundProblems(sweeper, () => false).length, 0);
  assert.match(roundProblems(sweeper, isBlocked)[0], /through 4,2/);
  const diagonal = { ...sweeper, round: [sweeper.round[0], { ...sweeper.round[1], tile: { x: 6, y: 5 } }] };
  assert.match(roundProblems(diagonal, () => false)[0], /diagonally/);
});

test("a bird pecks on while the traveller is far off", () => {
  const bird = new GroundBird({ x: 5, y: 5 }, 0.8, steadyRandom());
  for (let frame = 0; frame < 100; frame++) bird.update(0.05, FAR_AWAY);
  const pose = bird.update(0.05, FAR_AWAY);
  assert.ok(pose.isVisible && pose.height < 0.2 && Math.hypot(pose.x - 5, pose.z - 5) < 1.3);
});

test("a bird flies off away from the traveller who comes near, and is gone once it has flown", () => {
  const bird = new GroundBird({ x: 5, y: 5 }, 0.8, steadyRandom());
  const traveller = { x: 5 - BIRD_SCARE_DISTANCE + 1, y: 5 };
  const start = bird.update(0.01, FAR_AWAY);
  const takingOff = bird.update(0.01, traveller);
  const flying = bird.update(FLIGHT_SECONDS / 2, traveller);
  assert.ok(takingOff.flap === 1 && flying.height > 0 && flying.x > start.x);
  assert.equal(bird.update(FLIGHT_SECONDS, traveller).isVisible, false);
});

test("a bird that flew off comes back once the traveller has gone", () => {
  const bird = new GroundBird({ x: 5, y: 5 }, 0.8, steadyRandom());
  bird.update(0.01, { x: 5, y: 5 });
  bird.update(FLIGHT_SECONDS + 0.1, { x: 5, y: 5 });
  assert.equal(bird.update(AWAY_SECONDS, { x: 5, y: 5 }).isVisible, false, "it stays away while they're still there");
  bird.update(AWAY_SECONDS, FAR_AWAY);
  for (let frame = 0; frame < 40; frame++) bird.update(0.05, FAR_AWAY);
  assert.equal(bird.update(0.05, FAR_AWAY).isVisible, true);
});

test("a chicken scatters from the traveller but stays near home", () => {
  const chicken = new Forager({ x: 5, y: 5 }, 1.5, steadyRandom(), { speed: 0.6, pause: 2, scareDistance: 1.6 });
  let pose;
  for (let frame = 0; frame < 200; frame++) pose = chicken.update(0.05, { x: 5, y: 5 });
  assert.ok(Math.hypot(pose.x - 5, pose.z - 5) <= 1.5 + 1 + 1e-9);
});

test("farm animals graze near home and don't run from the traveller", () => {
  for (const kind of ["sheep", "cow", "pig", "horse"]) {
    const [animal] = creaturesAt({ kind, at: { x: 5, y: 5 }, count: 1, range: 1 }, steadyRandom());
    const poses = Array.from({ length: 400 }, () => animal.update(0.05, { x: 5, y: 5 }));
    assert.ok(poses.every(pose => Math.hypot(pose.x - 5, pose.z - 5) <= 1 + 1e-9 && pose.flap === 0), kind);
  }
});

test("every farm animal is a prepared model", () => {
  const sizes = JSON.parse(readFileSync(new URL("../src/data/world/modelSizes.json", import.meta.url), "utf8")).models;
  assert.deepEqual(["sheep", "cow", "pig", "horse"].filter(kind => !sizes[`animal_${kind}`]), []);
});

test("a spot makes as many creatures as it says", () => {
  assert.equal(creaturesAt({ kind: "butterfly", at: { x: 1, y: 1 }, count: 3 }, steadyRandom()).length, 3);
});

test("butterflies and dragonflies stay in the air near home", () => {
  for (const kind of ["butterfly", "dragonfly"]) {
    const [creature] = creaturesAt({ kind, at: { x: 4, y: 4 }, count: 1 }, steadyRandom());
    for (let frame = 0; frame < 300; frame++) {
      const pose = creature.update(0.05, FAR_AWAY);
      assert.ok(pose.height > 0.2 && Math.hypot(pose.x - 4, pose.z - 4) < 2, `${kind} strayed`);
    }
  }
});

const { ISLAND_SCENES } = await import("../src/data/world/islandScenes.ts");
const { ISLAND_LIFE } = await import("../src/data/world/japaneseIslandLife.ts");
const { villagerOf } = await import("../src/lib/world/japaneseVillagers.ts");
const { blockedTilesWithOpenGates } = await import("../src/lib/errands/village.ts");
const { isBlocked } = await import("../src/lib/errands/townMap.ts");

for (const scene of ISLAND_SCENES) {
  const life = ISLAND_LIFE[scene.island];
  if (!life) continue;
  const blocked = blockedTilesWithOpenGates(scene.layout, []);
  const blockedAt = (x, y) => isBlocked(scene.layout.map, blocked, x, y);

  test(`everyone on ${scene.name} walks a round of open ground`, () => {
    assert.deepEqual(life.residents.flatMap(resident => roundProblems(resident, blockedAt)), []);
  });

  test(`everyone on ${scene.name} is a villager who can be drawn`, () => {
    assert.deepEqual(life.residents.filter(resident => villagerOf(resident.model) === null).map(resident => resident.id), []);
  });

  test(`the creatures on ${scene.name} live on its land`, () => {
    const outside = life.creatures.filter(({ at }) => at.x < 0 || at.y < 0 || at.x > scene.layout.map.width || at.y > scene.layout.map.height);
    assert.deepEqual(outside, []);
  });
}

test("residents' ids are unique across the islands", () => {
  const ids = Object.values(ISLAND_LIFE).flatMap(life => life.residents.map(resident => resident.id));
  assert.equal(new Set(ids).size, ids.length);
});

const { ENGLISH_ISLAND } = await import("../src/data/world/englishIsland.ts");
const { ENGLISH_ABBEY } = await import("../src/data/world/englishAbbey.ts");
const { ENGLISH_FARMSTEAD } = await import("../src/data/world/englishFarmstead.ts");
const { ENGLISH_HARBOUR } = await import("../src/data/world/englishHarbour.ts");
const { ENGLISH_COURTYARD } = await import("../src/data/world/englishCourtyard.ts");
const { ENGLISH_MARKET_SQUARE } = await import("../src/data/world/englishMarketSquare.ts");
/** The English map's other places with residents of their own, by name. */
const QUIET_PLACES = [["the abbey", ENGLISH_ABBEY], ["the farmstead", ENGLISH_FARMSTEAD], ["the harbour", ENGLISH_HARBOUR],
  ["the castle courtyard", ENGLISH_COURTYARD], ["the market square", ENGLISH_MARKET_SQUARE]];
const { hasModel } = await import("../src/data/world/islandModelArt.ts");

const { groundTakenBy } = await import("../src/lib/world/islandModels.ts");

test("everyone on the English isle walks a round of open ground", () => {
  // Their own ground aside: those who stay put take up the tile they stand on.
  const blocked = blockedTilesWithOpenGates({ ...ENGLISH_ISLAND.layout, obstacles: groundTakenBy(ENGLISH_ISLAND.scene.models) }, []);
  const blockedAt = (x, y) => isBlocked(ENGLISH_ISLAND.layout.map, blocked, x, y);
  assert.deepEqual(ENGLISH_ISLAND.scene.residents.flatMap(resident => roundProblems(resident, blockedAt)), []);
});

test("everyone on the English isle is a prepared character model", () => {
  assert.deepEqual(ENGLISH_ISLAND.scene.residents.filter(({ model }) => !hasModel(model)).map(({ id }) => id), []);
});

test("nobody on the English isle works on a door's step", () => {
  const steps = new Set(ENGLISH_ISLAND.doors.map(({ tile }) => `${tile.x},${tile.y}`));
  const onSteps = ENGLISH_ISLAND.scene.residents.flatMap(({ id, round }) => round.filter(({ tile, seconds }) => seconds !== 0 || round.length === 1).filter(({ tile }) => steps.has(`${tile.x},${tile.y}`)).map(() => id));
  assert.deepEqual(onSteps, []);
});

const { groundOfStandingResidents, talkersOf } = await import("../src/lib/world/townLife.ts");

/** Every tile reachable on foot from `start` with these tiles blocked. */
function reachable(map, isBlockedAt, start) {
  const first = `${Math.floor(start.x)},${Math.floor(start.y)}`, seen = new Set([first]), queue = [first];
  while (queue.length) {
    const [x, y] = queue.shift().split(",").map(Number);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const key = `${x + dx},${y + dy}`;
      if (seen.has(key) || isBlockedAt(x + dx, y + dy)) continue;
      seen.add(key); queue.push(key);
    }
  }
  return seen;
}
const besideOf = ({ x, y }) => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => `${x + dx},${y + dy}`);

const placesWithLife = [
  ...ISLAND_SCENES.filter(scene => ISLAND_LIFE[scene.island]).map(scene => ({ name: scene.name, layout: scene.layout, doors: scene.doors, residents: ISLAND_LIFE[scene.island].residents, starts: scene.arrivals.map(({ tile }) => tile) })),
  { name: "the English isle", layout: ENGLISH_ISLAND.layout, doors: ENGLISH_ISLAND.doors, residents: ENGLISH_ISLAND.scene.residents, starts: [ENGLISH_ISLAND.layout.start] },
  ...QUIET_PLACES.map(([name, place]) => ({ name, layout: place.layout, doors: place.doors, residents: place.scene.residents, starts: [place.layout.start] })),
];

for (const { name, layout, doors, residents, starts } of placesWithLife) {
  const withResidents = { ...layout, obstacles: [...(layout.obstacles ?? []), ...groundOfStandingResidents(residents)] };
  const blocked = blockedTilesWithOpenGates(withResidents, []);
  const blockedAt = (x, y) => isBlocked(layout.map, blocked, x, y);

  test(`on ${name}, those standing at their work block no door and no way in`, () => {
    for (const start of starts) {
      const open = reachable(layout.map, blockedAt, start);
      assert.deepEqual(doors.filter(({ tile }) => !open.has(`${tile.x},${tile.y}`)).map(({ id }) => id), [], `from ${start.x},${start.y}`);
    }
  });

  test(`on ${name}, everyone with something to say can be walked up to`, () => {
    const open = reachable(layout.map, blockedAt, starts[0]);
    assert.deepEqual(talkersOf(residents).filter(({ tile }) => !besideOf(tile).some(key => open.has(key))).map(({ id }) => id), []);
  });
}

test("only residents who stay put take up ground, and only they can be talked to", () => {
  const talk = { name: "The monk", words: "こんにちは。", meaning: "Hello." };
  const residents = [{ ...sweeper, talk }, { id: "keeper", model: "villager", round: [{ tile: { x: 1, y: 1 }, facing: "left", activity: "hammer", seconds: 0 }], talk }];
  assert.deepEqual([groundOfStandingResidents(residents), talkersOf(residents).map(({ id }) => id)], [[{ x: 1, y: 1, width: 1, height: 1 }], ["keeper"]]);
  assert.match(roundProblems(residents[0], () => false)[0], /walks about/);
});

for (const [name, place] of QUIET_PLACES) test(`everyone at ${name} walks a round of open ground, as a prepared character, off the doors' steps`, () => {
  const blocked = blockedTilesWithOpenGates({ ...place.layout, obstacles: groundTakenBy(place.scene.models) }, []);
  const blockedAt = (x, y) => isBlocked(place.layout.map, blocked, x, y);
  const steps = new Set(place.doors.map(({ tile }) => `${tile.x},${tile.y}`));
  const problems = place.scene.residents.flatMap(resident => [
    ...roundProblems(resident, blockedAt),
    ...(hasModel(resident.model) ? [] : [`${resident.id} isn't a prepared model`]),
    ...resident.round.filter(({ tile, seconds }) => (seconds !== 0 || resident.round.length === 1) && steps.has(`${tile.x},${tile.y}`)).map(() => `${resident.id} works on a step`),
  ]);
  assert.deepEqual(problems, []);
});
