// The English map (data/world/englishMap.ts): its places stand on the land and apart from each other, every English
// page has exactly one home there, and what the map links to are real routes. Run with --experimental-strip-types.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  ENGLAND_COAST, ENGLAND_FIELDS, ENGLAND_HAMLETS, ENGLAND_HILLS, ENGLAND_ISLETS, ENGLAND_LOCH, ENGLAND_MOUNTAINS, ENGLAND_ROADS, ENGLAND_SHEEP,
  ENGLAND_VIEW, ENGLAND_WOODS, ENGLISH_PLACES, HARBOUR_PIER_LENGTH, SERPENT_SPOTS, roadEndOf,
} from "../src/data/world/englishMap.ts";
import { SameStopError, arrivalAt, arrivalRoute, boatRoute, crossing, forgetArrival, isWorldStop, rememberCrossing, sailRoute, slidesIn } from "../src/lib/world/languageCrossing.ts";
import { ENGLISH_ISLAND } from "../src/data/world/englishIsland.ts";
import { ENGLISH_LEGENDS } from "../src/data/world/englishLegends.ts";
import { ENGLISH_COURTYARD } from "../src/data/world/englishCourtyard.ts";
import { ENGLISH_MARKET_SQUARE } from "../src/data/world/englishMarketSquare.ts";
import { ENGLISH_ABBEY } from "../src/data/world/englishAbbey.ts";
import { ENGLISH_FARMSTEAD } from "../src/data/world/englishFarmstead.ts";
import { ENGLISH_HARBOUR } from "../src/data/world/englishHarbour.ts";

const APP = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8");
const ROUTES = [...APP.matchAll(/<Route path="([^"]+)"/g)].map(match => match[1]);
/** Landmarks are drawn 140 map units wide; feet closer than this would crowd them together. */
const MIN_PLACE_GAP = 170;
/** The sea serpent surfaces at least this far out from the coast and the islets, in map units. */
const SERPENT_OFFSHORE = 100;
/** A landmark on the coast stands this close to it (its foot is at the foot of its cliff), in map units; one on an islet,
 *  this close to the islet. */
const COAST_REACH = 50;
const ISLET_REACH = 40;
/** Scenery closer than this to a place's foot would stand inside its landmark. */
const SCENERY_CLEARANCE = 40;
/** English pages that are the map, or places on it to walk into. */
const MAP_AND_PLACES = ["/english/map", ...ENGLISH_PLACES.flatMap(place => place.walkIn ? [place.walkIn] : [])];

/** Whether a point is inside the coast (ray casting over its points). */
function isOnLand({ x, y }) {
  let isInside = false;
  for (let index = 0, previous = ENGLAND_COAST.length - 1; index < ENGLAND_COAST.length; previous = index++) {
    const a = ENGLAND_COAST[index], b = ENGLAND_COAST[previous];
    if ((a.y > y) !== (b.y > y) && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) isInside = !isInside;
  }
  return isInside;
}
const pathOf = href => href.split("?")[0];
/** The place walked in at each of the map's walk-in routes. */
const WALKED_AT = {
  "/english/castle": ENGLISH_COURTYARD, "/english/abbey": ENGLISH_ABBEY, "/english/island": ENGLISH_ISLAND,
  "/english/market-square": ENGLISH_MARKET_SQUARE, "/english/farmstead": ENGLISH_FARMSTEAD, "/english/harbour": ENGLISH_HARBOUR,
};

test("every place but the harbour stands on the land", () => {
  const offLand = ENGLISH_PLACES.filter(place => place.id !== "harbour" && !isOnLand(place.at)).map(place => place.id);
  assert.deepEqual(offLand, []);
});

test("the harbour's foot is on the water and its pier reaches the land", () => {
  const harbour = ENGLISH_PLACES.find(place => place.id === "harbour");
  assert.equal(isOnLand(harbour.at), false);
  assert.equal(isOnLand({ x: harbour.at.x, y: harbour.at.y - HARBOUR_PIER_LENGTH }), true);
});

const SCENERY = [
  ...ENGLAND_MOUNTAINS, ...ENGLAND_HILLS, ...ENGLAND_WOODS, ...ENGLAND_FIELDS, ...ENGLAND_HAMLETS, ...ENGLAND_SHEEP, ENGLAND_LOCH,
];

