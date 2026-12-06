// Making what stands on a 3D island: the renderer asks a `ModelMaker` for each model and person, and doesn't know how
// they're made. `GltfModelMaker` makes them from the prepared glTF models (the English island's KayKit packs): models
// stood centred on their ground, and people playing clips shared by every KayKit person's skeleton.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import type { GLTF } from "three/addons/loaders/GLTFLoader.js";
import { clone as cloneSkinned } from "three/addons/utils/SkeletonUtils.js";
import { ANIMATIONS_URL, PERSON_TILES_PER_UNIT, modelUrl } from "../../data/world/islandModelArt.ts";
import { centreOf, facingAngle } from "../../lib/world/islandModels.ts";
import type { ModelPlacement } from "../../lib/world/islandModels.ts";
import type { Direction, Vector } from "../../lib/errands/movement.ts";
import { ACTIVITIES } from "../../lib/world/townLife.ts";
import { Turning } from "./walkers.ts";
import { WATER_LEVEL } from "./water.ts";
import type { Doing, IslandWalker } from "./walkers.ts";

export interface ModelMaker {
  standModel(placement: ModelPlacement): Promise<THREE.Object3D>;
  makePerson(model: string): Promise<IslandWalker>;
}

/** Every clip a person can play: moving about, and the residents' jobs (named as they are in the animations file;
 *  a job with no clip of its own is played as standing idle). */
const CLIP_NAMES: readonly Doing[] = ["idle", "walk", "run", ...ACTIVITIES];
/** How long one motion blends into the next, in seconds. */
const BLEND_SECONDS = 0.2;

export class ModelLoadError extends Error {
  constructor(url: string, cause: unknown) { super(`Could not load the model at ${url}.`, { cause }); this.name = "ModelLoadError"; }
}

/** Every mesh of a model casts a shadow and has shadows cast on it. */
export function castsShadows(object: THREE.Object3D): void {
  object.traverse(part => {
    if (part instanceof THREE.Mesh) { part.castShadow = true; part.receiveShadow = true; }
  });
}

/** How far a boat's or a ship's keel lies under the water, in tiles. */
const KEEL_DEPTH = 0.08;

/** Stands a model (drawn facing south, at the scale it should stand) centred on its ground, its base on the land (or,
 *  afloat, its keel in the water), turned the way its placement faces. */
export function standOnGround(model: THREE.Object3D, placement: ModelPlacement): THREE.Object3D {
  model.rotation.y = facingAngle(placement.facing ?? "down");
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model);
  const centre = centreOf(placement);
  const base = placement.isAfloat ? WATER_LEVEL - KEEL_DEPTH : 0;
  model.position.set(centre.x - (box.min.x + box.max.x) / 2, base - box.min.y, centre.y - (box.min.z + box.max.z) / 2);
  castsShadows(model);
  return model;
}

/** The shape of a prepared model that is one mesh (an animal), as one geometry with its vertex colours. */
export async function loadModelShape(model: string): Promise<THREE.BufferGeometry> {
  const url = modelUrl(model);
  const gltf = await new GLTFLoader().loadAsync(url).catch((error: unknown) => { throw new ModelLoadError(url, error); });
  const meshes: THREE.Mesh[] = [];
  gltf.scene.traverse(part => { if (part instanceof THREE.Mesh) meshes.push(part); });
  const [mesh] = meshes;
  if (!mesh) throw new ModelLoadError(url, new Error("It holds no mesh."));
  mesh.updateWorldMatrix(true, false);
  return mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
}

/** Makes models and people from the prepared glTF files, loading each file once however often it stands. */
export class GltfModelMaker implements ModelMaker {
  private readonly loader = new GLTFLoader();
  private readonly loaded = new Map<string, Promise<GLTF>>();
  private motions: Promise<ReadonlyMap<Doing, THREE.AnimationClip>> | null = null;

  async standModel(placement: ModelPlacement): Promise<THREE.Object3D> {
    const model = (await this.load(modelUrl(placement.model))).scene.clone();
    model.scale.set(placement.isMirrored ? -placement.scale : placement.scale, placement.scale, placement.scale);
    return standOnGround(model, placement);
  }

  async makePerson(model: string): Promise<IslandWalker> {
    const [gltf, motions] = await Promise.all([this.load(modelUrl(model)), this.loadMotions()]);
    return new GltfPerson(gltf, motions);
  }

  private load(url: string): Promise<GLTF> {
    const known = this.loaded.get(url);
    if (known) return known;
    const loading = this.loader.loadAsync(url).catch((error: unknown) => { throw new ModelLoadError(url, error); });
    this.loaded.set(url, loading);
    return loading;
  }

  /** The clips every person's skeleton shares. */
  private loadMotions(): Promise<ReadonlyMap<Doing, THREE.AnimationClip>> {
    this.motions ??= this.load(ANIMATIONS_URL).then(({ animations }) => new Map(CLIP_NAMES.flatMap(motion => {
      const clip = animations.find(candidate => candidate.name === motion);
      return clip ? [[motion, clip] as const] : [];
    })));
    return this.motions;
  }
}

/** A glTF person, playing one of the shared clips at a time on their own skeleton. */
class GltfPerson implements IslandWalker {
  readonly root: THREE.Object3D;
  private readonly mixer: THREE.AnimationMixer;
  private readonly actions = new Map<Doing, THREE.AnimationAction>();
  private readonly turning: Turning;
  private motion: Doing | null = null;

  constructor(gltf: GLTF, motions: ReadonlyMap<Doing, THREE.AnimationClip>) {
    // A skinned model has to be cloned with its skeleton, so each copy moves on its own.
    this.root = cloneSkinned(gltf.scene);
    this.root.scale.setScalar(PERSON_TILES_PER_UNIT);
    castsShadows(this.root);
    this.turning = new Turning(this.root);
    this.mixer = new THREE.AnimationMixer(this.root);
    for (const [motion, clip] of motions) this.actions.set(motion, this.mixer.clipAction(clip));
    this.play("idle");
  }

  play(doing: Doing): void {
    const motion = this.actions.has(doing) ? doing : "idle";
    if (motion === this.motion) return;
    const next = this.actions.get(motion);
    if (!next) return;
    const previous = this.motion ? this.actions.get(this.motion) : undefined;
    next.reset().play();
    if (previous) next.crossFadeFrom(previous, BLEND_SECONDS, false);
    this.motion = motion;
  }

  standAt(position: Vector, facing: Direction): void {
    this.root.position.set(position.x, 0, position.y);
    this.turning.want(facing);
  }

  faceAtOnce(facing: Direction): void {
    this.turning.faceAtOnce(facing);
  }

  update(seconds: number): void {
    this.turning.update(seconds);
    this.mixer.update(seconds);
  }
}
