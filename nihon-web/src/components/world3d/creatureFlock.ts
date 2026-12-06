// The small creatures of an island, drawn cheaply: each kind is one instanced mesh, of a shape baked from a few
// coloured parts (its wings, if it flaps them, two more) or, for the farm animals, of a model (Quaternius's Farm
// Animals Pack, baked by scripts/world-models), so a dozen sparrows or a herd of cows cost what one does. They cast
// no shadows. Where they are and how they move comes from lib/world/creatures.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { Vector } from "../../lib/errands/movement.ts";
import { creaturesAt } from "../../lib/world/creatures.ts";
import type { Creature, CreatureKind, CreaturePose, CreatureSpot } from "../../lib/world/creatures.ts";

type Triple = readonly [number, number, number];
/** One coloured piece of a creature's shape, where it sits (in tiles, the creature facing south). */
type Part = { geometry: THREE.BufferGeometry; colour: string; at: Triple; scale?: Triple; turn?: Triple };
/** A right wing hinged at `shoulder` (the left is the same, turned round), raised `raised` radians at the top of a
 *  flap and `lowered` at the bottom. `isTinted` wings take each creature's own colour from `tints`. */
type Wings = { part: Part; shoulder: Triple; raised: number; lowered: number; tints?: readonly string[] };
/** How a kind looks: its body, its wings, and how far it tips forward at `lean` 1 (pecking, grazing). The sleeping
 *  cat instead swells with its breath. */
type Look = { body: readonly Part[] | ModelBody; wings?: Wings; leanTip: number; breathes?: boolean };
/** A body that is a prepared model, grown or shrunk to `length` tiles from nose to tail. */
type ModelBody = { model: string; length: number };
/** Loads a prepared model's shape: one geometry, coloured by its vertices. */
export type ShapeLoader = (model: string) => Promise<THREE.BufferGeometry>;

const isModelBody = (body: Look["body"]): body is ModelBody => "model" in body;

const sphere = (radius: number, detail = 1) => new THREE.IcosahedronGeometry(radius, detail);
const block = (width: number, height: number, depth: number) => new THREE.BoxGeometry(width, height, depth);
const cone = (radius: number, height: number) => new THREE.ConeGeometry(radius, height, 5);
const rod = (radius: number, height: number) => new THREE.CylinderGeometry(radius, radius, height, 5);

/** A wing reaching east from its hinge. */
const wing = (width: number, depth: number, colour: string): Part =>
  ({ geometry: block(width, 0.01, depth).translate(width / 2, 0, 0), colour, at: [0, 0, 0] });

function songbird(colours: { back: string; belly: string; beak: string; wing: string }): Look {
  return {
    body: [
      { geometry: sphere(0.08), colour: colours.back, at: [0, 0.1, 0], scale: [1, 0.85, 1.35] },
      { geometry: sphere(0.065), colour: colours.belly, at: [0, 0.085, 0.02] },
      { geometry: sphere(0.055), colour: colours.back, at: [0, 0.16, 0.08] },
      { geometry: cone(0.016, 0.045), colour: colours.beak, at: [0, 0.155, 0.14], turn: [Math.PI / 2, 0, 0] },
      { geometry: block(0.06, 0.012, 0.09), colour: colours.wing, at: [0, 0.12, -0.12], turn: [0.35, 0, 0] },
      { geometry: sphere(0.011, 0), colour: "#1d1a18", at: [0.035, 0.175, 0.115] },
      { geometry: sphere(0.011, 0), colour: "#1d1a18", at: [-0.035, 0.175, 0.115] },
    ],
    wings: { part: wing(0.11, 0.07, colours.wing), shoulder: [0.055, 0.12, 0], raised: 1.2, lowered: -0.15 },
    leanTip: 0.5,
  };
}

