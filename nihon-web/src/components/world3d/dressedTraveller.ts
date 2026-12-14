// The learner's traveller in 3D, on every island: the KayKit rogue dressed as they chose in the wardrobe. Its clothes
// are plain (undyed), its own outfit, or a kimono (its tunic and leather in the kimono's colour with a white crossed
// collar, and a long robe, wide sleeves and an obi built over it); its skin and hair are repainted; and its hat and
// what it carries (shared with the Japanese villagers' builders) hang from its bones.
import * as THREE from "three";
import { PERSON_TILES_PER_UNIT } from "../../data/world/islandModelArt.ts";
import type { ModelPlacement } from "../../lib/world/islandModels.ts";
import { HAIR_COLOURS, OUTFITS, SASHES, SKIN_TONES } from "../../lib/travellerLook.ts";
import type { TravellerLook } from "../../lib/travellerLook.ts";
import { Palette } from "./japanese/shapes.ts";
import { carriedBy, headwearOf, sphere } from "./japanese/people.ts";
import type { HeadFit } from "./japanese/people.ts";
import type { ModelMaker } from "./models.ts";
import type { IslandWalker } from "./walkers.ts";

/** The rogue's texture is a grid of colour swatches, each a top-to-bottom shade of one colour. */
const SWATCH_COLUMNS = 8;
const SWATCH_ROWS = 4;
type Swatch = { column: number; row: number };

/** Which of the rogue's swatches each part of it uses (found from which swatch each of its meshes uses). */
const ROGUE_SWATCHES = {
  skin: [{ column: 0, row: 0 }],
  hair: [{ column: 1, row: 0 }],
  tunic: [{ column: 0, row: 1 }],
  /** The scarf at the neck and the cuffs. */
  trim: [{ column: 1, row: 1 }],
  /** The shoulder pads, laces, belt, pouch, bracers and hem. */
  leather: [{ column: 5, row: 0 }, { column: 6, row: 0 }, { column: 7, row: 2 }, { column: 7, row: 1 }],
} as const satisfies Record<string, readonly Swatch[]>;
type RoguePart = keyof typeof ROGUE_SWATCHES;

/** Plain clothes: an undyed linen tunic with brown trim. */
const PLAIN_TUNIC = "#cdbb98";
const PLAIN_TRIM = "#8b7355";
/** The kimono's collar, crossed at the neck where the rogue's scarf is; and its leather, a shade darker than the kimono. */
const KIMONO_COLLAR = "#f4efe4";
const KIMONO_SHADE = 0.8;
/** The rogue's cape, hidden unless it wears its own outfit. */
const CAPE_MESH = "Rogue_Cape";
const HIPS_BONE = THREE.PropertyBinding.sanitizeNodeName("hips");
/** The kimono's robe from the belt to the ankles, and the obi over the belt and pouch, in the model's units. */
const ROBE = { top: 0.47, bottom: 0.53, height: 0.46, middleY: 0.24 } as const;
const OBI = { radius: 0.5, height: 0.27, middleY: 0.58 } as const;
/** A kimono's wide sleeve, hanging from the forearm, in the model's units. */
const SLEEVE = { width: 0.22, depth: 0.44, length: 0.6, droop: 0.1, outward: 0.14, flare: 0.12 } as const;

/** A kimono sleeve: a soft, rounded pocket of cloth, thin across and deep front to back, flaring a little from the arm. */
function sleeveShape(material: THREE.Material, side: number): THREE.Mesh {
  const radius = SLEEVE.depth / 2;
  const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(radius, SLEEVE.length - SLEEVE.depth, 4, 10), material);
  sleeve.scale.x = SLEEVE.width / SLEEVE.depth;
  sleeve.rotation.z = side * SLEEVE.flare;
  return sleeve;
}
const ARM_BONES = [["lowerarm.r", "wrist.r"], ["lowerarm.l", "wrist.l"]].map(pair => pair.map(name => THREE.PropertyBinding.sanitizeNodeName(name)));
/** Rosy cheeks on the rogue's face, in the model's units. */
const CHEEK = { radius: 0.07, x: 0.27, y: 1.47, z: 0.5 } as const;
const ROSY = "#f08f8f";

/** The rogue's bones the hat and the carried things hang from (as three.js names them: without the dots). */
const HEAD_BONE = THREE.PropertyBinding.sanitizeNodeName("head");
const HAND_BONE = THREE.PropertyBinding.sanitizeNodeName("handslot.r");
const BACK_BONE = THREE.PropertyBinding.sanitizeNodeName("chest");
/** Where on the rogue, in the model's own units, the head's middle and the back's middle are; and the head's size. */
const ROGUE_HEAD_MIDDLE = new THREE.Vector3(0, 1.62, 0);
const ROGUE_BACK_MIDDLE = new THREE.Vector3(0, 1.1, -0.1);
/** How a hat fits the rogue's big head and hair (in tiles): a straw hat comes down to the forehead with the head inside. */
const ROGUE_HEAD: HeadFit = { radius: 0.53 * PERSON_TILES_PER_UNIT, brimRadius: 0.88 * PERSON_TILES_PER_UNIT, brim: 0.22 * PERSON_TILES_PER_UNIT, crown: 0.95 * PERSON_TILES_PER_UNIT };
/** How much bigger the carried things are in the rogue's hand than in the small Japanese traveller's. */
const ROGUE_HAND_SCALE = 1.3;
/** How far (in radians) what the rogue holds leans out, away from its face: it holds it in the hand on the other
 *  side from the Japanese traveller, so its lean is turned the other way. */
