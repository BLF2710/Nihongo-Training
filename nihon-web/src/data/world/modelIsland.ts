// What the English isle's places walked in 3D share (the island, the castle courtyard, the market square): what a place
// is, where a building's door is, and the townsfolk standing about. Content helpers only.
import type { Direction, Vector } from "../../lib/errands/movement.ts";
import type { VillageLayout } from "../../lib/errands/village.ts";
import type { Door } from "../../lib/village/villageDoors.ts";
import type { Island3D, IslandPerson, ModelPlacement } from "../../lib/world/islandModels.ts";
import { TOWNSFOLK } from "../../lib/englishTown/townsfolk.ts";
import type { TownsfolkId } from "../../lib/englishTown/townsfolk.ts";

/** A townsperson standing on a tile, facing one way, who talks when the traveller walks up to them. */
export type TownsfolkPlace = { id: TownsfolkId; tile: Vector; facing: Direction };

/** A place walked in 3D: `localName` is its name in the learner's own language; `layout` is what walking needs;
 *  `townsfolk` are those of its people who talk (they're among the scene's people too); `dock`, where a boat from
 *  across the sea comes in, if one does (where the traveller stands, so the middle of a tile). */
export type ModelIsland = {
  name: string; localName: string; scene: Island3D; layout: VillageLayout; doors: readonly Door[];
  townsfolk: readonly TownsfolkPlace[]; dock?: Vector;
};

/** Where the door is across a model's front, as a share of its width from its west side, for the KayKit buildings
 *  whose door isn't in the middle (measured from the models as drawn: the tavern's beside its water wheel, the
 *  blacksmith's on the cottage beside the forge, the B houses' right of the middle). The rest have it in the middle. */
const DOOR_ACROSS: Readonly<Record<string, number>> = { tavern: 0.42, blacksmith: 0.25, home_B: 0.62 };
/** A model's name without the colour the pack paints it in (home_B_red is a home_B). */
const unpainted = (model: string) => model.replace(/_(red|green|yellow|blue)$/, "");

/** How far east, in tiles, the middle of a front-facing model's door is: mirrored models have it on the other side. */
export function doorCentreX({ model, at, isMirrored }: ModelPlacement): number {
  const across = DOOR_ACROSS[unpainted(model)] ?? 0.5;
  return at.x + at.width * (isMirrored ? 1 - across : across);
}

/** The tile in front of a model's door: south of its front unless it's turned to face east or west, then in front of
 *  the middle of that side (models aren't turned to face away from the viewer, whose door would be hidden). */
export function doorTile(placement: ModelPlacement): Vector {
  const { at, facing } = placement;
  const middleRow = at.y + Math.floor(at.height / 2);
  if (facing === "right") return { x: at.x + at.width, y: middleRow };
  if (facing === "left") return { x: at.x - 1, y: middleRow };
  return { x: Math.floor(doorCentreX(placement)), y: at.y + at.height };
}

/** A townsperson as the scene draws them: their own character model, facing one way. */
export const townspersonStanding = ({ id, tile, facing }: TownsfolkPlace): IslandPerson => ({ id, model: TOWNSFOLK[id].model, tile, facing });
