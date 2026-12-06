// The scenery of the countryside round a place on the English map (lib/world/countryside), standing as the scene's
// backdrop, so the land beyond the place reads as English farmland rather than bare grass: a patchwork of grain fields
// each edged with a hedge (a gap left for its gate), copses where the land is wooded and lone trees where it's open,
// and shrubs dotted between. All on the countryside's land, clear of its roads, its hills and each other,
// and off the map's own edge so nothing hides the way out. Each spot is kept or left, and given its kind, by a steady
// noise, so the same place always looks the same and no grid shows. Content helper.
import type { Rect, TownMap } from "../../lib/errands/townMap.ts";
import { steadyNoise } from "../../lib/world/islandModels.ts";
import type { FarShore, Hill, ModelPlacement } from "../../lib/world/islandModels.ts";
import { place } from "./islandModelArt.ts";

/** How far out the scenery reaches, and how far it keeps from the map and from the roads. */
const REACH = 16;
const MAP_CLEARANCE = 2;
const ROAD_CLEARANCE = 1;
/** The fields: how far apart their spots are, how many keep a field (noise above `keepAbove`), and the grain's
 *  scale (a field about four tiles square). */
const FIELDS = { spacing: 9, keepAbove: -0.2, scale: 0.7 } as const;
/** The rest: how far apart the spots are; how wooded a stretch of land is comes from a coarser noise, one value per
 *  `woodSize` tiles, and a stretch above `woodedAbove` is a copse. */
const SPOTS = { spacing: 3, woodSize: 9, woodedAbove: 0.3 } as const;
/** What stands at an open spot, by its noise: a lone tree above `tree`, a shrub above `shrub`, otherwise nothing. */
const OPEN = { tree: 0.55, shrub: 0.05 } as const;

/** Each kind, at the scale that makes it about the size it should be beside the KayKit buildings. */
const TREES = [{ model: "tree_single_A", scale: 1 }, { model: "tree_single_B", scale: 1 }, { model: "trees_A_small", scale: 1 }, { model: "trees_A_medium", scale: 1 }] as const;
/** Hedges are kept low, about knee high on the people, so a field reads as a field, not a thicket. */
const HEDGE = [{ model: "forest_bush_2_a", scale: 0.4 }, { model: "forest_bush_4_a", scale: 0.38 }] as const;
const SHRUBS = [{ model: "forest_bush_3_a", scale: 0.4 }, { model: "forest_bush_1_a", scale: 1.2 }, ...HEDGE] as const;
type Kind = { readonly model: string; readonly scale: number };

/** Whether two rects come within `gap` tiles of each other. */
const isNear = (a: Rect, b: Rect, gap: number) =>
  a.x - gap < b.x + b.width && a.x + a.width + gap > b.x && a.y - gap < b.y + b.height && a.y + a.height + gap > b.y;
const isWithin = (inner: Rect, outer: Rect) =>
  inner.x >= outer.x && inner.y >= outer.y && inner.x + inner.width <= outer.x + outer.width && inner.y + inner.height <= outer.y + outer.height;
const isOnHill = ({ x, y, width, height }: Rect, hills: readonly Hill[]) =>
  hills.some(hill => Math.hypot(x + width / 2 - hill.x, y + height / 2 - hill.y) < hill.radius + Math.max(width, height) / 2);
/** One of `kinds`, chosen by a noise in -1..1. */
const kindBy = <K extends Kind>(kinds: readonly K[], noise: number): K => kinds[Math.min(kinds.length - 1, Math.floor(((noise + 1) / 2) * kinds.length))];

/** Where scenery may stand: on the countryside's land, off the map, its roads and its hills, and clear of what
 *  already stands there. */
class Countryside {
  private readonly taken: Rect[] = [];
  readonly placed: ModelPlacement[] = [];

  private readonly map: TownMap;
  private readonly shore: FarShore;

  constructor(map: TownMap, shore: FarShore) {
    this.map = map;
    this.shore = shore;
  }

