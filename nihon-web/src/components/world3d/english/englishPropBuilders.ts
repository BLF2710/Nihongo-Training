// The English village's small pieces, built in code in the same flat low-poly style as the Japanese islands' (and
// sized against the KayKit people, about a tile and a half tall): an iron lamp post, a shop's hanging sign on its
// bracket, a white picket fence, a clipped hedge, a flower bed, a bench, the maypole, and market stalls under striped
// awnings. Each is built facing south on its ground, centred on the origin, its base at y = 0.
import * as THREE from "three";
import type { EnglishPropKind } from "../../../lib/world/englishProps.ts";
import { Palette, box, glowing, placed, post } from "../japanese/shapes.ts";
import type { PropGround } from "../japanese/shapes.ts";

const IRON = "#2d2a2a";
const OAK = "#6b4a2f";
const DARK_OAK = "#4a3222";
const WHITE_PAINT = "#f4efe4";
const HEDGE_GREEN = "#3f7a3a";
const SOIL = "#5c4330";
const LAMP_GLOW = "#ffd27a";
/** The flowers of a bed, in turn along it. */
const FLOWER_COLOURS = ["#e0475b", "#f2c14e", "#f7f3ea", "#9a6fd1", "#f08bb1"] as const;

/** A board's sign painted in gold on dark green, as an English pub's or shop's is. */
const SIGN_BOARD = "#24402f";
const SIGN_INK = "#e9c46a";
const SIGN_HEIGHT = 0.5;
/** How wide the board is for each letter of its words, and at least, in tiles. */
const SIGN_WIDTH_PER_LETTER = 0.13;
const SIGN_MIN_WIDTH = 1.1;
/** Canvas pixels to a tile of board, so the words stay sharp up close. */
const SIGN_PIXELS_PER_TILE = 256;
const SIGN_FONT = `700 ${Math.round(SIGN_HEIGHT * SIGN_PIXELS_PER_TILE * 0.5)}px "Cinzel", Georgia, "Times New Roman", serif`;

type StallLook = { awning: string; stripe: string; goods: readonly string[] };
const STALL_LOOKS: Readonly<Record<"stall-apples" | "stall-bread" | "stall-cloth", StallLook>> = {
  "stall-apples": { awning: "#c0392b", stripe: "#f4efe4", goods: ["#d63a2f", "#8fbf3a", "#d63a2f", "#e8b33a"] },
  "stall-bread": { awning: "#2f6fae", stripe: "#f4efe4", goods: ["#c98b48", "#e0b070", "#a86a32", "#d9a35f"] },
  "stall-cloth": { awning: "#3c8a5a", stripe: "#f2d06b", goods: ["#7b4fa0", "#c94d6d", "#2f6fae", "#e8b33a"] },
};

/** The sign's words painted on its board; null where there's no canvas to paint with (the board stays plain). */
function paintedSign(words: string, width: number): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * SIGN_PIXELS_PER_TILE);
  canvas.height = Math.round(SIGN_HEIGHT * SIGN_PIXELS_PER_TILE);
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.fillStyle = SIGN_BOARD;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = SIGN_INK;
  context.lineWidth = canvas.height * 0.05;
  context.strokeRect(canvas.height * 0.08, canvas.height * 0.08, canvas.width - canvas.height * 0.16, canvas.height * 0.84);
  context.fillStyle = SIGN_INK;
  context.font = SIGN_FONT;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(words, canvas.width / 2, canvas.height / 2, canvas.width * 0.88);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/** A tall iron post with a lantern on top, lit warm. */
function lampPost(palette: Palette): THREE.Group {
  const iron = palette.of(IRON);
  return new THREE.Group().add(
    box(iron, { width: 0.3, height: 0.12, depth: 0.3 }),
    post(iron, 0.05, 2.3, { x: 0, z: 0 }),
    box(iron, { width: 0.32, height: 0.05, depth: 0.32 }, { y: 2.3 }),
    box(glowing(LAMP_GLOW, 0.9), { width: 0.24, height: 0.3, depth: 0.24 }, { y: 2.35 }),
    placed(new THREE.ConeGeometry(0.24, 0.18, 4).rotateY(Math.PI / 4), iron, { y: 2.74 }),
  );
}

