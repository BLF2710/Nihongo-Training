import type { ReactElement } from "react";
import type { EnglishLegend, EnglishLegendId } from "../../data/world/englishLegends";

// The drawings of the English map's legends and landmarks (data/world/englishLegends.ts), each in map units round its
// foot at 0,0 and rising its `height` above it, in the island map's colours. Each one is looked up by its legend's id, so a
// new legend is a new entry here, not a new branch.

const ink = { stroke: "var(--ink)", strokeWidth: 1.6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const thinInk = { ...ink, strokeWidth: 1 };

function LadyOfTheLake() {
  return <g>
    <ellipse cx="0" cy="-1" rx="11" ry="3" fill="none" stroke="var(--foam)" strokeWidth="1.4" />
    <ellipse cx="0" cy="-1" rx="6" ry="1.6" fill="none" stroke="var(--foam)" strokeWidth="1" />
    <path d="M-2.5,-1 L-2,-12 L2,-12 L2.5,-1 Z" fill="var(--shallow)" {...thinInk} />
    <path d="M-3,-12 Q0,-16 3,-12 L2.5,-10 L-2.5,-10 Z" fill="var(--sand)" {...thinInk} />
    <path d="M-1,-15 v-17 l1,-2 l1,2 v17 Z" fill="var(--paper)" {...thinInk} />
    <path d="M-5,-15 H5" stroke="var(--gold)" strokeWidth="2" strokeLinecap="round" />
    <path d="M-5,-15 H5" stroke="var(--ink)" strokeWidth="0.6" opacity="0.5" />
    <path className="england-glint" d="M3,-30 l1,-2 l1,2 l-1,2 Z M-4,-24 l0.8,-1.5 l0.8,1.5 l-0.8,1.5 Z" fill="var(--checkpoint-light)" />
  </g>;
}

/** A sword sunk in a boulder: a steel blade, a gold crossguard, a leather-wrapped grip and a round pommel. Drawn at
 *  40 by 50 and scaled to the map. */
function SwordInTheStone() {
  return <g transform="scale(0.9)">
    <ellipse cx="1" cy="-1" rx="18" ry="3" fill="var(--ink)" opacity="0.15"/>
    <path d="M-16,-1 Q-18,-12 -10,-17 L-2,-19 L8,-18 Q16,-14 17,-1 Z" fill="var(--stone)" stroke="var(--ink)" strokeWidth="1.6" strokeLinejoin="round"/>
    <path d="M8,-18 Q16,-14 17,-1 L9,-1 Q11,-10 6,-16 Z" fill="var(--ink)" opacity="0.15"/>
    <path d="M-10,-17 L-6,-10 L-12,-4 M4,-10 L10,-6" fill="none" stroke="var(--ink)" strokeWidth="0.8" opacity="0.4" strokeLinecap="round"/>
    {/* blade */}
    <path d="M-2.2,-18 V-35 H2.2 V-18 Z" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.2" strokeLinejoin="round"/>
    <path d="M0,-19 V-34" stroke="var(--slate)" strokeWidth="0.9"/>
    <path d="M-1.2,-33 V-22" stroke="#ffffff" strokeWidth="0.6"/>
    {/* crossguard */}
    <path d="M-9,-36.5 Q-10,-38.5 -8,-38.5 H8 Q10,-38.5 9,-36.5 L8,-35 H-8 Z" fill="var(--gold)" stroke="var(--ink)" strokeWidth="1.2" strokeLinejoin="round"/>
    {/* grip */}
    <rect x="-1.8" y="-46" width="3.6" height="7.5" rx="0.8" fill="var(--wood)" stroke="var(--ink)" strokeWidth="1.1"/>
    <path d="M-1.8,-44 l3.6,1.2 M-1.8,-42 l3.6,1.2 M-1.8,-40 l3.6,1.2" stroke="var(--ink)" strokeWidth="0.6" opacity="0.6"/>
    {/* pommel */}
    <circle cx="0" cy="-48.2" r="2.4" fill="var(--gold)" stroke="var(--ink)" strokeWidth="1.1"/>
    <path d="M3.5,-30 l1,-2 l1,2 l-1,2 Z" fill="var(--checkpoint-light)"/>
  </g>;
}

/** Mist drifting over Avalon's islet, and its apple trees. */
function Avalon() {
  const appleTree = (x: number, size: number) => <g transform={`translate(${x},0) scale(${size})`}>
    <path d="M-1.5,0 v-10 h3 v10 Z" fill="var(--wood)" {...thinInk} />
    <circle cx="0" cy="-16" r="9" fill="var(--leaf)" {...ink} />
    {[[-4, -18], [3, -13], [4, -20], [-3, -12]].map(([cx, cy]) => <circle key={`${cx},${cy}`} cx={cx} cy={cy} r="1.5" fill="var(--vermilion)" />)}
  </g>;
  return <g>
    {appleTree(-24, 0.9)}
    {appleTree(26, 0.8)}
    <g className="england-mist" opacity="0.75">
      <path d="M-42,-6 Q-20,-12 0,-6 Q20,0 42,-6" fill="none" stroke="var(--paper)" strokeWidth="5" strokeLinecap="round" />
      <path d="M-30,-26 Q-10,-32 10,-26 Q24,-22 36,-28" fill="none" stroke="var(--paper)" strokeWidth="4" strokeLinecap="round" />
      <path d="M-36,-44 Q-20,-48 -4,-44" fill="none" stroke="var(--paper)" strokeWidth="3" strokeLinecap="round" />
    </g>
  </g>;
}

/** The Major Oak in Sherwood, with an archery target and an arrow in its gold. */
function Sherwood() {
  return <g>
    <ellipse cx="-6" cy="0" rx="24" ry="4" fill="var(--ink)" opacity="0.15" />
    <path d="M-12,0 Q-8,-10 -9,-22 L-15,-30 M-9,-22 Q-6,-28 0,-30 M-4,0 Q-4,-12 -3,-24 L6,-32" fill="none" stroke="var(--wood)" strokeWidth="5" strokeLinecap="round" />
    <path d="M-13,0 Q-9,-12 -10,-24 L-3,-25 Q-4,-12 -3,0 Z" fill="var(--wood)" {...thinInk} />
    {[[-20, -34, 12], [0, -40, 14], [-10, -48, 12], [12, -32, 11], [-24, -24, 8]].map(([cx, cy, r]) =>
      <circle key={`${cx},${cy}`} cx={cx} cy={cy} r={r} fill="var(--grass-shade)" {...ink} />)}
    {[[-14, -40], [4, -44], [8, -30], [-20, -28]].map(([cx, cy]) => <path key={`${cx},${cy}`} d={`M${cx},${cy} q3,-3 6,0`} fill="none" stroke="var(--ink)" strokeWidth="0.8" opacity="0.35" />)}
    <path d="M22,0 L26,-14 M34,0 L30,-14" stroke="var(--wood)" strokeWidth="2" strokeLinecap="round" />
    <circle cx="28" cy="-16" r="7" fill="var(--paper)" {...thinInk} />
    <circle cx="28" cy="-16" r="4.8" fill="var(--vermilion)" />
    <circle cx="28" cy="-16" r="2.4" fill="var(--gold)" />
    <path d="M28,-16 L36,-21" stroke="var(--wood)" strokeWidth="1.2" />
    <path d="M36,-21 l2,-2 M36,-21 l2.5,0" stroke="var(--leaf)" strokeWidth="1.2" strokeLinecap="round" />
  </g>;
}

/** Stonehenge: a horseshoe of trilithons (two standing stones under a lintel) inside a ring of stones. */
function Stonehenge() {
  const trilithon = (x: number, y: number, height: number) => <g key={`${x},${y}`}>
    <rect x={x - 7} y={y - height} width="5" height={height} rx="0.8" fill="var(--stone)" {...thinInk} />
    <rect x={x + 2} y={y - height} width="5" height={height} rx="0.8" fill="var(--stone)" {...thinInk} />
    <rect x={x - 8} y={y - height - 3.5} width="16" height="4" rx="0.8" fill="var(--stone)" {...thinInk} />
  </g>;
  const ring = Array.from({ length: 12 }, (_, index) => {
    const angle = (index / 12) * Math.PI * 2;
    return { x: Math.cos(angle) * 29, y: -6 + Math.sin(angle) * 7 };
  }).filter(stone => stone.y < -3).sort((a, b) => a.y - b.y);
  return <g>
    <ellipse cx="0" cy="-5" rx="32" ry="9" fill="var(--grass)" opacity="0.7" />
    {ring.map(stone => <rect key={`${stone.x},${stone.y}`} x={stone.x - 2} y={stone.y - 7} width="4" height="7" rx="0.8" fill="var(--stone)" {...thinInk} />)}
    {trilithon(-14, -9, 12)}
    {trilithon(4, -11, 14)}
    {trilithon(-22, -1, 13)}
    {trilithon(20, -2, 13)}
    <rect x="-6" y="-3" width="12" height="3.5" rx="1" fill="var(--stone)" {...thinInk} transform="rotate(-8)" />
    {[[-28, 4], [28, 4], [0, 4]].map(([x, y]) => <rect key={`${x}`} x={x - 2} y={y - 6} width="4" height="6" rx="0.8" fill="var(--stone)" {...thinInk} />)}
  </g>;
}

const UFFINGTON_LINES = [
  "M-28,2 C-14,-6 14,-6 26,-2", "M26,-2 C30,-8 34,-14 38,-16 L46,-15 M38,-16 L36,-20", "M-28,2 C-34,3 -38,6 -42,10",
  "M22,0 L30,8 L36,6 M16,1 L18,12", "M-20,2 L-28,10 L-24,14 M-14,1 L-10,12",
];

/** The Uffington White Horse: long, thin and beaked, cut in the chalk of its own hill. Drawn at 120 by 50 and scaled
 *  to the map. */
function WhiteHorse() {
  const chalk = { fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return <g transform="scale(0.8)">
    <path d="M-58,0 Q-40,-8 -26,-34 Q-10,-50 8,-48 Q30,-46 42,-28 Q52,-10 58,0 Z" fill="var(--grass)" stroke="var(--ink)" strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M8,-48 Q30,-46 42,-28 Q52,-10 58,0 L36,0 Q34,-24 8,-48 Z" fill="var(--ink)" opacity="0.08" />
    <g transform="translate(-2,-18) scale(0.68)">
      {UFFINGTON_LINES.map(d => <path key={d} d={d} {...chalk} stroke="var(--grass-shade)" strokeWidth="5.5" />)}
      {UFFINGTON_LINES.map(d => <path key={`${d}-chalk`} d={d} {...chalk} stroke="#ffffff" strokeWidth="3" />)}
      <circle cx="40" cy="-14" r="1" fill="var(--grass-shade)" />
    </g>
  </g>;
}

/** The white cliffs are part of the coast (EnglandArt.tsx); here, only the gulls wheeling above them. */
function WhiteCliffs() {
  return <path className="england-glide" d="M-14,-44 q3,-3 6,0 q3,-3 6,0 M8,-36 q2.5,-2.5 5,0 q2.5,-2.5 5,0" fill="none" stroke="var(--ink)" strokeWidth="1.2" strokeLinecap="round" />;
}

/** Glastonbury Tor: a steep terraced hill with St Michael's Tower on top. */
function GlastonburyTor() {
  return <g>
    <path d="M-42,0 Q-26,-6 -16,-34 Q-6,-54 6,-54 Q16,-50 22,-30 Q30,-6 42,0 Z" fill="var(--grass)" {...ink} />
    <path d="M6,-54 Q16,-50 22,-30 Q30,-6 42,0 L20,0 Q18,-24 6,-54 Z" fill="var(--ink)" opacity="0.1" />
    {["M-30,-10 Q0,-16 32,-8", "M-22,-24 Q2,-30 26,-20", "M-12,-40 Q4,-44 18,-38"].map(d => <path key={d} d={d} fill="none" stroke="var(--grass-shade)" strokeWidth="1.6" strokeLinecap="round" />)}
    <path d="M-8,0 Q-14,-8 -2,-14 Q8,-20 -4,-28 Q-12,-36 0,-44 L2,-52" fill="none" stroke="var(--sand)" strokeWidth="1.6" strokeLinecap="round" />
    <rect x="-4" y="-70" width="10" height="18" fill="var(--stone)" {...thinInk} />
    {[-4, 0.5, 5].map(x => <rect key={x} x={x - 0.5} y="-73" width="2" height="3" fill="var(--stone)" {...thinInk} strokeWidth="0.7" />)}
    <path d="M-0.5,-52 v-5 a1.5,1.5 0 0 1 3,0 v5 Z" fill="var(--wood)" {...thinInk} strokeWidth="0.7" />
    <path d="M0,-64 v-3 a1,1 0 0 1 2,0 v3 Z" fill="var(--slate)" />
  </g>;
}

/** A red dragon asleep on the mountainside: curled up with its tail round its front, bat wing folded, chin on its paw,
 *  snoring. Drawn at 140 by 80 and scaled to the map. */
function StGeorge() {
  return <g transform="translate(-5,0) scale(0.62)">
    <ellipse cx="0" cy="-1" rx="62" ry="6" fill="var(--ink)" opacity="0.15"/>
    <path d="M-30,-6 q-4,-10 6,-12 q8,2 6,12 Z" fill="color-mix(in srgb, var(--vermilion) 75%, var(--ink))" stroke="var(--ink)" strokeWidth="1.6" strokeLinejoin="round"/>
    <path d="M-47,-16 L-55,-22 L-44,-25 Z M-42,-28 L-46,-38 L-35,-34 Z M-32,-36 L-31,-47 L-23,-40 Z" fill="var(--gold)" stroke="var(--ink)" strokeWidth="1.2" strokeLinejoin="round"/>
    <path d="M-42,-2 C-50,-30 -14,-46 12,-38 C32,-32 40,-16 34,-2 Z" fill="var(--vermilion)" stroke="var(--ink)" strokeWidth="2" strokeLinejoin="round"/>
    <path d="M-30,-22 q3,-3 6,0 M-20,-30 q3,-3 6,0 M-24,-14 q3,-3 6,0 M-12,-20 q3,-3 6,0 M-2,-14 q3,-3 6,0 M8,-22 q3,-3 6,0" fill="none" stroke="var(--ink)" strokeWidth="0.8" opacity="0.4"/>
    {/* folded bat wing */}
    <path d="M12,-34 L2,-58 L-14,-74 Q-14,-62 -32,-66 Q-24,-56 -48,-50 Q-34,-42 -36,-28 Q-10,-24 12,-34 Z" fill="color-mix(in srgb, var(--maple) 80%, var(--paper))" stroke="var(--ink)" strokeWidth="1.7" strokeLinejoin="round"/>
    <g strokeLinecap="round" fill="none">
    <path d="M2,-58 L-14,-74 M2,-58 L-32,-66 M2,-58 L-48,-50" stroke="var(--ink)" strokeWidth="3.6"/>
    <path d="M2,-58 L-14,-74 M2,-58 L-32,-66 M2,-58 L-48,-50" stroke="color-mix(in srgb, var(--vermilion) 75%, var(--ink))" strokeWidth="2"/>
    <path d="M2,-58 L12,-34" stroke="var(--ink)" strokeWidth="4.4"/>
    <path d="M2,-58 L12,-34" stroke="color-mix(in srgb, var(--vermilion) 75%, var(--ink))" strokeWidth="2.6"/>
    </g>
    <path d="M1,-59 l1,-7 l3,6" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1" strokeLinejoin="round"/>
    {/* neck with lighter throat */}
    <path d="M24,-30 C40,-34 46,-20 46,-10" fill="none" stroke="var(--ink)" strokeWidth="15" strokeLinecap="round"/>
    <path d="M24,-30 C40,-34 46,-20 46,-10" fill="none" stroke="var(--vermilion)" strokeWidth="12" strokeLinecap="round"/>
    <path d="M28,-25 C38,-27 41,-18 41,-12" fill="none" stroke="var(--straw)" strokeWidth="4" strokeLinecap="round"/>
    <path d="M28,-37 l1,-6 l4,4 M36,-37 l3,-5 l2,6" fill="var(--gold)" stroke="var(--ink)" strokeWidth="1.2" strokeLinejoin="round"/>
    {/* front paw */}
    <path d="M28,-2 q0,-8 8,-8 q8,0 9,8 Z" fill="var(--vermilion)" stroke="var(--ink)" strokeWidth="1.6" strokeLinejoin="round"/>
    <path d="M32,-2 v-2 M36,-2 v-2.5 M40,-2 v-2" stroke="var(--paper)" strokeWidth="1.2" strokeLinecap="round"/>
    {/* head, resting on the paw */}
    <path d="M42,-7 C40,-20 50,-25 60,-22 C66,-20 70,-17 75,-15 C80,-13 80,-6 75,-5 L54,-4 C48,-3 43,-4 42,-7 Z" fill="var(--vermilion)" stroke="var(--ink)" strokeWidth="1.8" strokeLinejoin="round"/>
    <path d="M50,-7 Q62,-8 76,-8" fill="none" stroke="var(--ink)" strokeWidth="1" opacity="0.6"/>
    {/* horns sweeping back */}
    <path d="M49,-22 C44,-30 38,-32 32,-31 C38,-29 42,-25 45,-19 Z" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.3" strokeLinejoin="round"/>
    <path d="M56,-23 C54,-32 49,-36 43,-37 C49,-33 51,-28 52,-21 Z" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.3" strokeLinejoin="round"/>
    <path d="M42,-12 l-5,-1 l4,-3" fill="var(--gold)" stroke="var(--ink)" strokeWidth="1" strokeLinejoin="round"/>
    <path d="M54,-15 q3.5,2.5 7,0" fill="none" stroke="var(--ink)" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M53,-18.5 q4,-2 9,0" fill="none" stroke="var(--ink)" strokeWidth="1" opacity="0.6" strokeLinecap="round"/>
    <circle cx="76" cy="-12" r="1" fill="var(--ink)"/>
    {/* tail wrapping round the front */}
    <path d="M-40,-8 C-64,-6 -60,8 -26,5 C-6,3 10,6 22,4" fill="none" stroke="var(--ink)" strokeWidth="12" strokeLinecap="round"/>
    <path d="M-40,-8 C-64,-6 -60,8 -26,5 C-6,3 10,6 22,4" fill="none" stroke="var(--vermilion)" strokeWidth="9" strokeLinecap="round"/>
    <path d="M-36,0 l-1,-5 l5,2 M-22,-1 l1,-5 l4,4 M-8,-2 l2,-5 l3,5 M6,-1 l2,-5 l3,5" fill="var(--gold)" stroke="var(--ink)" strokeWidth="1" strokeLinejoin="round"/>
    <path d="M20,5 L32,-1 L30,5 L34,11 Z" fill="var(--gold)" stroke="var(--ink)" strokeWidth="1.3" strokeLinejoin="round"/>
    <g className="england-snore">
      <circle cx="83" cy="-14" r="2" fill="var(--paper)" opacity="0.8"/>
      <circle cx="87" cy="-20" r="3" fill="var(--paper)" opacity="0.6"/>
      <text x="89" y="-26" fontSize="8" fontWeight="900" fill="var(--ink)" opacity="0.6">z</text>
    </g>
  </g>;
}

/** A maypole on the green: a garland at the top and ribbons out to the dancers. */
function Maypole() {
  const ribbons = [{ x: -15, y: 0, colour: "var(--vermilion)" }, { x: -6, y: 3, colour: "var(--gold)" }, { x: 6, y: 3, colour: "var(--shallow)" }, { x: 15, y: 0, colour: "var(--leaf)" }];
  return <g>
    <ellipse cx="0" cy="1" rx="18" ry="4" fill="var(--ink)" opacity="0.12" />
    <path d="M-1.2,0 v-42 h2.4 v42 Z" fill="var(--paper)" {...thinInk} />
    {ribbons.map(ribbon => <g key={ribbon.x}>
      <path d={`M0,-40 Q${ribbon.x * 0.6},-20 ${ribbon.x},${ribbon.y - 6}`} fill="none" stroke={ribbon.colour} strokeWidth="1.6" strokeLinecap="round" />
      <circle cx={ribbon.x} cy={ribbon.y - 7.5} r="1.8" fill="var(--sand)" {...thinInk} strokeWidth="0.6" />
      <path d={`M${ribbon.x - 2},${ribbon.y} l2,-6 l2,6 Z`} fill={ribbon.colour} {...thinInk} strokeWidth="0.6" />
    </g>)}
    <ellipse cx="0" cy="-40" rx="5" ry="2" fill="none" stroke="var(--leaf)" strokeWidth="2" />
    <circle cx="0" cy="-44" r="2.2" fill="var(--gold)" {...thinInk} />
  </g>;
}

const DRAWINGS: Readonly<Record<EnglishLegendId, () => ReactElement>> = {
  "lady-of-the-lake": LadyOfTheLake,
  "sword-in-the-stone": SwordInTheStone,
  avalon: Avalon,
  sherwood: Sherwood,
  stonehenge: Stonehenge,
  "white-horse": WhiteHorse,
  "white-cliffs": WhiteCliffs,
  "glastonbury-tor": GlastonburyTor,
  "st-george": StGeorge,
  maypole: Maypole,
};

/** A legend's drawing, filling its box: `width` by `height` map units above its foot. */
export function LegendDrawing({ legend }: { legend: EnglishLegend }) {
  const Drawing = DRAWINGS[legend.id];
  return <svg aria-hidden="true" viewBox={`${-legend.width / 2} ${-legend.height} ${legend.width} ${legend.height}`} className="england-legend-art block h-full w-full overflow-visible"><Drawing /></svg>;
}
