// What the English map's places (data/world/english*.ts) are built with: KayKit's buildings (CC0, Kay Lousberg) at a
// village's scale, stood in rows along their streets with their fronts to the viewer, a little apart, and the places'
// own pieces (lamp posts, signs, fences, stalls: lib/world/englishProps) beside them. Content helpers only.
import { englishProp } from "../../lib/world/englishProps.ts";
import type { EnglishPropKind } from "../../lib/world/englishProps.ts";
import type { ModelPlacement } from "../../lib/world/islandModels.ts";
import { place } from "./islandModelArt.ts";
import { doorCentreX, doorTile } from "./modelIsland.ts";

/** KayKit's buildings are modelled small beside its people, a cottage hardly twice their height; at this scale one
 *  stands about three people tall. */
export const ENGLISH_BUILDING_SCALE = 1.6;
/** The gap between neighbouring buildings in a row, so each stands as a building of its own. */
export const BUILDING_GAP = 2;
/** How close to a tile's edge a door's middle must be to count as between two tiles. */
const DOOR_EDGE_TOLERANCE = 0.25;

/** Where a building stands: its west side at `x`, its front on row `front`. */
export type Frontage = { x: number; front: number };
export type BuildingLook = { scale?: number; isMirrored?: boolean };

/** A building whose front stands on row `front`, its west side at `x`. */
export function fronting(model: string, { x, front }: Frontage, { scale = ENGLISH_BUILDING_SCALE, isMirrored = false }: BuildingLook = {}): ModelPlacement {
  const { at } = place(model, { x: 0, y: 0 }, { scale });
  return place(model, { x, y: front - at.height }, { scale, isMirrored });
}

/** A building with its sign over the street. */
export type Shop = { building: ModelPlacement; sign: string };
export type ShopPlan = BuildingLook & { model: string; sign: string };

/** Shops side by side along a street, west to east from `x`, `BUILDING_GAP` tiles apart. */
export function shopsAlong({ x, front }: Frontage, plans: readonly ShopPlan[]): Shop[] {
  let next = x;
  return plans.map(({ model, sign, ...look }) => {
    const building = fronting(model, { x: next, front }, look);
    next += building.at.width + BUILDING_GAP;
    return { building, sign };
  });
}

/** A shop's sign, hung beside its door over the street. */
export function signOf({ building, sign }: Shop): ModelPlacement {
  const door = doorTile(building);
  return englishProp("hanging-sign", { x: door.x + 1, y: door.y }, { sign });
}

/** A shop and its sign. */
export const shopPieces = (shop: Shop): ModelPlacement[] => [shop.building, signOf(shop)];

/** One of the places' own pieces with its corner at (x, y). */
export const piece = (kind: EnglishPropKind, x: number, y: number): ModelPlacement => englishProp(kind, { x, y });

/** A fence, hedge or flower bed running east `length` tiles from (x, y). */
export const rowOf = (kind: EnglishPropKind, { x, y }: { x: number; y: number }, length: number): ModelPlacement =>
  englishProp(kind, { x, y }, { length });

/** The columns a path to a front-facing building's door takes, so it lies under the door as drawn: one under a door
 *  in the middle of a tile, two under a door that falls between two. */
export function doorPathColumns(building: ModelPlacement): { x: number; width: number } {
  const centre = doorCentreX(building);
  const edge = Math.round(centre);
  return Math.abs(centre - edge) < DOOR_EDGE_TOLERANCE ? { x: edge - 1, width: 2 } : { x: Math.floor(centre), width: 1 };
}

/** A front garden: a flower bed either side of the door path along the building's front, and a picket fence
 *  `depth` rows out, with a gap at the path. */
export function frontGarden(building: ModelPlacement, depth: number): ModelPlacement[] {
  const { y: front } = doorTile(building);
  const path = doorPathColumns(building);
  const { x, width } = building.at;
  const west = path.x - x;
  const east = x + width - path.x - path.width;
  const sides = [{ from: x, length: west }, { from: path.x + path.width, length: east }].filter(({ length }) => length > 0);
  return sides.flatMap(({ from, length }) => [rowOf("flower-bed", { x: from, y: front }, length), rowOf("picket-fence", { x: from, y: front + depth }, length)]);
}

/** A rectangle of the ground painted with one kind of tile (see parseTownMap's legend). */
export type GroundPatch = { x: number; y: number; width: number; height: number; tile: string };

/** A place's ground rows: grass, with the patches painted over it in order. */
export function paintedGround({ width, height }: { width: number; height: number }, patches: readonly GroundPatch[]): string[] {
  const rows = Array.from({ length: height }, () => Array.from({ length: width }, () => "."));
  for (const patch of patches) {
    for (let row = patch.y; row < patch.y + patch.height; row += 1) {
      for (let column = patch.x; column < patch.x + patch.width; column += 1) rows[row][column] = patch.tile;
    }
  }
  return rows.map(row => row.join(""));
}

/** The path from a front-facing building's door straight down to row `to` (not included), under the door as drawn. */
export function pathFromDoor(building: ModelPlacement, to: number, tile = "="): GroundPatch {
  const { y } = doorTile(building);
  return { ...doorPathColumns(building), y, height: to - y, tile };
}