/** A post with a bracket reaching over the street and a board hanging from it, the shop's name painted on. */
function hangingSign(palette: Palette, words: string): THREE.Group {
  const oak = palette.of(DARK_OAK);
  const iron = palette.of(IRON);
  const width = Math.max(SIGN_MIN_WIDTH, [...words].length * SIGN_WIDTH_PER_LETTER);
  const painted = paintedSign(words, width);
  const face = painted ? new THREE.MeshStandardMaterial({ map: painted, roughness: 0.9 }) : palette.of(SIGN_BOARD);
  const reach = width / 2 + 0.15;
  const boardMiddle = 1.75;
  return new THREE.Group().add(
    post(oak, 0.07, 2.4, { x: -reach, z: 0 }),
    box(oak, { width: reach + 0.2, height: 0.08, depth: 0.08 }, { x: -reach / 2, y: 2.3 }),
    post(iron, 0.015, 0.2, { x: -width / 2 + 0.1, z: 0, y: 2.1 }), post(iron, 0.015, 0.2, { x: width / 2 - 0.1, z: 0, y: 2.1 }),
    box(oak, { width: width + 0.08, height: SIGN_HEIGHT + 0.08, depth: 0.06 }, { y: boardMiddle - SIGN_HEIGHT / 2 - 0.04 }),
    placed(new THREE.PlaneGeometry(width, SIGN_HEIGHT), face, { y: boardMiddle, z: 0.032 }),
    placed(new THREE.PlaneGeometry(width, SIGN_HEIGHT).rotateY(Math.PI), face, { y: boardMiddle, z: -0.032 }),
  );
}

/** White pickets along the ground's width, on two rails. */
function picketFence(palette: Palette, { width }: PropGround): THREE.Group {
  const paint = palette.of(WHITE_PAINT);
  const fence = new THREE.Group().add(
    box(paint, { width, height: 0.05, depth: 0.04 }, { y: 0.18 }), box(paint, { width, height: 0.05, depth: 0.04 }, { y: 0.42 }));
  const pickets = Math.round(width / 0.22);
  for (let i = 0; i < pickets; i += 1) {
    const x = -width / 2 + (i + 0.5) * (width / pickets);
    fence.add(box(paint, { width: 0.08, height: 0.55, depth: 0.05 }, { x }),
      placed(new THREE.ConeGeometry(0.057, 0.08, 4).rotateY(Math.PI / 4), paint, { x, y: 0.59 }));
  }
  return fence;
}

/** A clipped hedge filling the ground's width, a little rounded along the top. */
function hedge(palette: Palette, { width }: PropGround): THREE.Group {
  const leaves = palette.of(HEDGE_GREEN);
  return new THREE.Group().add(
    box(leaves, { width: width - 0.05, height: 0.7, depth: 0.7 }),
    placed(new THREE.CylinderGeometry(0.35, 0.35, width - 0.05, 8).rotateZ(Math.PI / 2), leaves, { y: 0.7 }),
  );
}

/** A bed of soil edged in wood along the ground's width, flowers of every colour in turn along it. */
function flowerBed(palette: Palette, { width }: PropGround): THREE.Group {
  const bed = new THREE.Group().add(box(palette.of(OAK), { width, height: 0.12, depth: 0.75 }), box(palette.of(SOIL), { width: width - 0.08, height: 0.14, depth: 0.67 }));
  const stem = palette.of(HEDGE_GREEN);
  const across = Math.round(width / 0.3);
  for (let i = 0; i < across; i += 1) for (const z of [-0.17, 0.17]) {
    const x = -width / 2 + (i + 0.5) * (width / across) + (z > 0 ? 0.07 : 0);
    const colour = FLOWER_COLOURS[(i + (z > 0 ? 2 : 0)) % FLOWER_COLOURS.length];
    bed.add(post(stem, 0.015, 0.22, { x, z, y: 0.12 }), placed(new THREE.IcosahedronGeometry(0.075, 0), palette.of(colour), { x, y: 0.36, z }));
  }
  return bed;
}

/** A wooden bench for two, with a back. */
function bench(palette: Palette, { width }: PropGround): THREE.Group {
  const oak = palette.of(OAK);
  const iron = palette.of(IRON);
  const seat = width * 0.75;
  return new THREE.Group().add(
    box(oak, { width: seat, height: 0.06, depth: 0.35 }, { y: 0.3 }),
    box(oak, { width: seat, height: 0.28, depth: 0.05 }, { y: 0.42, z: -0.17 }),
    ...[-seat / 2 + 0.08, seat / 2 - 0.08].flatMap(x => [box(iron, { width: 0.05, height: 0.3, depth: 0.35 }, { x }), box(iron, { width: 0.05, height: 0.42, depth: 0.05 }, { x, y: 0.3, z: -0.17 })]),
  );
}

