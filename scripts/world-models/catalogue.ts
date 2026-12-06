// The models the English island is built from (docs/ENGLISH.md, phase 4), almost all by Kay Lousberg (CC0,
// kaylousberg.com): the Medieval Hexagon Pack and the Forest Nature Pack for the island, the Adventurers for its people,
// and Character Animations for how they move; the harbour's ships and boats from Kenney's Pirate Kit (CC0,
// kenney.nl); and the farm animals from Quaternius's Farm Animals Pack (CC0). `source` is the path under .asset-sources; `id` is the model's name on the site.

export type ModelSource = { id: string; source: string };

const MEDIEVAL = "kaykit-medieval-hexagon/extracted/KayKit_Medieval_Hexagon_Pack_1.0_FREE/Assets/gltf";
const FOREST = "kaykit-forest/extracted/KayKit_Forest_Nature_Pack_1.0_FREE/Assets/gltf";
const CHARACTERS = "kaykit-adventurers/extracted/KayKit_Adventurers_2.0_FREE/Characters/gltf";
const ANIMATIONS = "kaykit-character-animations/extracted/KayKit_Character_Animations_1.1/Animations/gltf/Rig_Medium";
const KENNEY = "kenney-pirate-kit/Models/GLB format";

const building = (name: string): ModelSource => ({ id: name, source: `${MEDIEVAL}/buildings/blue/building_${name}_blue.gltf` });
/** A building in another colour of the pack, for a second building of the same kind or one the blue set lacks. */
const coloured = (id: string, name: string, colour: string): ModelSource => ({ id, source: `${MEDIEVAL}/buildings/${colour}/building_${name}_${colour}.gltf` });
const neutral = (id: string, name = id): ModelSource => ({ id, source: `${MEDIEVAL}/buildings/neutral/${name}.gltf` });
const nature = (id: string): ModelSource => ({ id, source: `${MEDIEVAL}/decoration/nature/${id}.gltf` });
const prop = (id: string): ModelSource => ({ id, source: `${MEDIEVAL}/decoration/props/${id}.gltf` });
/** Forest models come in colour variants; the first is the summer green the island uses. */
const forest = (name: string): ModelSource => ({ id: `forest_${name.toLowerCase()}`, source: `${FOREST}/${name}_Color1.gltf` });
const character = (id: string, name: string): ModelSource => ({ id, source: `${CHARACTERS}/${name}.glb` });
/** Kenney's models all colour themselves from one palette, which each names as `Textures/colormap.png` beside it. */
const kenney = (id: string, name: string): ModelSource => ({ id, source: `${KENNEY}/${name}.glb` });

export const MODELS: readonly ModelSource[] = [
  ...["castle", "church", "tavern", "market", "home_A", "home_B", "blacksmith", "windmill", "well", "tower_A", "archeryrange", "tower_B", "barracks", "tower_catapult"].map(building),
  coloured("abbey", "church", "green"),
  // Cottages in the village's other colours, so the lane isn't a row of one house, and the lumber mill.
  coloured("home_A_red", "home_A", "red"), coloured("home_B_yellow", "home_B", "yellow"), coloured("home_A_green", "home_A", "green"),
  coloured("home_B_red", "home_B", "red"), building("lumbermill"),
  neutral("fence_stone", "fence_stone_straight"), neutral("grain", "building_grain"),
  // The castle courtyard's curtain wall, and the market square's stage.
  neutral("wall_straight"), neutral("wall_straight_gate"), neutral("wall_corner_A_outside"), neutral("stage", "building_stage_A"),
  ...["tree_single_A", "tree_single_B", "trees_A_small", "trees_A_medium", "trees_B_medium", "rock_single_C", "mountain_A_grass_trees", "mountain_B_grass_trees", "mountain_C_grass", "hills_A_trees", "hills_B_trees", "cloud_big", "cloud_small",
    "tree_single_A_cut"].map(nature),
  ...["barrel", "crate_open", "sack", "wheelbarrow", "flag_blue", "resource_lumber",
    "flag_yellow", "flag_red", "tent", "target", "weaponrack", "crate_A_big", "bucket_water", "resource_stone",
    "crate_A_small", "bucket_arrows"].map(prop),
  ...["Tree_1_A", "Tree_2_A", "Tree_3_A", "Bush_3_A", "Grass_1_A"].map(forest),
  // The English countryside's hedges and shrubs.
  ...["Bush_1_A", "Bush_2_A", "Bush_4_A"].map(forest),
  character("rogue", "Rogue"), character("knight", "Knight"), character("barbarian", "Barbarian"), character("mage", "Mage"),
  character("ranger", "Ranger"), character("rogue_hooded", "Rogue_Hooded"),
  // The harbour's shipping (the plain ships, not the pirates'), and its catch.
  kenney("ship_large", "ship-large"), kenney("ship_medium", "ship-medium"), kenney("ship_small", "ship-small"),
  kenney("boat_row_large", "boat-row-large"), kenney("boat_row_small", "boat-row-small"), kenney("crate_bottles", "crate-bottles"),
];

