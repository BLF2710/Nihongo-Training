// The countryside round a place on the English map, which is one landmass: drawn as the 3D scene's far shore (Island3D's
// `shore`), so a place inland carries on into fields and low hills instead of ending at the sea. Land reaches out from
// every edge of the map, except where the edge is water, which carries on outwards too (a river leaving the map runs
// on as a river; the harbour's sea stays open sea); the roads leaving the map carry on outwards; and low hills roll in
// the distance, clear of the roads and the water. Pure (no three.js, no browser).
import type { Rect, Terrain, TownMap } from "../errands/townMap.ts";
import { steadyNoise } from "./islandModels.ts";
import type { FarShore, Hill } from "./islandModels.ts";

/** How far the countryside reaches beyond the map (past where the fog closes in). */
export const COUNTRYSIDE_REACH = 40;
/** The hills: how far out from the map they start, how far apart their middles are, their size (each varies a little)
 *  and how far they keep from a road. Low, so they roll rather than wall the place in. */
const HILLS = { from: 12, spacing: 9, radius: 4, height: 1.8, variation: 0.8, roadClearance: 2 } as const;
/** What, at the map's edge, has water beyond it: water itself, and a bridge or a pier reaching out over it. */
const WATERY: ReadonlySet<Terrain> = new Set<Terrain>(["water", "sea", "waves", "bridge", "pier"]);

type Side = "north" | "south" | "west" | "east";
/** A stretch of one side's edge, from tile `from` to tile `to` along it. */
type Run = { from: number; to: number };

const terrainAt = (map: TownMap, x: number, y: number): Terrain => map.terrain[y][x];

/** The terrain along a side's edge, in order (west to east, or north to south). */
function edgeOf(map: TownMap, side: Side): Terrain[] {
  if (side === "north") return map.terrain[0].slice();
  if (side === "south") return map.terrain[map.height - 1].slice();
  const column = side === "west" ? 0 : map.width - 1;
  return map.terrain.map(row => row[column]);
}

/** The stretches of an edge whose tiles pass `test`. */
function runsWhere(edge: readonly Terrain[], test: (terrain: Terrain) => boolean): Run[] {
  const runs: Run[] = [];
  edge.forEach((terrain, index) => {
    if (!test(terrain)) return;
    const last = runs[runs.length - 1];
    if (last && last.to === index - 1) last.to = index;
    else runs.push({ from: index, to: index });
  });
  return runs;
}

/** The ground beyond a stretch of a side's edge, out to the countryside's reach. */
function beyond({ width, height }: TownMap, side: Side, { from, to }: Run): Rect {
  const along = to - from + 1, reach = COUNTRYSIDE_REACH;
  if (side === "north") return { x: from, y: -reach, width: along, height: reach };
  if (side === "south") return { x: from, y: height, width: along, height: reach };
  if (side === "west") return { x: -reach, y: from, width: reach, height: along };
  return { x: width, y: from, width: reach, height: along };
}

/** The corners beyond the map's own corners, land where the map's corner tile is land. */
function cornerLand(map: TownMap): Rect[] {
  const reach = COUNTRYSIDE_REACH, { width, height } = map;
  const corners = [
    { tile: { x: 0, y: 0 }, rect: { x: -reach, y: -reach } },
    { tile: { x: width - 1, y: 0 }, rect: { x: width, y: -reach } },
    { tile: { x: 0, y: height - 1 }, rect: { x: -reach, y: height } },
    { tile: { x: width - 1, y: height - 1 }, rect: { x: width, y: height } },
  ];
  return corners.filter(({ tile }) => !WATERY.has(terrainAt(map, tile.x, tile.y)))
    .map(({ rect }) => ({ ...rect, width: reach, height: reach }));
}

const SIDES: readonly Side[] = ["north", "south", "west", "east"];

/** Whether a hill lies wholly inside one stretch of land and keeps clear of every road. */
function hasRoomFor(hill: Hill, land: readonly Rect[], roads: readonly Rect[]): boolean {
  const reach = hill.radius;
  const isInside = land.some(rect => hill.x - reach >= rect.x && hill.x + reach <= rect.x + rect.width && hill.y - reach >= rect.y && hill.y + reach <= rect.y + rect.height);
  const gap = reach + HILLS.roadClearance;
  const isNearRoad = roads.some(road => hill.x + gap > road.x && hill.x - gap < road.x + road.width && hill.y + gap > road.y && hill.y - gap < road.y + road.height);
  return isInside && !isNearRoad;
}

/** Low hills on a grid out in the countryside, beyond the near fields, each a little different. */
function hillsIn({ width, height }: TownMap, land: readonly Rect[], roads: readonly Rect[]): Hill[] {
  const hills: Hill[] = [];
  const reach = COUNTRYSIDE_REACH;
  for (let y = -reach + HILLS.radius; y <= height + reach - HILLS.radius; y += HILLS.spacing) {
    for (let x = -reach + HILLS.radius; x <= width + reach - HILLS.radius; x += HILLS.spacing) {
      const isFarEnough = x < -HILLS.from || x > width + HILLS.from || y < -HILLS.from || y > height + HILLS.from;
      if (!isFarEnough) continue;
      const noise = steadyNoise(x, y);
      const hill = { x, y, radius: HILLS.radius + noise * HILLS.variation, height: HILLS.height + noise * HILLS.variation };
      if (hasRoomFor(hill, land, roads)) hills.push(hill);
    }
  }
  return hills;
}

/** The countryside round `map`: land beyond its land edges and corners, its roads carried on outwards, and hills. */
export function countrysideAround(map: TownMap): FarShore {
  const land = [
    ...SIDES.flatMap(side => runsWhere(edgeOf(map, side), terrain => !WATERY.has(terrain)).map(run => beyond(map, side, run))),
    ...cornerLand(map),
  ];
  const roads = SIDES.flatMap(side => runsWhere(edgeOf(map, side), terrain => terrain === "path").map(run => beyond(map, side, run)));
  return { land, decks: [], paths: roads, hills: hillsIn(map, land, roads) };
}
