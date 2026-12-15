// The English island, its castle courtyard and its market square in real 3D: where its models stand and the ground they take up, how its people turn and how far
// back the camera stands, and that the island can be walked. Run with --experimental-strip-types (see package.json).
import assert from "node:assert/strict";
import { test } from "node:test";
import { cameraDistance, centreOf, drawnTowards, facingAngle, groundTakenBy, personPosition, tileSize, tilesOfPeople, turnTowards } from "../src/lib/world/islandModels.ts";
import { hasModel, place } from "../src/data/world/islandModelArt.ts";
import { UnnamedSignError, englishProp, englishPropModel, englishPropOf } from "../src/lib/world/englishProps.ts";
import { ENGLISH_ISLAND } from "../src/data/world/englishIsland.ts";
import { COURTYARD_WALL_ROW, ENGLISH_COURTYARD } from "../src/data/world/englishCourtyard.ts";
import { ENGLISH_MARKET_SQUARE } from "../src/data/world/englishMarketSquare.ts";
import { ENGLISH_ABBEY } from "../src/data/world/englishAbbey.ts";
import { ENGLISH_FARMSTEAD } from "../src/data/world/englishFarmstead.ts";
import { ENGLISH_HARBOUR } from "../src/data/world/englishHarbour.ts";
import { KATAKANA_ISLAND } from "../src/data/world/katakanaIsland.ts";
import { canBuild } from "../src/components/world3d/japanese/japaneseModelMaker.ts";
import { doorTile } from "../src/data/world/modelIsland.ts";
import { doorPathColumns } from "../src/data/world/englishPlaceArt.ts";
import { blockedTilesWithOpenGates } from "../src/lib/errands/village.ts";
import { isBlocked, terrainAt, tilesOf } from "../src/lib/errands/townMap.ts";
import { fitsAt } from "../src/lib/errands/movement.ts";

const at = { x: 4, y: 6, width: 2, height: 3 };

test("a model stands in the middle of its ground", () => {
  assert.deepEqual(centreOf({ model: "home_A", at, scale: 3 }), { x: 5, y: 7.5 });
});

test("a person stands in the middle of their tile", () => {
  assert.deepEqual(personPosition({ id: "knight", model: "knight", tile: { x: 3, y: 4 }, facing: "down" }), { x: 3.5, y: 4.5 });
});

test("walkable models take up no ground", () => {
  const models = [{ model: "castle", at, scale: 3 }, { model: "flag_blue", at: { x: 1, y: 1, width: 1, height: 1 }, scale: 3, isWalkable: true }];
  assert.deepEqual(groundTakenBy(models), [at]);
});

test("each person takes up their own tile", () => {
  assert.deepEqual(tilesOfPeople([{ id: "mage", model: "mage", tile: { x: 2, y: 9 }, facing: "left" }]), [{ x: 2, y: 9, width: 1, height: 1 }]);
});

test("a placed model's ground is its footprint at the common scale, at least a tile", () => {
  const placed = place("well", { x: 0, y: 0 });
  assert.ok(placed.at.width >= 1 && placed.at.height >= 1 && placed.scale === 3);
});

test("scaling a placement shrinks its ground with it", () => {
  assert.ok(place("castle", { x: 0, y: 0 }, { scale: 0.5 }).at.width < place("castle", { x: 0, y: 0 }).at.width);
});

test("a model facing the viewer isn't turned, and one facing right turns a quarter", () => {
  assert.deepEqual([facingAngle("down"), facingAngle("right")], [0, Math.PI / 2]);
});

test("turning goes the short way round", () => {
  const turned = turnTowards(Math.PI * 0.9, -Math.PI * 0.9, 1);
  assert.ok(Math.abs(turned - Math.PI * 1.1) < 1e-9);
});

test("turning part of the way stops partway", () => {
  assert.equal(turnTowards(0, 1, 0.5), 0.5);
});

test("tiles are sized as the 2.5D scenes size them", () => {
  assert.deepEqual([tileSize({ width: 1366, height: 768 }), tileSize({ width: 390, height: 844 }), tileSize({ width: 3000, height: 2000 })], [64, 34, 64]);
});

test("the camera stands back far enough to show the screen's height in tiles", () => {
  const viewport = { width: 1366, height: 768 };
  const shown = 2 * cameraDistance(viewport, 30) * Math.tan(Math.PI / 12);
  assert.ok(Math.abs(shown - 768 / 64) < 1e-9);
});