/** An animal baked from an OBJ and its MTL into one small vertex-coloured model, `<id>.glb` (the creatures that graze
 *  in the scenes; lib/world/creatures). */
export type AnimalSource = { id: string; obj: string; mtl: string };

const FARM_ANIMALS = "quaternius-farm-animals/extracted/Farm Animals by @Quaternius/OBJ";
/** Quaternius's Farm Animals Pack (CC0, opengameart.org/content/lowpoly-animated-farm-animal-pack). */
const farmAnimal = (id: string, name: string): AnimalSource => ({ id, obj: `${FARM_ANIMALS}/${name}.obj`, mtl: `${FARM_ANIMALS}/${name}.mtl` });

export const ANIMALS: readonly AnimalSource[] = [
  farmAnimal("animal_sheep", "Sheep"), farmAnimal("animal_cow", "Cow"), farmAnimal("animal_pig", "Pig"), farmAnimal("animal_horse", "Horse"),
];

/** A region of a texture, in its pixels. */
export type TextureRegion = { x: number; y: number; width: number; height: number };
/** A texture copied beside the models, with a region of it darkened (`by` is what its colours are multiplied by). */
export type TextureSource = { source: string; output: string; darken: { region: TextureRegion; by: number } };

/** Kenney's palette, written where its models look for it, with its orange woods (the bottom row's right-hand
 *  swatches) darkened to sit beside the medieval pack's browns. */
export const TEXTURES: readonly TextureSource[] = [
  { source: `${KENNEY}/Textures/colormap.png`, output: "Textures/colormap.png", darken: { region: { x: 320, y: 384, width: 192, height: 128 }, by: 0.62 } },
];

const GENERAL = `${ANIMATIONS}/Rig_Medium_General.glb`;
const MOVEMENT = `${ANIMATIONS}/Rig_Medium_MovementBasic.glb`;
const TOOLS = `${ANIMATIONS}/Rig_Medium_Tools.glb`;
const SIMULATION = `${ANIMATIONS}/Rig_Medium_Simulation.glb`;

/** The people's animations, each a clip from the Character Animations pack, gathered into one file under the name of
 *  what it shows: moving about, and the island residents' jobs (lib/world/townLife's activities; "stand" is idle). */
export const CLIPS = {
  idle: { source: GENERAL, clip: "Idle_A" },
  walk: { source: MOVEMENT, clip: "Walking_A" },
  run: { source: MOVEMENT, clip: "Running_A" },
  sweep: { source: TOOLS, clip: "Working_A" },
  sit: { source: SIMULATION, clip: "Sit_Floor_Idle" },
  read: { source: TOOLS, clip: "Holding_A" },
  wave: { source: SIMULATION, clip: "Waving" },
  hammer: { source: TOOLS, clip: "Hammering" },
  chop: { source: TOOLS, clip: "Chopping" },
  saw: { source: TOOLS, clip: "Sawing" },
  fish: { source: TOOLS, clip: "Fishing_Idle" },
  tend: { source: TOOLS, clip: "Digging" },
  cheer: { source: SIMULATION, clip: "Cheering" },
} as const;
