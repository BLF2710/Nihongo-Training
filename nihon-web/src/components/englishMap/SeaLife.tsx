import { useEffect, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { ENGLAND_SEA_LIFE, ENGLAND_VIEW, SERPENT_SPOTS, SERPENT_WIDTH } from "../../data/world/englishMap";
import type { Point } from "../../lib/islandMap";
import { FishingBoat, TallShip } from "./SeaTraffic";

// The sea round the English island, drawn on the map itself (in map units, data/world/englishMap.ts) and under the
// land: boats bobbing at anchor, a far-off tall ship and a dolphin. The seals lie on the islets, so they're drawn over
// the land (SealsOnRocks); the sea serpent surfaces now and then, well out at sea (SerpentSighting); the compass rose
// sits in the sea's corner, off the map (CompassRose). Decorative only; motion is in EnglandMap.css.

const ink = { stroke: "var(--ink)", strokeWidth: 1.5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
/** The serpent first surfaces this long after the map opens, then again after a wait of the gap and up to the spread. */
const SERPENT_FIRST_MS = 25_000;
const SERPENT_GAP_MS = 60_000;
const SERPENT_SPREAD_MS = 90_000;
/** How long it stays up, rising and sinking included (england-surface in EnglandMap.css). */
const SERPENT_UP_MS = 11_000;

const percentX = (x: number) => `${(x / ENGLAND_VIEW.width) * 100}%`;
const percentY = (y: number) => `${(y / ENGLAND_VIEW.height) * 100}%`;

/** Something standing on the water at (x, y), its drawing `width` map units across. */
function Afloat({ x, y, width, className = "", style, children }: { x: number; y: number; width: number; className?: string; style?: CSSProperties; children: ReactNode }) {
  return <div className={`absolute -translate-x-1/2 -translate-y-full ${className}`} style={{ left: percentX(x), top: percentY(y), width: percentX(width), ...style }}>{children}</div>;
}

/** A rowing boat: a rower in a straw hat at the oars, splashing, and a crate in the bow. */
function RowingBoat() {
  return <svg viewBox="0 0 44 24" className="block w-full overflow-visible" aria-hidden="true">
    <path d="M3,20 Q22,25 41,20" fill="none" stroke="var(--foam)" strokeWidth="2" strokeLinecap="round" />
    <path d="M1,19 q1.5,-3 3,0 M38,19 q1.5,-3 3,0" fill="none" stroke="var(--foam)" strokeWidth="1.4" strokeLinecap="round" />
    <path d="M10,7 L2,19 M32,7 L40,19" stroke="var(--wood)" strokeWidth="1.8" strokeLinecap="round" />
    <rect x="18" y="7" width="7" height="6" rx="1.5" fill="var(--slate)" {...ink} strokeWidth="0.9" />
    <circle cx="21.5" cy="5" r="2.4" fill="var(--paper)" {...ink} strokeWidth="0.9" />
    <path d="M17,4 h9 l-2,-2.5 h-5 Z" fill="var(--straw)" stroke="var(--ink)" strokeWidth="0.7" />
    <rect x="29" y="9" width="5" height="4" fill="var(--straw)" {...ink} strokeWidth="0.7" />
    <path d="M4,12 L40,12 L35,18 L9,18 Z" fill="var(--wood)" {...ink} />
    <path d="M7,15 Q22,16.5 37,14.5" fill="none" stroke="var(--ink)" strokeWidth="0.6" opacity="0.4" />
    <path d="M5,12.6 H39" stroke="var(--vermilion)" strokeWidth="1.1" />
  </svg>;
}

function Seal() {
  return <svg viewBox="0 0 24 12" className="block w-full" aria-hidden="true">
    <path d="M2,11 Q4,5 11,6 Q15,6 17,3 Q20,1 22,3 Q22,6 19,7 Q18,11 12,11 Z" fill="var(--slate)" {...ink} strokeWidth="1" />
    <circle cx="20" cy="3.4" r="0.7" fill="var(--paper)" />
  </svg>;
}

function Dolphin() {
  return <svg viewBox="0 0 40 26" className="block w-full overflow-visible" aria-hidden="true">
    <path d="M6,24 Q20,20 34,24" fill="none" stroke="var(--foam)" strokeWidth="2" strokeLinecap="round" />
    <g className="england-dolphin">
      <path d="M6,20 Q12,4 28,8 L34,6 L32,10 Q34,13 30,14 Q22,10 14,16 Z" fill="var(--slate)" {...ink} strokeWidth="1.2" />
      <path d="M18,8 l2,-5 l3,6" fill="var(--slate)" {...ink} strokeWidth="1.1" />
      <circle cx="28" cy="9.5" r="0.8" fill="var(--paper)" />
    </g>
  </svg>;
}

/** An old chart's compass rose: eight points, north marked. */
export function CompassRose() {
  const points = [0, 45, 90, 135, 180, 225, 270, 315];
  return <svg viewBox="-55 -62 110 117" className="block w-full" aria-hidden="true">
    <circle r="40" fill="var(--paper)" opacity="0.35" {...ink} strokeWidth="1" />
    <circle r="32" fill="none" stroke="var(--ink)" strokeWidth="0.8" strokeDasharray="2 3" opacity="0.6" />
    {points.map(turn => {
      const isMain = turn % 90 === 0, reach = isMain ? 46 : 28, waist = isMain ? 7 : 5;
      return <g key={turn} transform={`rotate(${turn})`}>
        <path d={`M0,${-reach} L${waist},0 L0,0 Z`} fill={isMain ? "var(--ink)" : "var(--wood)"} {...ink} strokeWidth="0.9" />
        <path d={`M0,${-reach} L${-waist},0 L0,0 Z`} fill="var(--paper)" {...ink} strokeWidth="0.9" />
      </g>;
    })}
    <circle r="3" fill="var(--vermilion)" {...ink} strokeWidth="0.9" />
    <text y="-50" textAnchor="middle" fontSize="12" fontWeight="900" fill="var(--ink)">N</text>
  </svg>;
}

/** A sea serpent of the old charts, its coils rising from the waves. */
function SeaSerpent() {
  return <svg viewBox="0 0 112 50" className="block w-full overflow-visible" aria-hidden="true">
    <path d="M2,46 Q56,52 110,46" fill="none" stroke="var(--foam)" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M8,46 Q14,30 22,46 Z M34,46 Q42,24 52,46 Z M64,46 Q72,28 80,46 Z" fill="var(--leaf)" {...ink} />
    <path d="M38,42 Q42,30 48,42 M68,42 Q72,32 76,42" fill="none" stroke="var(--paper)" strokeWidth="1.2" opacity="0.5" strokeLinecap="round" />
    <g className="england-serpent-head">
      <path d="M88,46 Q86,26 96,16 Q104,10 110,16 Q112,22 104,22 Q98,24 98,46 Z" fill="var(--leaf)" {...ink} />
      <path d="M96,16 l-3,-8 l6,5 M101,12 l1,-8 l3,8" fill="var(--maple)" {...ink} strokeWidth="1.1" />
      <circle cx="104" cy="16" r="1.4" fill="var(--ink)" />
      <path d="M110,19 l4,1 l-4,1" fill="none" stroke="var(--vermilion)" strokeWidth="1.2" strokeLinecap="round" />
    </g>
  </svg>;
}

/** The boats at anchor, the far-off ship and the dolphin, on the map's stage. */
export function SeaLife() {
  const life = ENGLAND_SEA_LIFE;
  return <div aria-hidden="true" className="pointer-events-none absolute inset-0">
    <Afloat {...life.horizonShip}><div className="england-bob"><TallShip /></div></Afloat>
    <Afloat {...life.rowingBoat}><div className="england-bob"><RowingBoat /></div></Afloat>
    <Afloat {...life.fishingBoat}><div className="england-bob" style={{ animationDelay: "-2s" }}><FishingBoat /></div></Afloat>
    <Afloat {...life.dolphin}><Dolphin /></Afloat>
  </div>;
}

/** The sea serpent, an easter egg: now and then it rises out of the open water at one of its spots, looks about and
 *  sinks again. Its rise is cut off at the waterline, so it seems to come up out of the sea. */
export function SerpentSighting() {
  const [spot, setSpot] = useState<Point | null>(null);
  useEffect(() => {
    let timer = 0;
    const surface = () => {
      setSpot(SERPENT_SPOTS[Math.floor(Math.random() * SERPENT_SPOTS.length)]);
      timer = window.setTimeout(sink, SERPENT_UP_MS);
    };
    const sink = () => {
      setSpot(null);
      timer = window.setTimeout(surface, SERPENT_GAP_MS + Math.random() * SERPENT_SPREAD_MS);
    };
    timer = window.setTimeout(surface, SERPENT_FIRST_MS);
    return () => window.clearTimeout(timer);
  }, []);
  if (!spot) return null;
  return <div aria-hidden="true" className="pointer-events-none absolute inset-0">
    <Afloat x={spot.x} y={spot.y} width={SERPENT_WIDTH}>
      <div className="overflow-hidden"><div className="england-surface"><SeaSerpent /></div></div>
    </Afloat>
  </div>;
}

/** Seals basking on the rocky islets: drawn over the land, which the islets belong to. */
export function SealsOnRocks() {
  return <div aria-hidden="true" className="pointer-events-none absolute inset-0">
    {ENGLAND_SEA_LIFE.seals.map(seal => <Afloat key={`${seal.x},${seal.y}`} {...seal}><Seal /></Afloat>)}
  </div>;
}
