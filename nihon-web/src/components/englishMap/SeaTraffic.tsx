// Life on the sea either side of the English map's land: a tall ship, a fishing boat and a beacon tower to the west, a
// merchant ship, a fishing boat and rocks to the east, gulls over both. Decorative only; motion and the night glow are in EnglandMap.css.
import type { CSSProperties, ReactNode } from "react";
import { ENGLAND_VIEW, PORT_CALL } from "../../data/world/englishMap";
import { Box, GroundShadow } from "../islandMap/solids";
import { DEPTH, SHADE } from "../islandMap/solidView";

const ink = { stroke: "var(--ink)", strokeWidth: 1.5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
/** Below this much open sea beside the land (pixels), there's no room for ships: they'd sail under the land. */
const MIN_SIDE_WIDTH = 170;

const rope = { stroke: "var(--ink)", strokeWidth: 0.6, opacity: 0.55 };

/** A square sail billowing a little, `x` its middle, from `y` down `height`. */
function SquareSail({ x, y, height, half = 11 }: { x: number; y: number; height: number; half?: number }) {
  return <path d={`M${x - half},${y} Q${x},${y + 3} ${x + half},${y} L${x + half - 1},${y + height} Q${x},${y + height + 3} ${x - half + 1},${y + height} Z`} fill="var(--paper)" {...ink} strokeWidth="1.2" />;
}

/** A pennant streaming right from a mast top. */
const Pennant = ({ x, y, fill }: { x: number; y: number; fill: string }) =>
  <path d={`M${x},${y} q6,-1 12,2 q-6,1 -12,4 Z`} fill={fill} {...ink} strokeWidth="0.8" />;

/** A Tudor-style tall ship, bow to the right: a raised sterncastle with a lantern, gunports, three masts of square
 *  sails with rigging, a jib on the bowsprit, a crow's nest, pennants and St George's cross. */
export function TallShip() {
  const masts = [
    { x: 30, top: 24, sails: [[30, 11], [45, 10]], pennant: "var(--gold)" },
    { x: 56, top: 10, sails: [[18, 13], [35, 14]], pennant: null },
    { x: 80, top: 24, sails: [[30, 11], [45, 9]], pennant: "var(--vermilion)" },
  ] as const;
  return <svg viewBox="0 0 112 90" className="block w-full overflow-visible" aria-hidden="true">
    <path d="M2,82 Q30,77 46,82 M88,77 Q100,80 110,74" fill="none" stroke="var(--foam)" strokeWidth="2.5" strokeLinecap="round" opacity="0.9" />
    <path d="M14,84 Q56,92 98,82" fill="none" stroke="var(--foam)" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
    {/* Rigging, behind the sails: stays from the mast tops down to the bow and stern. */}
    <path d="M30,24 L8,50 M56,10 L14,50 M56,10 L98,52 M80,24 L108,46 M56,10 L30,24 M56,10 L80,24" fill="none" {...rope} />
    <line x1="92" y1="56" x2="110" y2="46" {...ink} strokeWidth="1.6" />
    <path d="M82,26 L108,47 L86,52 Z" fill="var(--paper)" {...ink} strokeWidth="1.1" />
    {/* Hull: sterncastle, waist and forecastle, with planking, gold trim and gunports. */}
    <path d="M4,62 L4,46 L20,46 L20,56 L80,58 L92,52 L100,52 L90,74 L18,76 Z" fill="var(--wood)" {...ink} />
    <path d="M4,62 L4,46 L20,46 L20,56 L80,58 L92,52 L100,52 L98,56 L22,62 Z" fill="var(--paper)" opacity="0.12" />
    <path d="M8,68 Q50,72 94,62 M14,72 Q52,75 90,68" fill="none" stroke="var(--ink)" strokeWidth="0.6" opacity="0.35" />
    <path d="M6,60 Q50,66 96,57" fill="none" stroke="var(--gold)" strokeWidth="1.6" />
    {[30, 42, 54, 66, 78].map(x => <g key={x}><rect x={x} y="62" width="5" height="4" fill="var(--ink)" /><line x1={x - 0.5} y1="61.5" x2={x + 5.5} y2="61.5" stroke="var(--gold)" strokeWidth="0.8" /></g>)}
    {[7, 13].map(x => <rect key={x} x={x} y="49" width="3.5" height="4" rx="0.8" fill="var(--checkpoint-light)" stroke="var(--ink)" strokeWidth="0.6" />)}
    <path d="M4,46 h16 M4,46 v-3 M9,46 v-3 M14,46 v-3 M20,46 v-3" stroke="var(--ink)" strokeWidth="1.2" strokeLinecap="round" />
    <circle className="england-lamp-glow" cx="3" cy="38" r="7" fill="var(--checkpoint-light)" />
    <path d="M3,46 V41" stroke="var(--ink)" strokeWidth="1" /><rect x="1" y="36" width="4" height="5" rx="1" fill="var(--gold)" {...ink} strokeWidth="0.7" />
    {masts.map(mast => <g key={mast.x}>
      <line x1={mast.x} y1="57" x2={mast.x} y2={mast.top} {...ink} />
      {mast.sails.map(([y, height]) => <SquareSail key={y} x={mast.x} y={y} height={height} />)}
      {mast.pennant && <Pennant x={mast.x} y={mast.top} fill={mast.pennant} />}
    </g>)}
    {/* St George's cross on the main course, and the flag at the main top. */}
    <path d="M56,36 V48 M49,42 H63" stroke="var(--vermilion)" strokeWidth="2.2" />
    <rect x="51" y="14" width="10" height="3" fill="var(--wood)" {...ink} strokeWidth="0.8" />
    <line x1="56" y1="10" x2="56" y2="2" {...ink} strokeWidth="1.2" />
    <rect x="56" y="1" width="11" height="7" fill="#ffffff" {...ink} strokeWidth="0.9" />
    <path d="M61.5,1 v7 M56,4.5 h11" stroke="var(--vermilion)" strokeWidth="1.8" />
  </svg>;
}

/** A merchant cog: castles fore and aft, one mast with a broad striped sail and a gold roundel, rigging, a pennant,
 *  barrels and a bale on deck and a lantern at the stern. */
export function MerchantShip() {
  return <svg viewBox="0 0 74 66" className="block w-full overflow-visible" aria-hidden="true">
    <path d="M2,58 Q20,54 30,58 M56,55 Q64,57 72,53" fill="none" stroke="var(--foam)" strokeWidth="2.5" strokeLinecap="round" opacity="0.9" />
    <path d="M8,60 Q37,67 66,58" fill="none" stroke="var(--foam)" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
    <path d="M37,6 L8,38 M37,6 L66,38" fill="none" {...rope} />
    {/* Barrels and a bale on deck, behind the bulwark. */}
    <rect x="22" y="35" width="6" height="6" rx="2" fill="var(--wood)" {...ink} strokeWidth="0.9" />
    <rect x="44" y="35" width="6" height="6" rx="2" fill="var(--wood)" {...ink} strokeWidth="0.9" />
    <rect x="29" y="36" width="8" height="5" rx="1" fill="var(--straw)" {...ink} strokeWidth="0.9" />
    <path d="M8,42 L66,42 L58,54 L16,54 Z" fill="var(--wood)" {...ink} />
    <path d="M12,47 Q37,50 62,46 M14,51 Q37,53 60,50" fill="none" stroke="var(--ink)" strokeWidth="0.6" opacity="0.35" />
    <path d="M9,43 Q37,46 65,43" fill="none" stroke="var(--gold)" strokeWidth="1.3" />
    {/* The castles, crenellated. */}
    <path d="M8,42 L6,33 L20,33 L20,42 Z M66,42 L68,33 L54,33 L54,42 Z" fill="var(--wood)" {...ink} strokeWidth="1.2" />
    <path d="M6,33 v-3 h3 v3 M11,33 v-3 h3 v3 M16,33 v-3 h3 v3 M55,33 v-3 h3 v3 M60,33 v-3 h3 v3 M65,33 v-3 h3 v3" fill="var(--wood)" stroke="var(--ink)" strokeWidth="0.9" />
    <circle className="england-lamp-glow" cx="4" cy="26" r="6" fill="var(--checkpoint-light)" />
    <path d="M4,33 V29" stroke="var(--ink)" strokeWidth="0.9" /><rect x="2.2" y="24.5" width="3.6" height="4.5" rx="1" fill="var(--gold)" {...ink} strokeWidth="0.7" />
    <line x1="37" y1="42" x2="37" y2="6" {...ink} />
    <path d="M22,10 Q37,14 52,10 L50,34 Q37,37 24,34 Z" fill="var(--paper)" {...ink} />
    {[28, 37, 46].map(x => <path key={x} d={`M${x - 2},${11.5} L${x + 2},${11.5} L${x + 2},${35} L${x - 2},${35} Z`} fill="var(--vermilion)" opacity="0.85" />)}
    <circle cx="37" cy="22" r="5.5" fill="var(--gold)" {...ink} strokeWidth="1" />
    <path d="M37,18.5 v7 M33.5,22 h7" stroke="var(--ink)" strokeWidth="1.1" />
    <Pennant x={37} y={6} fill="var(--gold)" />
  </svg>;
}

/** A fishing boat at anchor: a fisherman hauling a net with floats over the side, a lantern on the mast, a basket of
 *  the catch and gulls hoping for some. */
export function FishingBoat() {
  return <svg viewBox="0 0 62 46" className="block w-full overflow-visible" aria-hidden="true">
    <path d="M4,40 Q31,46 58,40" fill="none" stroke="var(--foam)" strokeWidth="2.5" strokeLinecap="round" opacity="0.9" />
    <path d="M16,3 q2,-2 4,0 q2,-2 4,0 M44,8 q2,-2 4,0 q2,-2 4,0" fill="none" stroke="var(--ink)" strokeWidth="1" strokeLinecap="round" />
    <line x1="24" y1="30" x2="24" y2="7" {...ink} />
    <path d="M25,9 L40,25 L25,25 Z" fill="var(--straw)" {...ink} strokeWidth="1.2" />
    <path d="M25,15 L34,25" stroke="var(--ink)" strokeWidth="0.6" opacity="0.4" />
    <circle className="england-lamp-glow" cx="21" cy="11" r="5" fill="var(--checkpoint-light)" />
    <rect x="19.5" y="9.5" width="3" height="4" rx="0.8" fill="var(--gold)" {...ink} strokeWidth="0.6" />
    {/* The fisherman at the stern, hauling the net. */}
    <rect x="10" y="22" width="5" height="8" rx="1.5" fill="var(--slate)" {...ink} strokeWidth="0.9" />
    <circle cx="12.5" cy="19.5" r="2.6" fill="var(--paper)" {...ink} strokeWidth="0.9" />
    <path d="M9.5,18 h6 l-1,-2 h-4 Z" fill="var(--maple)" stroke="var(--ink)" strokeWidth="0.6" />
    <rect x="30" y="25" width="7" height="5" rx="1" fill="var(--wood)" {...ink} strokeWidth="0.8" />
    <path d="M31.5,25 q1.5,-2 3,0 M34,25 q1.5,-2 3,0" fill="var(--stone)" stroke="var(--ink)" strokeWidth="0.5" />
    <path d="M6,30 L54,30 L48,38 L12,38 Z" fill="var(--maple)" {...ink} />
    <path d="M9,33 Q31,35 51,32" fill="none" stroke="var(--ink)" strokeWidth="0.6" opacity="0.4" />
    <path d="M46,30 Q54,31 58,40" fill="none" stroke="var(--ink)" strokeWidth="1" strokeDasharray="2 2" />
    <path d="M48,32 L56,40 M51,31 L58,37 M47,35 L53,40" stroke="var(--ink)" strokeWidth="0.5" opacity="0.5" />
    {[[52, 33], [55.5, 36.5], [58, 40]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.4" fill="var(--vermilion)" stroke="var(--ink)" strokeWidth="0.5" />)}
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

function Moored({ left, top, width, children }: { left: number; top: number; width: string; children: ReactNode }) {
  return <div className="absolute -translate-x-1/2" style={{ left: `${left}%`, top: `${top}%`, width }}>{children}</div>;
}

/** The sea either side of the land, which is `stageWidth` pixels wide in a sea `seaWidth` wide: a tall ship and fishing
 *  boats at anchor, a beacon, rocks and gulls. */
export function SeaTraffic({ seaWidth, stageWidth }: { seaWidth: number; stageWidth: number }) {
  const sideWidth = (seaWidth - stageWidth) / 2;
  if (sideWidth < MIN_SIDE_WIDTH) return null;
  return <div aria-hidden="true" className="pointer-events-none absolute inset-0">
    <div className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: sideWidth }}>
      <Moored left={40} top={36} width="8rem"><div className="england-bob"><TallShip /></div></Moored>
      <Moored left={28} top={62} width="5.5rem"><BeaconTower /></Moored>
      <Moored left={62} top={14} width="4rem"><div className="england-glide"><Gulls /></div></Moored>
      <Moored left={42} top={86} width="5rem"><div className="england-bob" style={{ animationDelay: "-1s" }}><FishingBoat /></div></Moored>
    </div>
    <div className="absolute inset-y-0 right-0 overflow-hidden" style={{ width: sideWidth }}>
      <Moored left={64} top={22} width="4.5rem"><div className="england-bob"><FishingBoat /></div></Moored>
      <Moored left={38} top={84} width="5.5rem"><Rocks /></Moored>
      <Moored left={30} top={38} width="3.5rem"><div className="england-glide"><Gulls /></div></Moored>
    </div>
  </div>;
}

/** The merchant ship calling at the harbour, in a sea `seaWidth` wide round a land `stage` pixels big: it sails in from
 *  the screen's west edge along the south coast, moors by the pier a while, then sails on and out past the east edge.
 *  It sails south of (in front of) the island, so it's drawn over it. */
export function PortCall({ seaWidth, stage }: { seaWidth: number; stage: { width: number; height: number } }) {
  const scale = stage.width / ENGLAND_VIEW.width;
  const width = PORT_CALL.width * scale;
  const dock = (seaWidth - stage.width) / 2 + PORT_CALL.dockX * scale - width / 2;
  const lane = { "--sea": `${seaWidth}px`, "--dock": `${dock}px`, top: `${(PORT_CALL.foot / ENGLAND_VIEW.height) * 100}%` } as CSSProperties;
  return <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2" style={{ height: stage.height }}>
    <div className="absolute inset-x-0 -translate-y-full" style={lane}>
      <div className="england-port-call" style={{ width }}><div className="england-bob"><MerchantShip /></div></div>
    </div>
  </div>;
}
