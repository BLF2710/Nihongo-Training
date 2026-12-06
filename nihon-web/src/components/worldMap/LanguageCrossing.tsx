// Crossing the sea between the English Isle, the Katakana island and the Japanese islands (lib/world/languageCrossing):
// the slider on the maps and the island, and the voyage across the sea (setting sail, arriving and the map reached
// sliding in are in useLanguageCrossing).
import type { Crossing, WorldStop } from "../../lib/world/languageCrossing";
import { Sea } from "../islandMap/Sea";
import { Box, GroundShadow, HipRoof, Pine } from "../islandMap/solids";
import { CROSSING_MS } from "./useLanguageCrossing";
import "./LanguageCrossing.css";

type StopNames = { place: string; sailLabel: string; name: string; tiny: string; flag: string; lang: string };

/** What each stop is called on the slider and in the voyage's caption. */
const STOPS: Readonly<Record<WorldStop, StopNames>> = {
  english: { place: "the English Isle", sailLabel: "Sail to the English Isle and learn English", name: "English", tiny: "EN", flag: "🇬🇧", lang: "en" },
  katakana: { place: "the Katakana island", sailLabel: "Sail to the Katakana island", name: "カ", tiny: "カ", flag: "", lang: "ja" },
  japanese: { place: "the Japanese islands", sailLabel: "Sail to the Japanese islands and learn Japanese", name: "日本語", tiny: "日本", flag: "🇯🇵", lang: "ja" },
};

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vermilion)]";

type SliderProps = { here: WorldStop; bound: WorldStop | null; onSail: (to: WorldStop) => void };

/** The slider across the sea: English in the west, the Katakana island's カ in the strait, 日本語 in the east. Its knob
 *  rests on the stop the learner is at and slides to the one pressed as the voyage sets out. */
export function CrossingSlider({ here, bound, onSail }: SliderProps) {
  return <nav aria-label="Sail across the sea" className="world-slider pointer-events-auto">
    <span aria-hidden="true" className={`world-slider-knob world-slider-knob-${bound ?? here}`} />
    <SliderStop stop="english" here={here} bound={bound} onSail={onSail} />
    <SliderStop stop="katakana" here={here} bound={bound} onSail={onSail} />
    <SliderStop stop="japanese" here={here} bound={bound} onSail={onSail} />
  </nav>;
}

/** One stop on the slider: the place the learner is at is marked, the others set sail; on a phone the names shorten so
 *  the slider shares a row with the title. */
function SliderStop({ stop, here, bound, onSail }: SliderProps & { stop: WorldStop }) {
  const { sailLabel, name, tiny, flag, lang } = STOPS[stop];
  const isHere = stop === here;
  return <button type="button" onClick={() => onSail(stop)} disabled={bound !== null}
    aria-current={isHere ? "location" : undefined} aria-label={isHere ? `${STOPS[stop].place}: you are here` : sailLabel}
    className={`world-slider-stop world-slider-stop-${stop} ${isHere ? "world-slider-here" : ""} ${focus}`}>
    <span aria-hidden="true" lang={lang}>
      {flag && <span className="max-sm:hidden">{flag} </span>}<span className="max-sm:hidden">{name}</span><span className="sm:hidden">{tiny}</span>
    </span>
  </button>;
}

/** How the Katakana island moves past the boat on a voyage: sailed past, reached, or left behind. */
const islandMotion = ({ from, to }: Crossing): "pass" | "reach" | "leave" =>
  to === "katakana" ? "reach" : from === "katakana" ? "leave" : "pass";

/** The voyage across the sea: open sea, a boat under sail, and the Katakana island drifting by (or coming up ahead,
 *  or falling behind, when it's where the voyage ends or began). */
export function StraitCrossing({ voyage }: { voyage: Crossing }) {
  const duration = { animationDuration: `${CROSSING_MS}ms` };
  return <div className={`world-strait world-strait-${voyage.heading} island-sea`} style={duration}>
    <Sea />
    <div aria-hidden="true" className={`world-strait-island world-island-${islandMotion(voyage)}`} style={duration}>
      <KatakanaIsland />
      <p className="world-strait-label">Katakana island</p>
    </div>
    <div aria-hidden="true" className={`world-strait-boat ${voyage.heading === "west" ? "world-strait-boat-west" : ""}`}><VoyageBoat /></div>
    <p role="status" className="world-strait-caption">Sailing to {STOPS[voyage.to].place}…</p>
  </div>;
}

/** The Katakana island seen from the sea: a small island on its stepped shore, the katakana school and pines, in mist. */
function KatakanaIsland() {
  return <svg viewBox="-80 -70 160 100" className="block w-full overflow-visible">
    <ellipse cx="0" cy="14" rx="70" ry="20" fill="var(--shallow)" opacity="0.7" />
    <ellipse cx="0" cy="8" rx="60" ry="17" fill="var(--shore-dark)" stroke="var(--ink)" strokeWidth="2" />
    <ellipse cx="0" cy="2" rx="60" ry="17" fill="var(--sand)" stroke="var(--ink)" strokeWidth="2" />
    <ellipse cx="-2" cy="0" rx="50" ry="13" fill="var(--grass)" />
    <GroundShadow x={4} y={4} rx={18} />
    <Box x={-6} y={4} width={20} height={13} depth={10} fill="var(--paper)" />
    <HipRoof x={-9} y={-9} width={26} depth={10} height={11} ridge={0.4} fill="var(--vermilion)" />
    <text x="4" y="-1" textAnchor="middle" fontSize="8" fontWeight="700" fill="var(--ink)" lang="ja">カ</text>
    <Pine x={-30} y={2} size={0.6} />
    <Pine x={34} y={-2} size={0.5} />
    <Pine x={-18} y={-6} size={0.45} />
    <ellipse className="world-strait-mist" cx="0" cy="-14" rx="82" ry="34" fill="var(--mist)" opacity="0.4" />
  </svg>;
}

/** The traveller's boat, under sail, bow to the right. */
function VoyageBoat() {
  const ink = { stroke: "var(--ink)", strokeWidth: 1.5, strokeLinejoin: "round" as const };
  return <svg viewBox="0 0 60 52" className="block w-full">
    <path d="M4,44 Q30,52 56,44" fill="none" stroke="var(--foam)" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M6,34 L54,34 L47,43 L12,43 Z" fill="var(--wood)" {...ink} />
    <line x1="28" y1="34" x2="28" y2="6" {...ink} />
    <path d="M29,8 Q44,18 44,31 L29,31 Z" fill="var(--paper)" {...ink} />
    <path d="M27,10 Q16,20 15,31 L27,31 Z" fill="var(--paper)" {...ink} />
    <path d="M28,6 l8,2.5 l-8,2.5 Z" fill="var(--vermilion)" {...ink} strokeWidth="1" />
  </svg>;
}