const ROGUE_HAND_LEAN = 0.45;

/** The colour each part of the rogue is repainted in; a part its own outfit keeps as it is isn't listed. */
function coloursOf(look: TravellerLook): Partial<Record<RoguePart, string>> {
  const body = { skin: SKIN_TONES[look.skin].colour, hair: HAIR_COLOURS[look.hair].colour };
  if (look.clothes === "rogue") return body;
  if (look.clothes === "kimono") {
    const kimono = OUTFITS[look.outfit].colour;
    return { ...body, tunic: kimono, trim: KIMONO_COLLAR, leather: `#${new THREE.Color(kimono).multiplyScalar(KIMONO_SHADE).getHexString()}` };
  }
  return { ...body, tunic: PLAIN_TUNIC, trim: PLAIN_TRIM };
}

const lightness = (red: number, green: number, blue: number) => 0.299 * red + 0.587 * green + 0.114 * blue;

/** Repaints one swatch in `colour`, keeping its shading: each pixel is as much lighter or darker than the new colour
 *  as it was than the swatch's middle. */
function repaint(context: CanvasRenderingContext2D, swatch: Swatch, colour: THREE.Color) {
  const width = context.canvas.width / SWATCH_COLUMNS, height = context.canvas.height / SWATCH_ROWS;
  const image = context.getImageData(swatch.column * width, swatch.row * height, width, height);
  const middle = 4 * (Math.floor(height / 2) * width + Math.floor(width / 2));
  const middleLightness = Math.max(1, lightness(image.data[middle], image.data[middle + 1], image.data[middle + 2]));
  const target = colour.clone().convertLinearToSRGB();
  for (let at = 0; at < image.data.length; at += 4) {
    const shade = lightness(image.data[at], image.data[at + 1], image.data[at + 2]) / middleLightness;
    image.data[at] = Math.min(255, target.r * 255 * shade);
    image.data[at + 1] = Math.min(255, target.g * 255 * shade);
    image.data[at + 2] = Math.min(255, target.b * 255 * shade);
  }
  context.putImageData(image, swatch.column * width, swatch.row * height);
}