const PLACES = [["English island", ENGLISH_ISLAND], ["castle courtyard", ENGLISH_COURTYARD], ["market square", ENGLISH_MARKET_SQUARE], ["abbey", ENGLISH_ABBEY], ["farmstead", ENGLISH_FARMSTEAD], ["harbour", ENGLISH_HARBOUR], ["Katakana island", KATAKANA_ISLAND]];
/** What can be drawn in a place: the prepared glTF models, in the English places their own pieces, and on the Katakana island (drawn by both makers) the
 *  Japanese islands' own models too. */
const isDrawable = (placeName, model) => hasModel(model) || (placeName === "Katakana island" && canBuild(model))
  || (placeName !== "Katakana island" && englishPropOf(model) !== null);

/** Every tile the traveller can walk to from `start` in a place. */
function reachableFrom({ layout }, { x: startX, y: startY }) {
  const blocked = blockedTilesWithOpenGates(layout, []);
  const start = { x: Math.floor(startX), y: Math.floor(startY) };
  const seen = new Set([`${start.x},${start.y}`]), queue = [start];
  while (queue.length) {
    const { x, y } = queue.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const next = { x: x + dx, y: y + dy }, key = `${next.x},${next.y}`;
      if (seen.has(key) || isBlocked(layout.map, blocked, next.x, next.y)) continue;
      seen.add(key); queue.push(next);
    }
  }
  return seen;
}

for (const [name, place] of PLACES) {
  const { layout, scene } = place;
  const lanterns = (scene.lanterns ?? []).flatMap(({ lit, unlit }) => [lit, unlit]);

  test(`every model and person in the ${name} has been prepared`, () => {
    const names = [...scene.models, ...scene.backdrop, ...lanterns].map(({ model }) => model)
      .concat(scene.people.map(({ model }) => model), (scene.residents ?? []).map(({ model }) => model), scene.traveller);
    assert.deepEqual(names.filter(model => !isDrawable(name, model)), []);
  });

  test(`no two models or people in the ${name} stand on the same ground`, () => {
    const owners = new Map();
    const things = [...scene.models.map(({ model, at }) => ({ name: model, at })), ...(scene.lanterns ?? []).map(({ lit }) => ({ name: "banner", at: lit.at })),
      ...scene.people.map(({ id, tile }) => ({ name: id, at: { ...tile, width: 1, height: 1 } }))];
    const clashes = things.flatMap(({ name: thing, at }) => tilesOf(at).flatMap(key => {
      const owner = owners.get(key);
      owners.set(key, thing);
      return owner ? [`${owner}/${thing} at ${key}`] : [];
    }));
    assert.deepEqual(clashes, []);
  });

  test(`nothing in the ${name} stands in the water (but its boats), on a bridge or off the map`, () => {
    const isOffMap = (x, y) => x < 0 || y < 0 || x >= layout.map.width || y >= layout.map.height;
    const misplaced = [...scene.models, ...lanterns].flatMap(({ model, at, isAfloat }) => tilesOf(at).filter(key => {
      const [x, y] = key.split(",").map(Number);
      if (isOffMap(x, y)) return true;
      const terrain = terrainAt(layout.map, x, y);
      return isAfloat ? terrain !== "water" : ["water", "bridge", "pier"].includes(terrain);
    }).map(key => `${model} at ${key}`));
    assert.deepEqual(misplaced, []);
  });

  test(`every door in the ${name} can be walked to from where the traveller starts`, () => {
    const reachable = reachableFrom(place, layout.start);
    assert.deepEqual(place.doors.filter(({ tile }) => !reachable.has(`${tile.x},${tile.y}`)).map(door => door.id), []);
  });

  test(`every townsperson in the ${name} can be walked up to and talked to`, () => {
    const reachable = reachableFrom(place, layout.start);
    const besideOf = ({ x, y }) => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => `${x + dx},${y + dy}`);
    assert.deepEqual(place.townsfolk.filter(({ tile }) => !besideOf(tile).some(key => reachable.has(key))).map(({ id }) => id), []);
  });

  test(`every townsperson in the ${name} is drawn there`, () => {
    assert.deepEqual(place.townsfolk.filter(({ id }) => !scene.people.some(person => person.id === id)).map(({ id }) => id), []);
  });
}

test("the village's doors open the lessons and today's plan, and its lane leads back to the map", () => {
  assert.deepEqual(ENGLISH_ISLAND.doors.map(({ href }) => href).sort(), ["/", "/dashboard", "/lessons"]);
});