test("the map's scenery stands on the land, clear of the places' feet", () => {
  assert.deepEqual(SCENERY.filter(item => !isOnLand(item)).map(item => `${item.x},${item.y}`), []);
  const crowding = SCENERY.flatMap(item => ENGLISH_PLACES.filter(place => Math.hypot(item.x - place.at.x, item.y - place.at.y) < SCENERY_CLEARANCE)
    .map(place => `${item.x},${item.y} at ${place.id}`));
  assert.deepEqual(crowding, []);
});

test("each legend stands on its ground: the land, an islet offshore or the coast", () => {
  const nearest = points => item => Math.min(...points.map(point => Math.hypot(point.x - item.at.x, point.y - item.at.y)));
  const misplaced = ENGLISH_LEGENDS.filter(legend => {
    if (legend.ground === "land") return !isOnLand(legend.at);
    if (legend.ground === "islet") return isOnLand(legend.at) || nearest(ENGLAND_ISLETS)(legend) > ISLET_REACH;
    return nearest(ENGLAND_COAST)(legend) > COAST_REACH;
  }).map(legend => legend.id);
  assert.deepEqual(misplaced, []);
});

test("legends stand clear of the places' feet", () => {
  const crowding = ENGLISH_LEGENDS.flatMap(legend => ENGLISH_PLACES.filter(place => Math.hypot(legend.at.x - place.at.x, legend.at.y - place.at.y) < SCENERY_CLEARANCE + legend.width / 2)
    .map(place => `${legend.id} at ${place.id}`));
  assert.deepEqual(crowding, []);
});

test("every legend tells its story in English and Vietnamese, paragraph for paragraph, with words to learn", () => {
  for (const legend of ENGLISH_LEGENDS) {
    assert.ok(legend.story.en.length > 0, legend.id);
    assert.equal(legend.story.vi.length, legend.story.en.length, legend.id);
    assert.ok(legend.words.length >= 2 && legend.words.every(word => word.en && word.vi), legend.id);
  }
  assert.equal(new Set(ENGLISH_LEGENDS.map(legend => legend.id)).size, ENGLISH_LEGENDS.length);
});

test("the islets are out at sea, inside the map", () => {
  for (const islet of ENGLAND_ISLETS) {
    assert.equal(isOnLand(islet), false, `${islet.x},${islet.y}`);
    assert.ok(islet.x > 0 && islet.x < ENGLAND_VIEW.width && islet.y > 0 && islet.y < ENGLAND_VIEW.height);
  }
});

test("the sea serpent only surfaces in open water, well away from the shore", () => {
  const nearShore = SERPENT_SPOTS.filter(spot => isOnLand(spot)
    || [...ENGLAND_COAST, ...ENGLAND_ISLETS].some(point => Math.hypot(point.x - spot.x, point.y - spot.y) < SERPENT_OFFSHORE));
  assert.deepEqual(nearShore, []);
});

test("roads join places on the map, and reach the harbour at its quay, on land", () => {
  const ids = new Set(ENGLISH_PLACES.map(place => place.id));
  assert.ok(ENGLAND_ROADS.every(([from, to]) => ids.has(from) && ids.has(to) && from !== to));
  assert.ok(ENGLISH_PLACES.every(place => ENGLAND_ROADS.some(road => road.includes(place.id))), "every place has a road");
  assert.ok(ENGLISH_PLACES.every(place => isOnLand(roadEndOf(place))));
});

/** A stand-in for session storage. */
function memory() {
  const items = new Map();
  return { getItem: key => items.get(key) ?? null, setItem: (key, value) => items.set(key, value), removeItem: key => items.delete(key) };
}

test("sailing from the English Isle heads east, to the Katakana island or on to the Japanese islands", () => {
  assert.deepEqual(crossing("english", "katakana"), { from: "english", to: "katakana", heading: "east", landing: "map" });
  assert.deepEqual(crossing("english", "japanese"), { from: "english", to: "japanese", heading: "east", landing: "map" });
});

test("sailing from the Japanese islands heads west, and the Katakana island lies between", () => {
  assert.equal(crossing("japanese", "katakana").heading, "west");
  assert.equal(crossing("katakana", "english").heading, "west");
  assert.equal(crossing("katakana", "japanese").heading, "east");
});

