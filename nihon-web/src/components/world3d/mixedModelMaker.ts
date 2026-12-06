// Making a place drawn from both sides of the sea (the Katakana island): each model and person is made by whichever
// maker can make it, the Japanese islands' builders for theirs and the prepared glTF models for the rest.
import type * as THREE from "three";
import type { ModelPlacement } from "../../lib/world/islandModels.ts";
import type { ModelMaker } from "./models.ts";
import type { IslandWalker } from "./walkers.ts";

export class MixedModelMaker implements ModelMaker {
  private readonly japanese: ModelMaker;
  private readonly others: ModelMaker;
  private readonly isJapanese: (model: string) => boolean;

  /** `isJapanese` says which models `japanese` makes; `others` makes the rest. */
  constructor(japanese: ModelMaker, others: ModelMaker, isJapanese: (model: string) => boolean) {
    this.japanese = japanese;
    this.others = others;
    this.isJapanese = isJapanese;
  }

  standModel(placement: ModelPlacement): Promise<THREE.Object3D> {
    return this.makerOf(placement.model).standModel(placement);
  }

  makePerson(model: string): Promise<IslandWalker> {
    return this.makerOf(model).makePerson(model);
  }

  private makerOf(model: string): ModelMaker {
    return this.isJapanese(model) ? this.japanese : this.others;
  }
}
