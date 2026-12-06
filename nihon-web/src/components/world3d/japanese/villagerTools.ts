// What the Japanese islands' villagers hold in their right hand for their jobs: a broom, a book, a basket, a fishing
// rod, a rake or a mallet. Built in tiles, hung from the hand (the arm hangs down -y, the hand at its end).
import * as THREE from "three";
import type { VillagerTool } from "../../../lib/world/japaneseVillagers.ts";
import { box, post } from "./shapes.ts";
import type { Palette } from "./shapes.ts";

const HAND_Y = -0.4;
const WOOD = "#9a6b3e";
const STRAW = "#d9b56f";
const COVER = "#7a2e2e";
const PAGES = "#f6efe0";
const ROD = "#5a4636";
const IRON = "#4a4a50";

/** A pole held at the hand, `length` long below it, turned `tilt` radians about the shoulder's axis (negative leans
 *  its foot forward, past the front; beyond -π/2 it points up and ahead, as a fishing rod does). */
function pole(palette: Palette, length: number, tilt: number, colour = WOOD): THREE.Group {
  const group = new THREE.Group().add(post(palette.of(colour), 0.025, length, { x: 0, z: 0, y: -length + 0.1 }));
  group.position.y = HAND_Y;
  group.rotation.x = tilt;
  return group;
}

type ToolBuilder = (palette: Palette) => THREE.Object3D[];

const TOOLS: Readonly<Record<Exclude<VillagerTool, "none">, ToolBuilder>> = {
  broom: palette => {
    const broom = pole(palette, 0.85, -0.5);
    broom.add(box(palette.of(STRAW), { width: 0.22, height: 0.18, depth: 0.06 }, { y: -0.82 }));
    return [broom];
  },
  book: palette => [
    box(palette.of(COVER), { width: 0.2, height: 0.04, depth: 0.15 }, { y: HAND_Y - 0.02, z: 0.06 }),
    box(palette.of(PAGES), { width: 0.18, height: 0.045, depth: 0.13 }, { y: HAND_Y + 0.005, z: 0.06 }),
  ],
  basket: palette => {
    const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.13, 8), palette.of(STRAW));
    basket.position.set(0, HAND_Y - 0.1, 0.04);
    return [basket];
  },
  rod: palette => [pole(palette, 1.3, -2.2, ROD)],
  rake: palette => {
    const rake = pole(palette, 0.9, -0.35);
    rake.add(box(palette.of(WOOD), { width: 0.26, height: 0.04, depth: 0.05 }, { y: -0.88 }));
    return [rake];
  },
  mallet: palette => {
    const mallet = pole(palette, 0.32, -0.3);
    mallet.add(box(palette.of(IRON), { width: 0.1, height: 0.1, depth: 0.18 }, { y: -0.3 }));
    return [mallet];
  },
};

/** The parts of a villager's tool, to hang in their right hand (none for empty hands). */
export function toolParts(palette: Palette, tool: VillagerTool): THREE.Object3D[] {
  return tool === "none" ? [] : TOOLS[tool](palette);
}