test("a voyage can't end where it set out", () => {
  assert.throws(() => crossing("katakana", "katakana"), SameStopError);
});

test("only the three stops on the sea are stops", () => {
  assert.deepEqual(["english", "katakana", "japanese", "france", null].map(isWorldStop), [true, true, true, false, false]);
});

test("from the slider, a side is reached at the learner's map, the Katakana island at its own place", () => {
  assert.deepEqual([["katakana", "english"], ["katakana", "japanese"], ["english", "katakana"]].map(([from, to]) => arrivalRoute(crossing(from, to))),
    ["/", "/", "/katakana"]);
});

test("by boat, a side is reached at its dock: the English harbour, the Kana island's pier", () => {
  assert.deepEqual([["katakana", "english"], ["katakana", "japanese"], ["english", "katakana"]].map(([from, to]) => arrivalRoute(crossing(from, to, "dock"))),
    ["/english/harbour?from=boat", "/islands/kana?from=boat", "/katakana"]);
});

test("the maps and the Katakana island slide in on arriving, a dock doesn't", () => {
  assert.deepEqual([crossing("katakana", "english"), crossing("katakana", "english", "dock"), crossing("japanese", "katakana", "dock")].map(slidesIn), [true, false, true]);
});

test("the voyage page's address names where it goes and where it set out, and whether it's by boat", () => {
  assert.deepEqual([sailRoute("english", "katakana"), boatRoute("english", "katakana")], ["/sail/katakana?from=english", "/sail/katakana?from=english&by=boat"]);
});

test("the place reached slides in from the way it was sailed to, until it's forgotten", () => {
  const remembered = memory();
  rememberCrossing(remembered, crossing("english", "katakana"));
  assert.equal(arrivalAt(remembered, "katakana"), "east");
  forgetArrival(remembered);
  assert.equal(arrivalAt(remembered, "katakana"), null);
});

test("a crossing to somewhere else, or a garbled one, slides nothing in", () => {
  const remembered = memory();
  rememberCrossing(remembered, crossing("english", "japanese"));
  assert.equal(arrivalAt(remembered, "english"), null);
  remembered.setItem("world:crossing", "{not json");
  assert.equal(arrivalAt(remembered, "japanese"), null);
});

test("places stand apart, so their landmarks don't overlap", () => {
  const tooClose = ENGLISH_PLACES.flatMap((place, index) => ENGLISH_PLACES.slice(index + 1)
    .filter(other => Math.hypot(place.at.x - other.at.x, place.at.y - other.at.y) < MIN_PLACE_GAP).map(other => `${place.id}–${other.id}`));
  assert.deepEqual(tooClose, []);
});

test("every page has exactly one home on the map", () => {
  const hrefs = ENGLISH_PLACES.flatMap(place => place.destinations.map(destination => destination.href));
  assert.deepEqual(hrefs.filter((href, index) => hrefs.indexOf(href) !== index), []);
});

test("every English page is somewhere on the map", () => {
  const linked = new Set(ENGLISH_PLACES.flatMap(place => place.destinations.map(destination => pathOf(destination.href))));
  const missing = ROUTES.filter(route => route.startsWith("/english/") && !MAP_AND_PLACES.includes(route) && !linked.has(route));
  assert.deepEqual(missing, []);
});

test("every place on the map can be walked in", () => {
  assert.deepEqual(ENGLISH_PLACES.filter(({ walkIn }) => !WALKED_AT[walkIn]).map(({ id }) => id), []);
});

test("a place walked in has doors to its own pages only (or a boat across the sea), and a way back to the map", () => {
  const strays = ENGLISH_PLACES.flatMap(({ id, walkIn, destinations }) => {
    const own = new Set(["/", ...destinations.map(({ href }) => href)]);
    return WALKED_AT[walkIn].doors.filter(({ href }) => !own.has(href) && !href.startsWith("/sail/")).map(({ href }) => `${id}: ${href}`);
  });
  const withoutWayBack = ENGLISH_PLACES.filter(({ walkIn }) => !WALKED_AT[walkIn].doors.some(({ href }) => href === "/")).map(({ id }) => id);
  assert.deepEqual([strays, withoutWayBack], [[], []]);
});

