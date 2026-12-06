import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../components/Navbar";
import { EnglandLand, Landmark } from "../../components/englishMap/EnglandArt";
import { ENGLISH_PLACE_PANEL_ID, EnglishPlacePanel } from "../../components/englishMap/EnglishPlacePanel";
import { SeaTraffic } from "../../components/englishMap/SeaTraffic";
import { Sea } from "../../components/islandMap/Sea";
import { stageSize, useElementSize } from "../../components/islandMap/stageLayout";
import { useMapTimeOfDay } from "../../components/islandMap/useMapTimeOfDay";
import { ENGLAND_VIEW, ENGLISH_PLACES } from "../../data/world/englishMap";
import { CrossingSlider } from "../../components/worldMap/LanguageCrossing";
import { useArrivalClass, useSetSail } from "../../components/worldMap/useLanguageCrossing";
import type { EnglishPlace, EnglishPlaceId } from "../../lib/englishMap";
import type { Point } from "../../lib/islandMap";
import "../../components/islandMap/IslandMap.css";
import "../../components/englishMap/EnglandMap.css";

// The English learner's home: the map of the English side, one landmass with a place for each part of the course.
// Choosing a place opens its panel, to walk in (once it's built) or go straight to one of its pages. The slider at the
// top sails across the sea to the Katakana island, or on to the Japanese islands (switching the learning language).

const MAP_ASPECT = ENGLAND_VIEW.width / ENGLAND_VIEW.height;
const MAP_LAYOUT = { aspect: MAP_ASPECT };
/** A landmark's button, in map units: as wide as its drawing (LANDMARK_VIEW_BOX), with its foot this far down. */
const LANDMARK_WIDTH = 140;
const LANDMARK_HEIGHT = LANDMARK_WIDTH * 1.15;
const LANDMARK_FOOT = 80 / 115;
const focus = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--vermilion)]";
const chip = "rounded-xl border-2 border-[var(--ink)] bg-[var(--paper)] px-3 py-1.5 text-sm font-bold text-[var(--ink)] shadow-sm";
const label = "whitespace-nowrap rounded-md border-2 border-[var(--ink)] bg-[var(--paper)] px-2 py-0.5 text-xs font-bold text-[var(--ink)] shadow-sm sm:text-sm";

/** Where a point of the map sits on the stage, as CSS percentages. */
const onStage = ({ x, y }: Point) => ({ left: `${(x / ENGLAND_VIEW.width) * 100}%`, top: `${(y / ENGLAND_VIEW.height) * 100}%` });

export default function EnglishMapPage() {
  const mapTime = useMapTimeOfDay();
  const seaRef = useRef<HTMLElement>(null);
  const placeRefs = useRef(new Map<EnglishPlaceId, HTMLButtonElement>());
  const space = useElementSize(seaRef);
  const stage = stageSize(space, MAP_LAYOUT);
  const [selectedId, setSelectedId] = useState<EnglishPlaceId | null>(null);
  const selected = ENGLISH_PLACES.find(place => place.id === selectedId) ?? null;
  const { bound, sail } = useSetSail("english");
  const arrivalClass = useArrivalClass("english");

  const close = useCallback(() => {
    if (selectedId) placeRefs.current.get(selectedId)?.focus();
    setSelectedId(null);
  }, [selectedId]);
  useEffect(() => {
    if (!selectedId) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedId, close]);
  const toggle = (id: EnglishPlaceId) => setSelectedId(current => current === id ? null : id);
  const remember = (id: EnglishPlaceId) => (element: HTMLButtonElement | null) => {
    if (element) placeRefs.current.set(id, element);
    else placeRefs.current.delete(id);
  };

  return <div className="flex h-dvh flex-col bg-gray-50 text-gray-900"><Navbar />
    <main ref={seaRef} data-time={mapTime.timeOfDay} className="island-map island-sea relative min-h-0 flex-1 overflow-hidden">
      <Sea />
      <div className={`absolute inset-0 ${arrivalClass}`}><SeaTraffic seaWidth={space.width} stageWidth={stage.width} /></div>
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-wrap items-start justify-between gap-2 p-3">
        <h1 className={`pointer-events-auto mr-auto ${chip}`}><span aria-hidden="true">🗺 </span>The English Isle</h1>
        <CrossingSlider here="english" bound={bound} onSail={sail} />
        <Link to="/dashboard" className={`pointer-events-auto ${chip} hover:bg-white ${focus}`}>Classic dashboard</Link>
      </div>
      <div className={`absolute inset-0 ${arrivalClass}`}>
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ width: stage.width, height: stage.height }}
        onClick={event => { if (event.target === event.currentTarget) setSelectedId(null); }}>
        <EnglandLand />
        <ul aria-label="Places">
          {ENGLISH_PLACES.map(place => <li key={place.id}>
            <PlaceButton place={place} isSelected={selectedId === place.id} buttonRef={remember(place.id)} onChoose={() => toggle(place.id)} />
          </li>)}
        </ul>
      </div>
      </div>
      {selected && <EnglishPlacePanel place={selected} onClose={close} />}
    </main>
  </div>;
}

type PlaceButtonProps = { place: EnglishPlace; isSelected: boolean; buttonRef: (element: HTMLButtonElement | null) => void; onChoose: () => void };

/** A place's landmark standing on the map, with its name underneath; a place still being built is faded. */
function PlaceButton({ place, isSelected, buttonRef, onChoose }: PlaceButtonProps) {
  const isBuilt = place.walkIn !== null;
  return <button type="button" ref={buttonRef} onClick={onChoose} aria-expanded={isSelected} aria-controls={ENGLISH_PLACE_PANEL_ID}
    className={`england-place absolute block rounded-2xl ${isBuilt ? "" : "england-place-soon"} ${focus}`}
    style={{ ...onStage(place.at), width: `${(LANDMARK_WIDTH / ENGLAND_VIEW.width) * 100}%`, height: `${(LANDMARK_HEIGHT / ENGLAND_VIEW.height) * 100}%`, transform: `translate(-50%, -${LANDMARK_FOOT * 100}%)` }}>
    <span className="england-landmark block h-full w-full"><Landmark id={place.id} /></span>
    <span className={`absolute left-1/2 top-[80%] -translate-x-1/2 ${label}`}>
      {place.name}{!isBuilt && <span className="font-normal opacity-70 max-sm:hidden"> · being built</span>}
    </span>
  </button>;
}
