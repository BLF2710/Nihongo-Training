// The pieces by the water: the rowing boat moored at a pier (the one the traveller rows, empty), in the palette's
// shared materials.
import type { ShrinePropKind } from "../../../lib/world/islandProps.ts";
import { BOAT_WOOD, mooredBoat } from "../rowingBoat.ts";
import type { PropBuilder } from "./shapes.ts";

const rowingBoat: PropBuilder = palette =>
  mooredBoat({ hull: palette.of(BOAT_WOOD.hull), inside: palette.of(BOAT_WOOD.inside), rim: palette.of(BOAT_WOOD.rim), oar: palette.of(BOAT_WOOD.oar) });

export const HARBOUR_PROP_BUILDERS: ReadonlyMap<ShrinePropKind, PropBuilder> = new Map<ShrinePropKind, PropBuilder>([["rowing-boat", rowingBoat]]);