test("the courtyard and the market square each have a way back to the map", () => {
  assert.deepEqual([ENGLISH_COURTYARD, ENGLISH_MARKET_SQUARE].map(({ doors }) => doors.some(({ href }) => href === "/")), [true, true]);
});

test("choosing a level in the courtyard's great hall opens the study dashboard", () => {
  assert.equal(ENGLISH_COURTYARD.doors.find(({ id }) => id === "great-hall")?.href, "/levels?next=/dashboard");
});

test("a model turned east or west takes up its footprint turned too", () => {
  const facingSouth = place("wall_straight", { x: 0, y: 0 }), facingEast = place("wall_straight", { x: 0, y: 0 }, { facing: "right" });
  assert.deepEqual([facingEast.at.width, facingEast.at.height], [facingSouth.at.height, facingSouth.at.width]);
});

test("the traveller as drawn eases after their steps, so steps that arrive unevenly still draw evenly", () => {
  // Steps of 0.1 tile reaching the scene two at a time, every other frame, drawn over eight frames at 60 a second.
  const arrived = [0, 0.2, 0.2, 0.4, 0.4, 0.6, 0.6, 0.8, 0.8];
  const drawn = [];
  arrived.slice(1).reduce((at, x) => { const next = drawnTowards(at, { x, y: 0 }, 1 / 60); drawn.push(next.x - at.x); return next; }, { x: 0, y: 0 });
  const [jerky, eased] = [0.2, Math.max(...drawn) - Math.min(...drawn)];
  assert.ok(eased < jerky / 2, `${eased}`);
});

test("the traveller as drawn jumps straight to a new place far away", () => {
  assert.deepEqual(drawnTowards({ x: 0, y: 0 }, { x: 10, y: 4 }, 1 / 60), { x: 10, y: 4 });
});

test("the traveller as drawn stays where they stand once caught up", () => {
  assert.deepEqual(drawnTowards({ x: 3, y: 4 }, { x: 3, y: 4 }, 1 / 60), { x: 3, y: 4 });
});

test("the courtyard can only be left through its gate: nothing south of the wall can be walked to", () => {
  const { layout } = ENGLISH_COURTYARD;
  const outside = [...reachableFrom(ENGLISH_COURTYARD, layout.start)].filter(key => Number(key.split(",")[1]) >= COURTYARD_WALL_ROW);
  assert.deepEqual(outside, []);
});

test("the traveller can move from where they start in every place (their feet fit there, touching no one)", () => {
  const stuck = PLACES.filter(([, { layout }]) => {
    const blocked = blockedTilesWithOpenGates(layout, []);
    return !fitsAt(layout.start, (x, y) => isBlocked(layout.map, blocked, x, y));
  }).map(([name]) => name);
  assert.deepEqual(stuck, []);
});

test("the abbey's gate leads back to the map, and its doors open the reading and grammar pages", () => {
  const hrefs = ENGLISH_ABBEY.doors.map(({ href }) => href);
  assert.deepEqual(["/", "/english/reading", "/english/grammar", "/english/grammar/summary"].filter(href => !hrefs.includes(href)), []);
});

test("the harbour's road leads back to the map, and its doors open the listening pages", () => {
  const hrefs = ENGLISH_HARBOUR.doors.map(({ href }) => href);
  assert.deepEqual(["/", "/english/listening", "/english/listen-and-answer"].filter(href => !hrefs.includes(href)), []);
});

test("the harbour's ships and boats are afloat, wholly on the water", () => {
  const boats = ENGLISH_HARBOUR.scene.models.filter(({ model }) => /^(ship|boat)_/.test(model));
  assert.deepEqual(boats.filter(({ isAfloat }) => !isAfloat).map(({ model }) => model), []);
});

test("a building's door is in front of the middle of whichever side it faces", () => {
  const at = { x: 4, y: 2, width: 3, height: 4 };
  const doors = [undefined, "right", "left"].map(facing => doorTile({ model: "home_A", at, scale: 1, facing }));
  assert.deepEqual(doors, [{ x: 5, y: 6 }, { x: 7, y: 4 }, { x: 3, y: 4 }]);
});

test("the farmstead's gate leads back to the map, and its doors open flashcards and review", () => {
  const hrefs = ENGLISH_FARMSTEAD.doors.map(({ href }) => href);
  assert.deepEqual(["/", "/english/flashcards", "/english/review"].filter(href => !hrefs.includes(href)), []);
});

