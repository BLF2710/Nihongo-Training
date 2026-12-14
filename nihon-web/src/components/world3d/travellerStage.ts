// A small stage for the wardrobe: the learner's traveller in 3D (the KayKit rogue, dressed as the look being tried on),
// standing or walking on the spot, facing the viewer, as it will look on the islands.
import * as THREE from "three";
import type { TravellerLook } from "../../lib/travellerLook.ts";
import { WebGLUnavailableError } from "./islandRenderer.ts";
import { DressedTravellerMaker } from "./dressedTraveller.ts";
import { GltfModelMaker } from "./models.ts";
import type { IslandWalker } from "./walkers.ts";

/** The traveller's model, as on every island. */
const TRAVELLER_MODEL = "rogue";
const MAX_PIXEL_RATIO = 2;
const FIELD_OF_VIEW_DEGREES = 30;
/** Where the camera stands and looks, in tiles: a little above and in front of the traveller, framing all of them. */
const CAMERA_AT = new THREE.Vector3(0, 1.3, 4.6);
const LOOKING_AT = new THREE.Vector3(0, 0.85, 0);

export class TravellerStage {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(FIELD_OF_VIEW_DEGREES, 1, 0.1, 50);
  private readonly timer = new THREE.Timer();
  /** One loader for the stage's life, so trying on another look doesn't load the model again. */
  private readonly models = new GltfModelMaker();
  private person: IslandWalker | null = null;
  private isWalking = false;
  /** Counts the looks asked for, so a slow load for an older look doesn't replace a newer one. */
  private dressing = 0;
  private frame = 0;

  constructor() {
    try {
      this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch (error) {
      throw new WebGLUnavailableError(error);
    }
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.domElement.setAttribute("aria-hidden", "true");
    this.renderer.domElement.style.display = "block";
    this.scene.add(new THREE.HemisphereLight("#fff7e8", "#8fae7a", 2.2));
    const sun = new THREE.DirectionalLight("#ffffff", 1.6);
    sun.position.set(2, 4, 3);
    this.scene.add(sun);
    this.camera.position.copy(CAMERA_AT);
    this.camera.lookAt(LOOKING_AT);
  }

  /** Puts the stage into `host`, sized to it, and starts drawing. */
  mount(host: HTMLElement): void {
    host.append(this.renderer.domElement);
    this.resize(host.clientWidth, host.clientHeight);
    const draw = () => {
      this.timer.update();
      this.person?.update(this.timer.getDelta());
      this.renderer.render(this.scene, this.camera);
      this.frame = requestAnimationFrame(draw);
    };
    this.frame = requestAnimationFrame(draw);
  }

  resize(width: number, height: number): void {
    if (width <= 0 || height <= 0) return;
    this.renderer.setSize(width, height);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  /** Dresses the traveller as `look`; resolves once they're on the stage. */
  async dress(look: TravellerLook): Promise<void> {
    const asked = ++this.dressing;
    const person = await new DressedTravellerMaker(this.models, TRAVELLER_MODEL, look).makePerson(TRAVELLER_MODEL);
    if (asked !== this.dressing) return;
    if (this.person) this.scene.remove(this.person.root);
    this.person = person;
    person.standAt({ x: 0, y: 0 }, "down");
    person.faceAtOnce("down");
    person.play(this.isWalking ? "walk" : "idle");
    this.scene.add(person.root);
  }

  setWalking(isWalking: boolean): void {
    this.isWalking = isWalking;
    this.person?.play(isWalking ? "walk" : "idle");
  }

  dispose(): void {
    cancelAnimationFrame(this.frame);
    this.dressing++;
    this.renderer.domElement.remove();
    this.renderer.dispose();
  }
}