const LOOKS: Readonly<Record<CreatureKind, Look>> = {
  sparrow: songbird({ back: "#8a5a36", belly: "#efe3cc", beak: "#4a3426", wing: "#6b4428" }),
  crow: songbird({ back: "#2a2a30", belly: "#34343c", beak: "#3d3d42", wing: "#1f1f25" }),
  chicken: {
    body: [
      { geometry: sphere(0.13), colour: "#f7f3ea", at: [0, 0.2, 0], scale: [1, 0.95, 1.2] },
      { geometry: sphere(0.07), colour: "#f7f3ea", at: [0, 0.33, 0.1] },
      { geometry: block(0.022, 0.05, 0.07), colour: "#d8342b", at: [0, 0.41, 0.1] },
      { geometry: cone(0.02, 0.05), colour: "#e8b030", at: [0, 0.32, 0.18], turn: [Math.PI / 2, 0, 0] },
      { geometry: block(0.05, 0.11, 0.08), colour: "#ece6da", at: [0, 0.28, -0.14], turn: [-0.4, 0, 0] },
      { geometry: rod(0.014, 0.1), colour: "#e8b030", at: [0.045, 0.05, 0] },
      { geometry: rod(0.014, 0.1), colour: "#e8b030", at: [-0.045, 0.05, 0] },
      { geometry: sphere(0.012, 0), colour: "#1d1a18", at: [0.045, 0.35, 0.15] },
      { geometry: sphere(0.012, 0), colour: "#1d1a18", at: [-0.045, 0.35, 0.15] },
    ],
    leanTip: 0.45,
  },
  sheep: { body: { model: "animal_sheep", length: 1.1 }, leanTip: 0.2 },
  cow: { body: { model: "animal_cow", length: 1.75 }, leanTip: 0.15 },
  pig: { body: { model: "animal_pig", length: 1.05 }, leanTip: 0.2 },
  horse: { body: { model: "animal_horse", length: 1.85 }, leanTip: 0.15 },
  butterfly: {
    body: [{ geometry: rod(0.01, 0.09), colour: "#2a2420", at: [0, 0, 0], turn: [Math.PI / 2, 0, 0] }],
    wings: {
      part: { geometry: new THREE.PlaneGeometry(0.11, 0.1).rotateX(-Math.PI / 2).translate(0.055, 0, 0), colour: "#ffffff", at: [0, 0, 0] },
      shoulder: [0.008, 0, 0], raised: 1.25, lowered: -0.2, tints: ["#f5a03a", "#f6e27a", "#ffffff", "#8fb8e8"],
    },
    leanTip: 0,
  },
  dragonfly: {
    body: [
      { geometry: rod(0.013, 0.24), colour: "#2f8f88", at: [0, 0, -0.03], turn: [Math.PI / 2, 0, 0] },
      { geometry: sphere(0.025), colour: "#2f6f8f", at: [0, 0, 0.1] },
    ],
    wings: {
      part: { geometry: new THREE.PlaneGeometry(0.15, 0.04).rotateX(-Math.PI / 2).translate(0.075, 0, 0), colour: "#dfeff2", at: [0, 0, 0] },
      shoulder: [0.01, 0.01, 0.04], raised: 0.35, lowered: -0.2,
    },
    leanTip: 0,
  },
  cat: {
    body: [
      { geometry: sphere(0.17), colour: "#e0904a", at: [0, 0.09, 0], scale: [1.25, 0.55, 1] },
      { geometry: sphere(0.1), colour: "#e0904a", at: [0.16, 0.12, 0.09] },
      { geometry: cone(0.04, 0.08), colour: "#c9733a", at: [0.2, 0.22, 0.07], turn: [0, 0, -0.3] },
      { geometry: cone(0.04, 0.08), colour: "#c9733a", at: [0.12, 0.22, 0.1], turn: [0, 0, 0.3] },
      { geometry: new THREE.TorusGeometry(0.17, 0.035, 5, 10, Math.PI * 0.9).rotateX(Math.PI / 2), colour: "#c9733a", at: [0, 0.05, 0] },
      { geometry: sphere(0.07), colour: "#fbf7ef", at: [0.18, 0.08, 0.16], scale: [1, 0.6, 0.8] },
    ],
    leanTip: 0,
    breathes: true,
  },
};

/** How much the sleeping cat swells with a full breath. */
const BREATH = 0.06;

/** A shape baked from its parts, each painted its colour, as one geometry. */
function baked(parts: readonly Part[]): THREE.BufferGeometry {
  const matrix = new THREE.Matrix4(), turn = new THREE.Quaternion(), colour = new THREE.Color();
  return mergeGeometries(parts.map(({ geometry, colour: paint, at, scale = [1, 1, 1], turn: angles = [0, 0, 0] }) => {
    const piece = geometry.toNonIndexed();
    piece.applyMatrix4(matrix.compose(new THREE.Vector3(...at), turn.setFromEuler(new THREE.Euler(...angles)), new THREE.Vector3(...scale)));
    colour.set(paint);
    piece.setAttribute("color", new THREE.Float32BufferAttribute(Array.from({ length: piece.attributes.position.count }, () => [colour.r, colour.g, colour.b]).flat(), 3));
    return piece;
  }));
}

/** Creatures of one kind and their meshes: a body each, and a right and left wing each if they have wings. */
type Herd = { look: Look; creatures: readonly Creature[]; body: THREE.InstancedMesh; wings: readonly [THREE.InstancedMesh, THREE.InstancedMesh] | null };