test("the Katakana island's doors open the katakana school, its review and the loanword market, and its boats sail to either side", () => {
  const hrefs = KATAKANA_ISLAND.doors.map(({ href }) => href);
  const wanted = ["/learn/katakana", "/review/katakana", "/katakana/loanwords", "/sail/english?from=katakana&by=boat", "/sail/japanese?from=katakana&by=boat"];
  assert.deepEqual(wanted.filter(href => !hrefs.includes(href)), []);
});

test("the Katakana island's boats are afloat, wholly on the water", () => {
  const boats = KATAKANA_ISLAND.scene.models.filter(({ model }) => /^boat_/.test(model));
  assert.deepEqual([boats.length, boats.filter(({ isAfloat }) => !isAfloat).length], [2, 0]);
});

test("a boat coming in to the harbour lands at the ferry, which can be walked from", () => {
  const reachable = reachableFrom(ENGLISH_HARBOUR, ENGLISH_HARBOUR.layout.start);
  const dock = { x: Math.floor(ENGLISH_HARBOUR.dock.x), y: Math.floor(ENGLISH_HARBOUR.dock.y) };
  assert.ok(reachable.has(`${dock.x},${dock.y}`));
  assert.ok(ENGLISH_HARBOUR.doors.some(({ id, tile }) => id === "ferry" && tile.x === dock.x && tile.y === dock.y));
});

test("a traveller coming in by boat can move from where they step off (their feet fit there, touching no one)", () => {
  const docked = PLACES.filter(([, { dock }]) => dock).filter(([, { layout, dock }]) => {
    const blocked = blockedTilesWithOpenGates(layout, []);
    return !fitsAt(dock, (x, y) => isBlocked(layout.map, blocked, x, y));
  }).map(([name]) => name);
  assert.deepEqual(docked, []);
});

test("the village's own pieces take their ground, a row as long as it's told and turned with it", () => {
  assert.deepEqual(englishProp("stall-apples", { x: 2, y: 3 }).at, { x: 2, y: 3, width: 3, height: 2 });
  assert.deepEqual(englishProp("picket-fence", { x: 0, y: 0 }, { length: 5 }).at, { x: 0, y: 0, width: 5, height: 1 });
  assert.deepEqual(englishProp("hedge", { x: 0, y: 0 }, { length: 4, facing: "right" }).at, { x: 0, y: 0, width: 1, height: 4 });
  assert.equal(englishProp("lamp-post", { x: 1, y: 1 }).scale, 1, "built in tiles, drawn as built");
});

test("a hanging sign carries its words and can't be hung blank", () => {
  assert.equal(englishProp("hanging-sign", { x: 0, y: 0 }, { sign: "The Red Lion" }).sign, "The Red Lion");
  assert.throws(() => englishProp("hanging-sign", { x: 0, y: 0 }, { sign: "  " }), UnnamedSignError);
});

test("the village's pieces are told apart from the KayKit models by name", () => {
  assert.equal(englishPropOf(englishPropModel("maypole")), "maypole");
  assert.equal(englishPropOf("tavern"), null);
  assert.equal(englishPropOf("english:dragon"), null);
});

test("every shop on the village's High Street has its sign", () => {
  const signs = ENGLISH_ISLAND.scene.models.filter(({ model }) => model === englishPropModel("hanging-sign")).map(({ sign }) => sign);
  assert.ok(signs.includes("The Red Lion") && signs.includes("Bakery") && signs.length === 8, `signs: ${signs.join(", ")}`);
});

test("a door is where the model draws it: the tavern's left of the middle, a mirrored house's on its other side", () => {
  const at = { x: 0, y: 0, width: 6, height: 6 };
  assert.deepEqual(doorTile({ model: "tavern", at, scale: 1.6 }), { x: 2, y: 6 });
  const house = { x: 10, y: 0, width: 4, height: 5 };
  assert.deepEqual([doorTile({ model: "home_B_red", at: house, scale: 1.6 }).x, doorTile({ model: "home_B_red", at: house, scale: 1.6, isMirrored: true }).x], [12, 11]);
});

test("a path to a door lies under it: two tiles wide under a door between two, one under a door in a tile's middle", () => {
  const house = { x: 10, y: 0, width: 4, height: 4 };
  assert.deepEqual(doorPathColumns({ model: "home_A", at: house, scale: 1.6 }), { x: 11, width: 2 });
  assert.deepEqual(doorPathColumns({ model: "home_B", at: { ...house, height: 5 }, scale: 1.6 }), { x: 12, width: 1 });
});
