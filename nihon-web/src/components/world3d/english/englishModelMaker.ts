// Makes the English village's own pieces (lamp posts, signs, fences, stalls… see lib/world/englishProps) from the
// builders beside this file. Used with the prepared KayKit models through a MixedModelMaker, which hands this maker
// the pieces and the KayKit one everything else.
import type * as THREE from "three";
import { englishPropOf } from "../../../lib/world/englishProps.ts";
import type { ModelPlacement } from "../../../lib/world/islandModels.ts";
import { GltfModelMaker } from "../models.ts";
import { standOnGround } from "../models.ts";
import type { ModelMaker } from "../models.ts";
import { mergedByMaterial } from "../mergeStatic.ts";
import { MixedModelMaker } from "../mixedModelMaker.ts";
import { Palette } from "../japanese/shapes.ts";
import type { IslandWalker } from "../walkers.ts";
import { ENGLISH_PROP_BUILDERS } from "./englishPropBuilders.ts";

export class UnbuiltEnglishPieceError extends Error {
  constructor(model: string) { super(`"${model}" is not one of the English village's pieces.`); this.name = "UnbuiltEnglishPieceError"; }
}

/** A piece's ground as it faces: turned east or west, what's across its front runs north to south. */
const groundAsFacing = ({ at, facing }: ModelPlacement) =>
  facing === "left" || facing === "right" ? { width: at.height, depth: at.width } : { width: at.width, depth: at.height };

export class EnglishPieceMaker implements ModelMaker {
  private readonly palette = new Palette();

  standModel(placement: ModelPlacement): Promise<THREE.Object3D> {
    const kind = englishPropOf(placement.model);
    if (!kind) return Promise.reject(new UnbuiltEnglishPieceError(placement.model));
    const built = ENGLISH_PROP_BUILDERS[kind](this.palette, groundAsFacing(placement), placement.sign ?? "");
    built.scale.multiplyScalar(placement.scale);
    // Nothing here moves once it stands, so each piece is drawn as one mesh for each of its materials.
    return Promise.resolve(standOnGround(mergedByMaterial(built), placement));
  }

  makePerson(model: string): Promise<IslandWalker> {
    return Promise.reject(new UnbuiltEnglishPieceError(model));
  }
}

/** The English map's places' maker: their own pieces built here, the KayKit buildings and people from their models. */
export const englishPlaceMaker = (): ModelMaker =>
  new MixedModelMaker(new EnglishPieceMaker(), new GltfModelMaker(), model => englishPropOf(model) !== null);
