import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../components/Navbar";
import { useVillageShortcuts } from "../../lib/village/useVillageShortcuts";
import { EnglandLand, Landmark } from "../../components/englishMap/EnglandArt";
import { ENGLISH_PLACE_PANEL_ID, EnglishPlacePanel } from "../../components/englishMap/EnglishPlacePanel";
import { LegendDrawing } from "../../components/englishMap/LegendArt";
import { LEGEND_CARD_ID, LegendCard } from "../../components/englishMap/LegendCard";
import { CompassRose, SeaLife, SealsOnRocks, SerpentSighting } from "../../components/englishMap/SeaLife";
import { PortCall, SeaTraffic } from "../../components/englishMap/SeaTraffic";
import { Sea } from "../../components/islandMap/Sea";
import { stageSize, useElementSize } from "../../components/islandMap/stageLayout";
import { useMapTimeOfDay } from "../../components/islandMap/useMapTimeOfDay";
import { ENGLAND_VIEW, ENGLISH_PLACES } from "../../data/world/englishMap";
import { ENGLISH_LEGENDS, LEGEND_LABELS } from "../../data/world/englishLegends";
import type { EnglishLegend, EnglishLegendId } from "../../data/world/englishLegends";
import { englishLegendRule, hiddenUntil, LEGEND_UNLOCK_LABELS } from "../../data/world/legendUnlocks";
import { UndiscoveredLegend } from "../../components/islandMap/UndiscoveredLegend";
import { UNLOCK_LABELS } from "../../lib/rewardUnlocks";
import type { UnlockRule } from "../../lib/rewardUnlocks";
import { useStanding } from "../../lib/useStanding";
import { CrossingSlider } from "../../components/worldMap/LanguageCrossing";
import { useArrivalClass, useSetSail } from "../../components/worldMap/useLanguageCrossing";
import type { EnglishPlace, EnglishPlaceId } from "../../lib/englishMap";
import type { Point } from "../../lib/islandMap";
import "../../components/islandMap/IslandMap.css";
import "../../components/englishMap/EnglandMap.css";

// The English learner's home: the map of the English side, one landmass with a place for each part of the course.
// Choosing a place opens its panel, to walk in (once it's built) or go straight to one of its pages; choosing one of the
// legends and landmarks drawn about the island opens its story card. The slider at the top sails across the sea to the Katakana island, or on to the Japanese islands (switching the learning language).

const MAP_ASPECT = ENGLAND_VIEW.width / ENGLAND_VIEW.height;
const MAP_LAYOUT = { aspect: MAP_ASPECT };
/** On a screen taller than wide the wide map would be tiny, so it fills the height and pans sideways instead. */
const PAN_BELOW_ASPECT = 1;
/** A panned map opens on this place. */
const PAN_START: EnglishPlaceId = "village";
/** A landmark's button, in map units: as wide as its drawing (LANDMARK_VIEW_BOX), with its foot this far down. */
const LANDMARK_WIDTH = 140;
const LANDMARK_HEIGHT = LANDMARK_WIDTH * 1.15;
const LANDMARK_FOOT = 80 / 115;
const focus = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--vermilion)]";
const chip = "rounded-xl border-2 border-[var(--ink)] bg-[var(--paper)] px-3 py-1.5 text-sm font-bold text-[var(--ink)] shadow-sm";
const label = "whitespace-nowrap rounded-md border-2 border-[var(--ink)] bg-[var(--paper)] px-2 py-0.5 text-xs font-bold text-[var(--ink)] shadow-sm sm:text-sm";

/** What's chosen on the map: a place, or a legend. */
type Selection = { kind: "place"; id: EnglishPlaceId } | { kind: "legend"; id: EnglishLegendId };
const keyOf = (selection: Selection) => `${selection.kind}:${selection.id}`;
const isSame = (a: Selection | null, b: Selection) => a !== null && keyOf(a) === keyOf(b);

/** Where a point of the map sits on the stage, as CSS percentages. */
const onStage = ({ x, y }: Point) => ({ left: `${(x / ENGLAND_VIEW.width) * 100}%`, top: `${(y / ENGLAND_VIEW.height) * 100}%` });