/** The tile just beyond each edge tile of a map, beside that edge tile's terrain. */
const beyondEdges = ({ width, height, terrain }) => [
  ...Array.from({ length: width }, (_, x) => [{ x, y: -1, of: terrain[0][x] }, { x, y: height, of: terrain[height - 1][x] }]).flat(),
  ...Array.from({ length: height }, (_, y) => [{ x: -1, y, of: terrain[y][0] }, { x: width, y, of: terrain[y][width - 1] }]).flat(),
];
const covers = (rects, { x, y }) => rects.some(rect => x >= rect.x && x < rect.x + rect.width && y >= rect.y && y < rect.y + rect.height);
/** What has water beyond it at a map's edge: water, and a bridge or pier out over it. */
const WATER = new Set(["water", "sea", "waves", "bridge", "pier"]);

test("every place is inland on one landmass: past each edge of land is more land, past water more water", () => {
  const wrong = Object.entries(WALKED_AT).flatMap(([route, { scene }]) => beyondEdges(scene.map)
    .filter(tile => covers(scene.shore.land, tile) === WATER.has(tile.of)).map(({ x, y }) => `${route} ${x},${y}`));
  assert.deepEqual(wrong, []);
});

test("every road leaving a place carries on into the countryside", () => {
  const cut = Object.entries(WALKED_AT).flatMap(([route, { scene }]) => beyondEdges(scene.map)
    .filter(tile => tile.of === "path" && !covers(scene.shore.paths, tile)).map(({ x, y }) => `${route} ${x},${y}`));
  assert.deepEqual(cut, []);
});

test("only the harbour looks out to sea", () => {
  const sides = ({ terrain }) => [terrain[0], terrain[terrain.length - 1], terrain.map(row => row[0]), terrain.map(row => row[row.length - 1])];
  const seaward = Object.entries(WALKED_AT).filter(([, { scene }]) => sides(scene.map).some(side => side.every(tile => WATER.has(tile)))).map(([route]) => route);
  assert.deepEqual(seaward, ["/english/harbour"]);
});

test("the countryside's scenery stands on its land, off its roads and off the place itself", () => {
  const misplaced = Object.entries(WALKED_AT).flatMap(([route, { scene }]) => scene.backdrop.filter(({ at }) => {
    const corners = [{ x: at.x, y: at.y }, { x: at.x + at.width - 1, y: at.y + at.height - 1 }];
    const isOnMap = at.x < scene.map.width && at.x + at.width > 0 && at.y < scene.map.height && at.y + at.height > 0;
    return isOnMap || !corners.every(corner => covers(scene.shore.land, corner)) || corners.some(corner => covers(scene.shore.paths, corner));
  }).map(({ model, at }) => `${route} ${model} ${at.x},${at.y}`));
  assert.deepEqual(misplaced, []);
});

test("the countryside's scenery doesn't stand on itself", () => {
  const overlaps = (a, b) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
  const crowded = Object.entries(WALKED_AT).flatMap(([route, { scene }]) => scene.backdrop
    .filter((one, index) => scene.backdrop.slice(index + 1).some(other => overlaps(one.at, other.at)))
    .map(({ model, at }) => `${route} ${model} ${at.x},${at.y}`));
  assert.deepEqual(crowded, []);
});

test("the countryside is farmland: every place has fields, hedges and trees about it", () => {
  const bare = Object.entries(WALKED_AT).filter(([, { scene }]) => !["grain", "forest_bush_2_a", "tree_single_A"]
    .every(model => scene.backdrop.some(placement => placement.model === model))).map(([route]) => route);
  assert.deepEqual(bare, []);
});

test("the map only links to real routes", () => {
  const links = ENGLISH_PLACES.flatMap(place => [place.walkIn, ...place.destinations.map(destination => destination.href)]).filter(Boolean);
  assert.deepEqual(links.map(pathOf).filter(path => !ROUTES.includes(path)), []);
});

test("the harbour's ferry sails to the Katakana island", () => {
  assert.ok(ENGLISH_HARBOUR.doors.some(({ href }) => href === boatRoute("english", "katakana")));
  assert.ok(ROUTES.includes("/sail/:to") && ROUTES.includes("/katakana"));
});

test("the map is the English learner's home and has its own route", () => {
  assert.ok(ROUTES.includes("/english/map"));
  assert.match(readFileSync(new URL("../src/pages/HomePage.tsx", import.meta.url), "utf8"), /isEnglish \? <EnglishMapPage \/>/);
});