  hasRoomFor(at: Rect): boolean {
    const ground: Rect = { x: 0, y: 0, width: this.map.width, height: this.map.height };
    return !isNear(at, ground, MAP_CLEARANCE) && this.shore.land.some(strip => isWithin(at, strip))
      && !this.shore.paths.some(road => isNear(at, road, ROAD_CLEARANCE)) && !isOnHill(at, this.shore.hills)
      && !this.taken.some(rect => isNear(at, rect, 0));
  }

  /** Stands `kind` at `corner` if there's room, and says whether it did. */
  stand({ model, scale }: Kind, corner: { x: number; y: number }, isMirrored = false): boolean {
    const placement = place(model, corner, { scale, isMirrored });
    if (!this.hasRoomFor(placement.at)) return false;
    this.taken.push(placement.at);
    this.placed.push(placement);
    return true;
  }

  /** Every spot `spacing` apart over the countryside's reach. */
  spots(spacing: number): { x: number; y: number }[] {
    const spots: { x: number; y: number }[] = [];
    for (let y = -REACH; y < this.map.height + REACH; y += spacing) {
      for (let x = -REACH; x < this.map.width + REACH; x += spacing) spots.push({ x, y });
    }
    return spots;
  }
}

/** The tiles round a rect, clockwise from its north-west corner, but for one left open as the field's gate. */
function edgeTiles({ x, y, width, height }: Rect, gateAt: number): { x: number; y: number }[] {
  const tiles = [
    ...Array.from({ length: width + 2 }, (_, index) => ({ x: x - 1 + index, y: y - 1 })),
    ...Array.from({ length: height }, (_, index) => ({ x: x + width, y: y + index })),
    ...Array.from({ length: width + 2 }, (_, index) => ({ x: x + width - index, y: y + height })),
    ...Array.from({ length: height }, (_, index) => ({ x: x - 1, y: y + height - 1 - index })),
  ];
  return tiles.filter((_, index) => index !== gateAt % tiles.length);
}

/** A grain field with a hedge round it, where the whole of it (hedge and all) has room. */
function sowField(countryside: Countryside, spot: { x: number; y: number }): void {
  const field = place("grain", spot, { scale: FIELDS.scale });
  const hedged: Rect = { x: field.at.x - 1, y: field.at.y - 1, width: field.at.width + 2, height: field.at.height + 2 };
  if (!countryside.hasRoomFor(hedged)) return;
  const gateAt = Math.floor(((steadyNoise(spot.y, spot.x) + 1) / 2) * 2 * (field.at.width + field.at.height + 2));
  countryside.stand({ model: "grain", scale: FIELDS.scale }, spot);
  edgeTiles(field.at, gateAt).forEach(tile => countryside.stand(kindBy(HEDGE, steadyNoise(tile.x, tile.y)), tile));
}

/** A tree in a copse, or in the open a lone tree, a shrub, or nothing. */
function dressSpot(countryside: Countryside, { x, y }: { x: number; y: number }): void {
  const noise = steadyNoise(x, y), kind = steadyNoise(x + 7, y - 3), nudge = Math.round(steadyNoise(y, x));
  const corner = { x: x + nudge, y: y - nudge }, isMirrored = kind > 0;
  const isWooded = steadyNoise(Math.floor(x / SPOTS.woodSize), Math.floor(y / SPOTS.woodSize)) > SPOTS.woodedAbove;
  if (isWooded || noise > OPEN.tree) countryside.stand(kindBy(TREES, kind), corner, isMirrored);
  else if (noise > OPEN.shrub) countryside.stand(kindBy(SHRUBS, kind), corner, isMirrored);
}

/** The scenery about the countryside `shore` round `map`: its fields first, then its trees and shrubs. */
export function countrysideScenery(map: TownMap, shore: FarShore): ModelPlacement[] {
  const countryside = new Countryside(map, shore);
  countryside.spots(FIELDS.spacing).filter(({ x, y }) => steadyNoise(x - 5, y + 11) > FIELDS.keepAbove).forEach(spot => sowField(countryside, spot));
  countryside.spots(SPOTS.spacing).forEach(spot => dressSpot(countryside, spot));
  return countryside.placed;
}
