import Navbar from "../components/Navbar";
import { EnglishPlaceWalk } from "../components/englishTown/EnglishPlaceWalk";
import { ENGLISH_ISLAND as island } from "../data/world/englishIsland";

/** The village on the English map, on foot: walk up to the church school or the bell tower to open its page, or along
 *  the cottages' lane back to the map. (Its route and saved place keep the old island's names.) */
export default function EnglishIslandPage() {
  return <div className="flex h-dvh flex-col bg-gray-50 text-gray-900"><Navbar />
    <main className="relative min-h-0 flex-1">
      <h1 className="sr-only">{island.name} ({island.localName})</h1>
      <EnglishPlaceWalk place={island} sceneKey="island:english" rememberKey="island:english:place" hasMenuKeys />
    </main>
  </div>;
}
