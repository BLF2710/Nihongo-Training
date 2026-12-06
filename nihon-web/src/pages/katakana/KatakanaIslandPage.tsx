import { useMemo } from "react";
import Navbar from "../../components/Navbar";
import { EnglishPlaceWalk } from "../../components/englishTown/EnglishPlaceWalk";
import { JapaneseModelMaker, canBuild } from "../../components/world3d/japanese/japaneseModelMaker";
import { MixedModelMaker } from "../../components/world3d/mixedModelMaker";
import { GltfModelMaker } from "../../components/world3d/models";
import { useArrivalClass, useSetSail } from "../../components/worldMap/useLanguageCrossing";
import { CrossingSlider } from "../../components/worldMap/LanguageCrossing";
import { KATAKANA_ISLAND } from "../../data/world/katakanaIsland";
import { DEFAULT_TRAVELLER_LOOK } from "../../lib/travellerLook";
import "../../components/islandMap/IslandMap.css";

// The Katakana island, in the strait between the English Isle and the Japanese islands, where learners of either
// language study katakana: walk about the port, go into the katakana school, its review hall or the loanword market,
// or take a boat (or the slider) to either side.

/** Residents on the island say their line in Japanese, with its English. */
const ISLAND_LANGUAGES = { localName: "ja", words: "ja", meaning: "en" };

export default function KatakanaIslandPage() {
  // The island's villagers are dressed by their jobs; the traveller is a glTF person, so the look is never used.
  const maker = useMemo(() => new MixedModelMaker(new JapaneseModelMaker(DEFAULT_TRAVELLER_LOOK), new GltfModelMaker(), canBuild), []);
  const { bound, sail } = useSetSail("katakana");
  const arrivalClass = useArrivalClass("katakana");
  return <div className="flex h-dvh flex-col bg-gray-50 text-gray-900"><Navbar />
    <main className={`relative min-h-0 flex-1 ${arrivalClass}`}>
      <h1 className="sr-only">{KATAKANA_ISLAND.name} ({KATAKANA_ISLAND.localName})</h1>
      <EnglishPlaceWalk place={KATAKANA_ISLAND} sceneKey="katakana:island" rememberKey="katakana:island:place" maker={maker} languages={ISLAND_LANGUAGES}
        corner={<div className="island-map pointer-events-auto"><CrossingSlider here="katakana" bound={bound} onSail={sail} /></div>} />
    </main>
  </div>;
}
