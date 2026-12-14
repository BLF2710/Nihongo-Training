// Makes a Japanese island's scene: its models and people from the builders in this folder, and the learner's traveller
// (the KayKit rogue, a prepared glTF model) dressed as they chose in the wardrobe.
import { TRAVELLER_MODEL } from "../../../lib/world/japaneseIsland3D.ts";
import type { TravellerLook } from "../../../lib/travellerLook.ts";
import { DressedTravellerMaker } from "../dressedTraveller.ts";
import { MixedModelMaker } from "../mixedModelMaker.ts";
import { GltfModelMaker } from "../models.ts";
import type { ModelMaker } from "../models.ts";
import { JapaneseModelMaker, canBuild } from "./japaneseModelMaker.ts";

export const japaneseSceneMaker = (look: TravellerLook): ModelMaker =>
  new DressedTravellerMaker(new MixedModelMaker(new JapaneseModelMaker(), new GltfModelMaker(), canBuild), TRAVELLER_MODEL, look);
