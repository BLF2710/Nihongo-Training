// Life on the sea either side of the English map's land: a tall ship, a fishing boat and a beacon tower to the west, a
// merchant ship, a fishing boat and rocks to the east, gulls over both. Decorative only; motion and the night glow are in EnglandMap.css.
import type { ReactNode } from "react";
import { Box, GroundShadow } from "../islandMap/solids";
import { DEPTH, SHADE } from "../islandMap/solidView";

const ink = { stroke: "var(--ink)", strokeWidth: 1.5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
/** Below this much open sea beside the land (pixels), there's no room for ships: they'd sail under the land. */
const MIN_SIDE_WIDTH = 170;

/** A Tudor-style tall ship, bow to the right: three masts of square sails and St George's cross at the top. */
function TallShip() {
  return <svg viewBox="0 0 100 84" className="block w-full" aria-hidden="true">
    <path d="M6,76 Q50,86 94,76" fill="none" stroke="var(--foam)" strokeWidth="2.5" strokeLinecap="round" opacity="0.9" />
    <path d="M4,58 L14,58 L14,52 L28,56 L76,56 L96,50 L88,70 L18,72 Z" fill="var(--wood)" {...ink} />
    <path d="M18,64 L88,62" stroke="var(--gold)" strokeWidth="1.6" />
    {[30, 44, 58, 72].map(x => <rect key={x} x={x} y="58" width="4" height="3" fill="var(--ink)" />)}
    {[{ x: 26, top: 22, sails: [[30, 12], [46, 12]] }, { x: 52, top: 10, sails: [[18, 14], [36, 14]] }, { x: 76, top: 22, sails: [[30, 12], [46, 10]] }].map(mast =>
      <g key={mast.x}>
        <line x1={mast.x} y1="56" x2={mast.x} y2={mast.top} {...ink} />
        {mast.sails.map(([y, height]) => <path key={y} d={`M${mast.x - 11},${y} Q${mast.x},${y + 3} ${mast.x + 11},${y} L${mast.x + 10},${y + height} Q${mast.x},${y + height + 3} ${mast.x - 10},${y + height} Z`} fill="var(--paper)" {...ink} strokeWidth="1.2" />)}
      </g>)}
    <rect x="52" y="2" width="12" height="8" fill="#ffffff" {...ink} strokeWidth="1" />
    <path d="M58,2 v8 M52,6 h12" stroke="var(--vermilion)" strokeWidth="2" />
  </svg>;
}

/** A merchant ship, a cog: one mast and a broad striped sail. */
function MerchantShip() {
  return <svg viewBox="0 0 70 64" className="block w-full" aria-hidden="true">
    <path d="M4,56 Q35,64 66,56" fill="none" stroke="var(--foam)" strokeWidth="2.5" strokeLinecap="round" opacity="0.9" />
    <path d="M6,40 L64,40 L56,52 L14,52 Z" fill="var(--wood)" {...ink} />
    <path d="M6,40 L10,34 L18,34 L18,40 M64,40 L60,34 L52,34 L52,40" fill="var(--wood)" {...ink} strokeWidth="1.2" />
    <line x1="35" y1="40" x2="35" y2="6" {...ink} />
    <path d="M20,10 Q35,14 50,10 L48,34 Q35,37 22,34 Z" fill="var(--paper)" {...ink} />
    {[26, 35, 44].map(x => <path key={x} d={`M${x - 2},${11.5} L${x + 2},${11.5} L${x + 2},${35} L${x - 2},${35} Z`} fill="var(--vermilion)" opacity="0.85" />)}
    <path d="M35,6 l9,3 l-9,3 Z" fill="var(--gold)" {...ink} strokeWidth="1" />
  </svg>;
}

/** A fishing boat at anchor, its net over the side. */
function FishingBoat() {
  return <svg viewBox="0 0 60 44" className="block w-full" aria-hidden="true">
    <path d="M4,38 Q30,44 56,38" fill="none" stroke="var(--foam)" strokeWidth="2.5" strokeLinecap="round" opacity="0.9" />
    <path d="M6,28 L52,28 L46,36 L12,36 Z" fill="var(--maple)" {...ink} />
    <line x1="24" y1="28" x2="24" y2="6" {...ink} />
    <path d="M25,8 L40,24 L25,24 Z" fill="var(--straw)" {...ink} strokeWidth="1.2" />
    <path d="M44,28 Q52,30 56,38" fill="none" stroke="var(--ink)" strokeWidth="1" strokeDasharray="2 2" />
    <circle cx="14" cy="24" r="3" fill="var(--paper)" {...ink} strokeWidth="1" />
  </svg>;
}

// The beacon tower, drawn as a solid in the map's shallow oblique view (islandMap/solids): its foot at (34, 70).
const TOWER = { x: 26, foot: 70, width: 16, height: 38, depth: 8 } as const;
const TOWER_TOP = TOWER.foot - TOWER.height;
/** The parapet overhangs the tower by this much each side, and its merlons stand on it. */
const PARAPET = { overhang: 2, height: 5, depth: 10, merlons: 3, merlonWidth: 4, merlonHeight: 4 } as const;
/** The heights of the stone courses across the tower's front. */
const BEACON_COURSES = [62, 54, 46, 38] as const;

/** The merlons along the parapet's front edge. */
function ParapetMerlons() {
  const x = TOWER.x - PARAPET.overhang, width = TOWER.width + PARAPET.overhang * 2, top = TOWER_TOP - PARAPET.height;
  const step = (width - PARAPET.merlonWidth) / (PARAPET.merlons - 1);
  return <>{Array.from({ length: PARAPET.merlons }, (_, index) =>
    <Box key={index} x={x + index * step} y={top} width={PARAPET.merlonWidth} height={PARAPET.merlonHeight} depth={3} fill="var(--stone)" />)}</>;
}

/** A medieval beacon tower on a rock, as on England's coasts before lighthouses (the Roman pharos at Dover, St
 *  Catherine's Oratory on the Isle of Wight): a square stone tower with a crenellated parapet and a fire in an iron
 *  basket on its roof, which flickers and, at dusk and night, glows. Lit on its top, shaded on its right like the
 *  map's other buildings. */
function BeaconTower() {
  const roof = TOWER_TOP - PARAPET.height + PARAPET.depth * DEPTH.y / 2, fireX = TOWER.x + TOWER.width / 2 + (TOWER.depth * DEPTH.x) / 2;
  return <svg viewBox="0 0 70 90" className="block w-full overflow-visible" aria-hidden="true">
    <circle className="england-lamp-glow" cx={fireX} cy={roof - 10} r="26" fill="var(--checkpoint-light)" />
    {/* The rock, with its wet foot a step lower, so it stands out of the sea. */}
    <path d="M4,86 Q6,74 18,72 Q28,66 44,69 Q60,71 66,86 Z" fill="var(--slate)" {...ink} />
    <path d="M4,82 Q6,70 18,68 Q28,62 44,65 Q60,67 66,82 Z" fill="var(--stone)" {...ink} />
    <path d="M44,65 Q60,67 66,82 L52,82 Q52,72 44,65 Z" fill="var(--ink)" opacity={SHADE} />
    <GroundShadow x={38} y={TOWER.foot} rx={18} />
    <Box x={TOWER.x} y={TOWER.foot} width={TOWER.width} height={TOWER.height} depth={TOWER.depth} fill="var(--stone)" />
    {BEACON_COURSES.map(y => <line key={y} x1={TOWER.x} y1={y} x2={TOWER.x + TOWER.width} y2={y} stroke="var(--ink)" strokeWidth="0.6" opacity="0.35" />)}
    <path d="M31,70 L31,61 Q34,57 37,61 L37,70 Z" fill="var(--wood)" {...ink} strokeWidth="1" />
    <path d="M32.5,49 L32.5,44 Q34,42 35.5,44 L35.5,49 Z" fill="var(--ink)" />
    <Box x={TOWER.x - PARAPET.overhang} y={TOWER_TOP} width={TOWER.width + PARAPET.overhang * 2} height={PARAPET.height} depth={PARAPET.depth} fill="var(--stone)" />
    <ParapetMerlons />
    <g transform={`translate(${fireX},${roof})`}>
      <path d="M-5,0 L-6,-6 M5,0 L6,-6 M-6,-6 L6,-6" fill="none" stroke="var(--ink)" strokeWidth="1.6" strokeLinecap="round" />
      <g className="england-beacon-flame">
        <path d="M-6,-6 Q-7,-14 -2,-19 Q-3,-14 1,-16 Q0,-12 4,-13 Q6,-9 5,-6 Z" fill="var(--vermilion)" />
        <path d="M-3.5,-6 Q-3.5,-11 -0.5,-14 Q0.5,-10 2.5,-11 Q3,-8 2,-6 Z" fill="var(--lantern)" />
      </g>
    </g>
  </svg>;
}

function Gulls() {
  return <svg viewBox="0 0 60 24" className="block w-full" aria-hidden="true">
    {[[6, 14], [24, 6], [40, 16]].map(([x, y]) => <path key={x} className="england-gull" d={`M${x},${y} q5,-5 9,0 q4,-5 9,0`} fill="none" stroke="var(--ink)" strokeWidth="1.5" strokeLinecap="round" />)}
  </svg>;
}

/** Rocks out at sea, with gulls resting on them. */
function Rocks() {
  return <svg viewBox="0 0 80 40" className="block w-full" aria-hidden="true">
    <path d="M4,34 Q36,40 76,34" fill="none" stroke="var(--foam)" strokeWidth="2.5" strokeLinecap="round" opacity="0.9" />
    <path d="M8,34 Q10,18 22,16 Q30,8 40,16 Q46,22 48,34 Z" fill="var(--stone)" {...ink} />
    <path d="M44,34 Q48,24 58,24 Q68,24 72,34 Z" fill="var(--slate)" {...ink} />
    <path d="M26,12 q3,-3 6,0 M58,20 q3,-3 6,0" fill="none" stroke="var(--ink)" strokeWidth="1.4" strokeLinecap="round" />
    <ellipse cx="29" cy="14" rx="3" ry="2" fill="var(--paper)" {...ink} strokeWidth="1" />
  </svg>;
}

/** A ship crossing its side of the sea along a lane (`top`, % of the side), sailing right or, mirrored, left. */
function Voyage({ top, width, seconds, delay, isWestward = false, children }: { top: number; width: string; seconds: number; delay: number; isWestward?: boolean; children: ReactNode }) {
  return <div className={`england-voyage absolute inset-x-0 ${isWestward ? "england-voyage-west" : ""}`} style={{ top: `${top}%`, animationDuration: `${seconds}s`, animationDelay: `${delay}s` }}>
    <div style={{ width, transform: isWestward ? "scaleX(-1)" : undefined }}><div className="england-bob">{children}</div></div>
  </div>;
}

function Moored({ left, top, width, children }: { left: number; top: number; width: string; children: ReactNode }) {
  return <div className="absolute -translate-x-1/2" style={{ left: `${left}%`, top: `${top}%`, width }}>{children}</div>;
}

/** The sea traffic either side of the land, which is `stageWidth` pixels wide in a sea `seaWidth` wide. */
export function SeaTraffic({ seaWidth, stageWidth }: { seaWidth: number; stageWidth: number }) {
  const sideWidth = (seaWidth - stageWidth) / 2;
  if (sideWidth < MIN_SIDE_WIDTH) return null;
  return <div aria-hidden="true" className="pointer-events-none absolute inset-0">
    <div className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: sideWidth }}>
      <Voyage top={30} width="8rem" seconds={90} delay={-30}><TallShip /></Voyage>
      <Voyage top={80} width="5rem" seconds={70} delay={-55}><FishingBoat /></Voyage>
      <Moored left={28} top={58} width="5.5rem"><BeaconTower /></Moored>
      <Moored left={62} top={14} width="4rem"><div className="england-glide"><Gulls /></div></Moored>
    </div>
    <div className="absolute inset-y-0 right-0 overflow-hidden" style={{ width: sideWidth }}>
      <Voyage top={56} width="6.5rem" seconds={75} delay={-12} isWestward><MerchantShip /></Voyage>
      <Moored left={64} top={22} width="4.5rem"><div className="england-bob"><FishingBoat /></div></Moored>
      <Moored left={38} top={84} width="5.5rem"><Rocks /></Moored>
      <Moored left={30} top={38} width="3.5rem"><div className="england-glide"><Gulls /></div></Moored>
    </div>
  </div>;
}