function instanced(geometry: THREE.BufferGeometry, material: THREE.Material, count: number): THREE.InstancedMesh {
  const mesh = new THREE.InstancedMesh(geometry, material, count);
  // Its creatures roam about; working out their bounds each frame would cost more than drawing the few of them.
  mesh.frustumCulled = false;
  return mesh;
}

export class CreatureFlock {
  readonly group = new THREE.Group();
  private readonly herds: Herd[];
  private readonly base = new THREE.Matrix4();
  private readonly part = new THREE.Matrix4();
  private readonly hidden = new THREE.Matrix4().makeScale(0, 0, 0);
  private readonly turn = new THREE.Quaternion();
  private readonly euler = new THREE.Euler(0, 0, 0, "YXZ");
  private readonly at = new THREE.Vector3();
  private readonly size = new THREE.Vector3();

  /** `random` scatters them (Math.random in the browser). */
  constructor(spots: readonly CreatureSpot[], random: () => number) {
    const bodyMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.85 });
    const wingMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.8, side: THREE.DoubleSide });
    const kinds = [...new Set(spots.map(spot => spot.kind))];
    this.herds = kinds.map(kind => {
      const look = LOOKS[kind];
      const creatures = spots.filter(spot => spot.kind === kind).flatMap(spot => creaturesAt(spot, random));
      const body = instanced(isModelBody(look.body) ? new THREE.BufferGeometry() : baked(look.body), bodyMaterial, creatures.length);
      // A model's shape comes when it's loaded (loadModels); until then there's nothing to draw.
      body.visible = !isModelBody(look.body);
      const wings = look.wings ? this.wingsFor(look.wings, wingMaterial, creatures.length, random) : null;
      this.group.add(body, ...(wings ?? []));
      return { look, creatures, body, wings };
    });
  }

  /** Gives the creatures drawn from models their shapes, each grown to its length, nose to tail. */
  async loadModels(loadShape: ShapeLoader): Promise<void> {
    await Promise.all(this.herds.map(async ({ look, body }) => {
      if (!isModelBody(look.body)) return;
      const shape = await loadShape(look.body.model);
      shape.computeBoundingBox();
      const box = shape.boundingBox ?? new THREE.Box3();
      const length = box.max.z - box.min.z;
      if (length > 0) shape.scale(look.body.length / length, look.body.length / length, look.body.length / length);
      body.geometry.dispose();
      body.geometry = shape;
      body.visible = true;
    }));
  }

  /** Lets them live on for `seconds`, the traveller at `traveller`. */
  update(seconds: number, traveller: Vector): void {
    for (const herd of this.herds) {
      herd.creatures.forEach((creature, index) => this.place(herd, index, creature.update(seconds, traveller)));
      herd.body.instanceMatrix.needsUpdate = true;
      for (const wing of herd.wings ?? []) wing.instanceMatrix.needsUpdate = true;
    }
  }

  private wingsFor(wings: Wings, material: THREE.Material, count: number, random: () => number): readonly [THREE.InstancedMesh, THREE.InstancedMesh] {
    const geometry = baked([wings.part]);
    const pair = [instanced(geometry, material, count), instanced(geometry, material, count)] as const;
    const tints = wings.tints;
    if (tints) {
      const colour = new THREE.Color();
      for (let index = 0; index < count; index++) {
        colour.set(tints[Math.floor(random() * tints.length)]);
        for (const mesh of pair) mesh.setColorAt(index, colour);
      }
    }
    return pair;
  }

  private place({ look, body, wings }: Herd, index: number, pose: CreaturePose): void {
    if (!pose.isVisible) {
      body.setMatrixAt(index, this.hidden);
      for (const mesh of wings ?? []) mesh.setMatrixAt(index, this.hidden);
      return;
    }
    const swell = look.breathes ? 1 + pose.lean * BREATH : 1;
    this.euler.set(look.breathes ? 0 : pose.lean * look.leanTip, pose.heading, 0);
    this.base.compose(this.at.set(pose.x, pose.height, pose.z), this.turn.setFromEuler(this.euler), this.size.set(swell, swell, swell));
    body.setMatrixAt(index, this.base);
    if (!wings || !look.wings) return;
    const { shoulder, raised, lowered } = look.wings;
    const angle = lowered + (raised - lowered) * pose.flap;
    wings.forEach((mesh, side) => {
      // The left wing is the right one turned round to the other side, so the same lift raises it.
      const across = side === 0 ? 1 : -1;
      this.part.compose(this.at.set(shoulder[0] * across, shoulder[1], shoulder[2]), this.turn.setFromEuler(this.euler.set(0, side === 0 ? 0 : Math.PI, angle)), this.size.set(1, 1, 1));
      mesh.setMatrixAt(index, this.part.premultiply(this.base));
    });
  }
}