/** A copy of the rogue's texture in the look's colours. */
function repaintedTexture(original: THREE.Texture, look: TravellerLook): THREE.Texture {
  // A loaded glTF texture's image is drawable (an ImageBitmap or an image element).
  const image = original.image as CanvasImageSource & { width: number; height: number };
  const canvas = document.createElement("canvas");
  canvas.width = image.width;
  canvas.height = image.height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return original;
  context.drawImage(image, 0, 0);
  const colours = coloursOf(look);
  for (const [part, swatches] of Object.entries(ROGUE_SWATCHES)) {
    // Object.entries loses the key type; the keys are ROGUE_SWATCHES's own.
    const colour = colours[part as RoguePart];
    if (colour) for (const swatch of swatches) repaint(context, swatch, new THREE.Color(colour));
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.flipY = original.flipY;
  texture.colorSpace = original.colorSpace;
  texture.magFilter = original.magFilter;
  texture.minFilter = original.minFilter;
  return texture;
}

/** Hangs `parts` from `bone`, upright at `at` (in the model's units) in the pose the model is in now, `scale` model
 *  units to their tile; from then on they move with the bone. */
function hangFrom(root: THREE.Object3D, bone: THREE.Object3D, parts: THREE.Object3D[], at: THREE.Vector3, scale: number) {
  if (!parts.length) return;
  root.updateMatrixWorld(true);
  const inModel = new THREE.Group().add(...parts);
  inModel.position.copy(at);
  inModel.scale.setScalar(scale);
  inModel.updateMatrix();
  // The model's space into the bone's, as the model stands now.
  inModel.applyMatrix4(bone.matrixWorld.clone().invert().multiply(root.matrixWorld));
  bone.add(inModel);
}

/** Repaints the rogue's texture in the look's colours, on a copy of each of its materials. */
function repaintMeshes(root: THREE.Object3D, look: TravellerLook) {
  const repainted = new Map<THREE.Texture, THREE.Texture>();
  root.traverse(child => {
    if (!(child instanceof THREE.Mesh) || !(child.material instanceof THREE.MeshStandardMaterial) || !child.material.map) return;
    const map = child.material.map;
    if (!repainted.has(map)) repainted.set(map, repaintedTexture(map, look));
    child.material = child.material.clone();
    child.material.map = repainted.get(map) ?? map;
  });
}

/** The kimono's robe and obi, in the model's units. */
function kimonoParts(palette: Palette, look: TravellerLook): THREE.Object3D[] {
  const robe = new THREE.Mesh(new THREE.CylinderGeometry(ROBE.top, ROBE.bottom, ROBE.height, 12), palette.of(OUTFITS[look.outfit].colour));
  robe.position.y = ROBE.middleY;
  const obi = new THREE.Mesh(new THREE.CylinderGeometry(OBI.radius, OBI.radius, OBI.height, 12), palette.of(SASHES[look.sash].colour));
  obi.position.y = OBI.middleY;
  return [robe, obi];
}

/** Rosy cheeks on the face, in the model's units. */
function rosyCheeks(palette: Palette): THREE.Object3D[] {
  return [-1, 1].map(side => {
    const cheek = sphere(palette.of(ROSY), CHEEK.radius, { x: side * CHEEK.x, y: CHEEK.y, z: CHEEK.z }, 1);
    cheek.scale.set(1, 0.6, 0.35);
    return cheek;
  });
}

/** What is placed in the rest pose it was measured in: the cape (only with the rogue's own outfit), the kimono's robe
 *  and obi, the cheeks, the hat, and what is carried on the back. */
function wearOnBody(root: THREE.Object3D, look: TravellerLook, palette: Palette) {
  const bone = (name: string) => root.getObjectByName(name);
  const cape = bone(CAPE_MESH), hips = bone(HIPS_BONE), head = bone(HEAD_BONE), back = bone(BACK_BONE);
  if (cape) cape.visible = look.clothes === "rogue";
  if (hips && look.clothes === "kimono") hangFrom(root, hips, kimonoParts(palette, look), new THREE.Vector3(), 1);
  if (head && look.cheeks === "rosy") hangFrom(root, head, rosyCheeks(palette), new THREE.Vector3(), 1);
  if (head) hangFrom(root, head, headwearOf(palette, look, ROGUE_HEAD), ROGUE_HEAD_MIDDLE, 1 / PERSON_TILES_PER_UNIT);
  if (back) hangFrom(root, back, carriedBy(palette, look).back, ROGUE_BACK_MIDDLE, 1 / PERSON_TILES_PER_UNIT);
}

const inModel = (root: THREE.Object3D, bone: THREE.Object3D) => root.worldToLocal(bone.getWorldPosition(new THREE.Vector3()));

/** A wide kimono sleeve on each forearm, hanging straight down from it as the arms hang. */
function wearSleeves(root: THREE.Object3D, look: TravellerLook, palette: Palette) {
  for (const [elbowName, wristName] of ARM_BONES) {
    const elbow = root.getObjectByName(elbowName), wrist = root.getObjectByName(wristName);
    if (!elbow || !wrist) continue;
    const middle = inModel(root, elbow).lerp(inModel(root, wrist), 0.5);
    // Out from the body's side and drooping below the arm, so it hangs clear of the obi.
    middle.add(new THREE.Vector3(Math.sign(middle.x) * SLEEVE.outward, -SLEEVE.droop, 0));
    const sleeve = sleeveShape(palette.of(OUTFITS[look.outfit].colour), Math.sign(middle.x));
    hangFrom(root, elbow, [sleeve], middle, 1);
  }
}

/** What is placed in the standing pose (the rest pose holds the arms out): the kimono's sleeves, and what is held,
 *  upright in the hand when the arms hang. */
function wearOnArms(person: IslandWalker, look: TravellerLook, palette: Palette) {
  const root = person.root;
  const hand = root.getObjectByName(HAND_BONE);
  const held = carriedBy(palette, look).hand;
  person.update(0);
  root.updateMatrixWorld(true);
  if (look.clothes === "kimono") wearSleeves(root, look, palette);
  if (!hand || !held.length) return;
  const leaningOut = new THREE.Group().add(...held);
  leaningOut.rotation.z = ROGUE_HAND_LEAN;
  hangFrom(root, hand, [leaningOut], inModel(root, hand), ROGUE_HAND_SCALE / PERSON_TILES_PER_UNIT);
}

/** Dresses the rogue as `look`. */
function dressRogue(person: IslandWalker, look: TravellerLook, palette: Palette) {
  repaintMeshes(person.root, look);
  wearOnBody(person.root, look, palette);
  wearOnArms(person, look, palette);
}

/** Makes what `maker` makes, with the traveller (`travellerModel`, the rogue) dressed as the learner's `look`. */
export class DressedTravellerMaker implements ModelMaker {
  private readonly maker: ModelMaker;
  private readonly travellerModel: string;
  private readonly look: TravellerLook;
  private readonly palette = new Palette();

  constructor(maker: ModelMaker, travellerModel: string, look: TravellerLook) {
    this.maker = maker;
    this.travellerModel = travellerModel;
    this.look = look;
  }

  standModel(placement: ModelPlacement): Promise<THREE.Object3D> {
    return this.maker.standModel(placement);
  }

  async makePerson(model: string): Promise<IslandWalker> {
    const person = await this.maker.makePerson(model);
    if (model === this.travellerModel) dressRogue(person, this.look, this.palette);
    return person;
  }
}
