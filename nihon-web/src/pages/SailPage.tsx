import { useEffect, useMemo } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useMapTimeOfDay } from "../components/islandMap/useMapTimeOfDay";
import { StraitCrossing } from "../components/worldMap/LanguageCrossing";
import { useVoyage } from "../components/worldMap/useLanguageCrossing";
import { BY_BOAT, crossing, isWorldStop } from "../lib/world/languageCrossing";
import type { Crossing } from "../lib/world/languageCrossing";
import "../components/islandMap/IslandMap.css";

// The voyage across the sea (/sail/:to?from=…), from the slider or a boat: the boat sails, passing the Katakana island
// or making for it or leaving it, and then the stop sailed to opens. An address that names no voyage opens the
// learner's map instead.

/** The voyage the address names (by boat, it comes in at the dock), or null if it names none (an unknown stop, or
 *  nowhere to go). */
function voyageOf(to: string | undefined, from: string | null, by: string | null): Crossing | null {
  if (!isWorldStop(to) || !isWorldStop(from) || to === from) return null;
  return crossing(from, to, by === BY_BOAT ? "dock" : "map");
}

export default function SailPage() {
  const { to } = useParams();
  const [search] = useSearchParams();
  const from = search.get("from");
  const by = search.get("by");
  const voyage = useMemo(() => voyageOf(to, from, by), [to, from, by]);
  // The sea is at the same time of day as the maps either side of it.
  const { timeOfDay } = useMapTimeOfDay();
  return <div className="flex h-dvh flex-col bg-gray-50 text-gray-900"><Navbar />
    <main data-time={timeOfDay} className="island-map island-sea relative min-h-0 flex-1 overflow-hidden">
      <h1 className="sr-only">Sailing across the sea</h1>
      {voyage ? <Voyage voyage={voyage} /> : <BackToMap />}
    </main>
  </div>;
}

function Voyage({ voyage }: { voyage: Crossing }) {
  useVoyage(voyage);
  return <StraitCrossing voyage={voyage} />;
}

function BackToMap() {
  const navigate = useNavigate();
  useEffect(() => { navigate("/", { replace: true }); }, [navigate]);
  return null;
}