export default function EnglishMapPage() {
  useVillageShortcuts("map");
  const mapTime = useMapTimeOfDay();
  const standing = useStanding();
  const seaRef = useRef<HTMLElement>(null);
  const buttonRefs = useRef(new Map<string, HTMLButtonElement>());
  const space = useElementSize(seaRef);
  const isPanned = space.height > 0 && space.width / space.height < PAN_BELOW_ASPECT;
  const stage = isPanned ? { width: space.height * MAP_ASPECT, height: space.height } : stageSize(space, MAP_LAYOUT);
  const panRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const start = ENGLISH_PLACES.find(place => place.id === PAN_START);
    if (!isPanned || !panRef.current || !start) return;
    panRef.current.scrollLeft = (start.at.x / ENGLAND_VIEW.width) * stage.width - space.width / 2;
  }, [isPanned, stage.width, space.width]);
  const [selection, setSelection] = useState<Selection | null>(null);
  const selectedPlace = selection?.kind === "place" ? ENGLISH_PLACES.find(place => place.id === selection.id) ?? null : null;
  const selectedLegend = selection?.kind === "legend" ? ENGLISH_LEGENDS.find(legend => legend.id === selection.id) ?? null : null;
  const { bound, sail } = useSetSail("english");
  const arrivalClass = useArrivalClass("english");

  const close = useCallback(() => {
    if (selection) buttonRefs.current.get(keyOf(selection))?.focus();
    setSelection(null);
  }, [selection]);
  useEffect(() => {
    if (!selection) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selection, close]);
  const toggle = (chosen: Selection) => setSelection(current => isSame(current, chosen) ? null : chosen);
  const remember = (chosen: Selection) => (element: HTMLButtonElement | null) => {
    if (element) buttonRefs.current.set(keyOf(chosen), element);
    else buttonRefs.current.delete(keyOf(chosen));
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
      <div ref={panRef} className={`absolute inset-0 ${arrivalClass} ${isPanned ? "overflow-x-auto overflow-y-hidden" : ""}`}>
      <div className={isPanned ? "relative" : "absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"} style={{ width: stage.width, height: stage.height }}
        onClick={event => { if (event.target === event.currentTarget) setSelection(null); }}>
        <SeaLife />
        <SerpentSighting />
        <EnglandLand />
        <SealsOnRocks />
        <ul aria-label={LEGEND_LABELS.list}>
          {ENGLISH_LEGENDS.map(legend => {
            const chosen: Selection = { kind: "legend", id: legend.id };
            return <li key={legend.id}><LegendButton legend={legend} hiddenUntil={hiddenUntil(englishLegendRule(legend.id), standing)} isSelected={isSame(selection, chosen)} buttonRef={remember(chosen)} onChoose={() => toggle(chosen)} /></li>;
          })}
        </ul>
        <ul aria-label="Places">
          {ENGLISH_PLACES.map(place => {
            const chosen: Selection = { kind: "place", id: place.id };
            return <li key={place.id}><PlaceButton place={place} isSelected={isSame(selection, chosen)} buttonRef={remember(chosen)} onChoose={() => toggle(chosen)} /></li>;
          })}
        </ul>
      </div>
      </div>
      {!isPanned && <div className={`pointer-events-none absolute inset-0 ${arrivalClass}`}><PortCall seaWidth={space.width} stage={stage} /></div>}
      <div aria-hidden="true" className="pointer-events-none absolute bottom-3 right-3 hidden w-24 opacity-90 sm:block"><CompassRose /></div>
      {selectedPlace && <EnglishPlacePanel place={selectedPlace} onClose={close} />}
      {selectedLegend && <LegendCard key={selectedLegend.id} legend={selectedLegend} onClose={close} />}
    </main>
  </div>;
}

type LegendButtonProps = { legend: EnglishLegend; hiddenUntil: UnlockRule | null; isSelected: boolean; buttonRef: (element: HTMLButtonElement | null) => void; onChoose: () => void };

/** A legend or landmark drawn on the map, with a twinkle above it to say it can be opened; its name shows on hover.
 *  One not found yet is a puff of mist that says, on hover or tap, what level brings it. */
function LegendButton({ legend, hiddenUntil, isSelected, buttonRef, onChoose }: LegendButtonProps) {
  const className = `england-legend group absolute block rounded-lg ${focus}`;
  if (hiddenUntil) {
    const requirement = UNLOCK_LABELS.requirement(hiddenUntil);
    return <button type="button" ref={buttonRef} aria-label={`${LEGEND_UNLOCK_LABELS.hidden}. ${requirement}`} className={className}
      style={{ ...onStage(legend.at), width: `${(legend.width / ENGLAND_VIEW.width) * 100}%`, height: `${(legend.height / ENGLAND_VIEW.height) * 100}%`, transform: "translate(-50%, -100%)" }}>
      <UndiscoveredLegend />
      <span aria-hidden="true" className={`pointer-events-none absolute left-1/2 top-full z-10 mt-1 hidden -translate-x-1/2 group-hover:block group-focus:block ${label}`}>{requirement}</span>
    </button>;
  }
  return <button type="button" ref={buttonRef} onClick={onChoose} aria-expanded={isSelected} aria-controls={LEGEND_CARD_ID} aria-label={legend.name} className={className}
    style={{ ...onStage(legend.at), width: `${(legend.width / ENGLAND_VIEW.width) * 100}%`, height: `${(legend.height / ENGLAND_VIEW.height) * 100}%`, transform: "translate(-50%, -100%)" }}>
    <LegendDrawing legend={legend} />
    <svg aria-hidden="true" viewBox="-6 -6 12 12" className="england-twinkle absolute -top-3 left-1/2 w-3 -translate-x-1/2"><path d="M0,-6 L1.5,-1.5 L6,0 L1.5,1.5 L0,6 L-1.5,1.5 L-6,0 L-1.5,-1.5 Z" fill="var(--gold)" stroke="var(--ink)" strokeWidth="0.8" /></svg>
    <span aria-hidden="true" className={`pointer-events-none absolute left-1/2 top-full z-10 mt-1 hidden -translate-x-1/2 group-hover:block group-focus-visible:block ${label}`}>{legend.name}</span>
  </button>;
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