/** The maypole: a tall white pole crowned with flowers, ribbons of every colour falling from the top. */
function maypole(palette: Palette): THREE.Group {
  const height = 3.6;
  const pole = new THREE.Group().add(
    post(palette.of(WHITE_PAINT), 0.07, height, { x: 0, z: 0 }),
    placed(new THREE.TorusGeometry(0.2, 0.07, 6, 10).rotateX(Math.PI / 2), palette.of(HEDGE_GREEN), { y: height - 0.05 }),
  );
  FLOWER_COLOURS.forEach((colour, i) => {
    const angle = (i / FLOWER_COLOURS.length) * Math.PI * 2;
    const reach = 1.1;
    // From the top of the pole down to the grass, a little way out, where a dancer would hold it.
    const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.02, Math.hypot(reach, height - 0.3)), palette.of(colour));
    ribbon.position.set(Math.cos(angle) * reach / 2, (height + 0.3) / 2, Math.sin(angle) * reach / 2);
    ribbon.lookAt(new THREE.Vector3(0, height, 0));
    pole.add(ribbon, placed(new THREE.IcosahedronGeometry(0.07, 0), palette.of(colour), { x: Math.cos(angle) * 0.22, y: height + 0.03, z: Math.sin(angle) * 0.22 }));
  });
  return pole;
}

/** A market stall: a counter of goods under an awning in two colours, on four posts. */
function stall(palette: Palette, { width, depth }: PropGround, look: StallLook): THREE.Group {
  const oak = palette.of(OAK);
  const across = width - 0.4;
  const deep = depth - 0.5;
  const stallParts = new THREE.Group().add(box(oak, { width: across, height: 0.75, depth: deep * 0.55 }, { z: deep * 0.15 }));
  for (const x of [-across / 2, across / 2]) for (const z of [-deep / 2, deep / 2]) stallParts.add(post(oak, 0.05, 1.9, { x, z }));
  const stripes = 6;
  for (let i = 0; i < stripes; i += 1) {
    const strip = box(palette.of(i % 2 === 0 ? look.awning : look.stripe), { width: across / stripes + 0.01, height: 0.06, depth: deep + 0.5 }, { x: -across / 2 + (i + 0.5) * (across / stripes), y: 1.95 });
    strip.rotation.x = -0.18;
    stallParts.add(strip, box(palette.of(i % 2 === 0 ? look.awning : look.stripe), { width: across / stripes + 0.01, height: 0.22, depth: 0.04 }, { x: strip.position.x, y: 1.7, z: deep / 2 + 0.28 }));
  }
  look.goods.forEach((colour, i) => {
    const x = -across / 2 + 0.3 + i * ((across - 0.6) / (look.goods.length - 1));
    stallParts.add(placed(new THREE.IcosahedronGeometry(0.16, 0), palette.of(colour), { x, y: 0.88, z: deep * 0.15 }),
      placed(new THREE.IcosahedronGeometry(0.13, 0), palette.of(colour), { x: x + 0.15, y: 0.85, z: deep * 0.15 + 0.12 }));
  });
  return stallParts;
}

/** What a piece is built from: the palette, its ground as it faces, and (for a hanging sign) its words. */
type EnglishPropBuilder = (palette: Palette, ground: PropGround, sign: string) => THREE.Group;

/** How each piece is built. A new piece is a new entry here (and its kind in lib/world/englishProps). */
export const ENGLISH_PROP_BUILDERS: Readonly<Record<EnglishPropKind, EnglishPropBuilder>> = {
  "lamp-post": palette => lampPost(palette),
  "hanging-sign": (palette, _ground, sign) => hangingSign(palette, sign),
  "picket-fence": picketFence,
  hedge,
  "flower-bed": flowerBed,
  bench,
  maypole: palette => maypole(palette),
  "stall-apples": (palette, ground) => stall(palette, ground, STALL_LOOKS["stall-apples"]),
  "stall-bread": (palette, ground) => stall(palette, ground, STALL_LOOKS["stall-bread"]),
  "stall-cloth": (palette, ground) => stall(palette, ground, STALL_LOOKS["stall-cloth"]),
};
