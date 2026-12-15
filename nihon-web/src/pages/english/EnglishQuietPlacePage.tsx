import Navbar from "../../components/Navbar";
import { EnglishPlaceWalk } from "../../components/englishTown/EnglishPlaceWalk";
import { ENGLISH_ABBEY } from "../../data/world/englishAbbey";
import { ENGLISH_FARMSTEAD } from "../../data/world/englishFarmstead";
import { ENGLISH_HARBOUR } from "../../data/world/englishHarbour";
import type { ModelIsland } from "../../data/world/modelIsland";

// The English map's places that are walked without townsfolk's news (the abbey, the farmstead and the harbour): walk about, hear what the residents say, and go through the doors to the pages that live there.

export type EnglishQuietPlaceId = "abbey" | "farmstead" | "harbour";
const PLACES: Readonly<Record<EnglishQuietPlaceId, ModelIsland>> = { abbey: ENGLISH_ABBEY, farmstead: ENGLISH_FARMSTEAD, harbour: ENGLISH_HARBOUR };

export default function EnglishQuietPlacePage({ placeId }: { placeId: EnglishQuietPlaceId }) {
  const place = PLACES[placeId];
  return <div className="flex h-dvh flex-col bg-gray-50 text-gray-900"><Navbar />
    <main className="relative min-h-0 flex-1">
      <h1 className="sr-only">{place.name} ({place.localName})</h1>
      <EnglishPlaceWalk place={place} sceneKey={`english:${placeId}`} rememberKey={`english:${placeId}:place`} hasMenuKeys />
    </main>
  </div>;
}
