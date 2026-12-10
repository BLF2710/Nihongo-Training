import type { ReactElement } from "react";
import type { JapaneseLegend, JapaneseLegendId } from "../../data/world/japaneseLegends";

// The legends' drawings on the island map, in island-drawing units with each one's foot at 0,0 (the box they fill is
// in data/world/japaneseLegends). Colours come from IslandMap.css, so they follow the time of day and dark mode.

const ink = { stroke: "var(--ink)", strokeWidth: 1.2, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const thin = { ...ink, strokeWidth: 0.8 };
const shadow = (rx: number) => <ellipse cx="0" cy="0.5" rx={rx} ry={rx * 0.3} fill="var(--ink)" opacity="0.15" />;

/** Rings on the water around something floating. */
function Ripples({ rx }: { rx: number }) {
  return <g fill="none" stroke="var(--foam)" strokeWidth="1.2">
    <ellipse cx="0" cy="0" rx={rx} ry={rx * 0.3} />
    <ellipse className="island-legend-ripple" cx="0" cy="0" rx={rx * 1.35} ry={rx * 0.42} opacity="0.6" />
  </g>;
}

/** The great peach floating down the river. */
function Momotaro() {
  return <g>
    <Ripples rx={13} />
    <g className="island-legend-bob">
      <path d="M0,-2 C-12,-2 -14,-14 -8,-19 C-4,-22 -1,-20 0,-18 C1,-20 4,-22 8,-19 C14,-14 12,-2 0,-2 Z" fill="var(--blossom)" {...ink} />
      <path d="M0,-18 Q-2,-10 0,-3" fill="none" stroke="var(--ink)" strokeWidth="0.8" opacity="0.5" />
      <path d="M-6,-16 Q-8,-11 -6,-7" fill="none" stroke="var(--paper)" strokeWidth="1.4" opacity="0.7" />
      <path d="M0,-19 Q4,-25 10,-23 Q6,-18 0,-19 Z" fill="var(--leaf)" {...thin} />
      <path d="M0,-19 Q-5,-24 -9,-21 Q-5,-17 0,-19 Z" fill="var(--leaf)" {...thin} />
    </g>
  </g>;
}

/** The turtle that carried Urashima to the Dragon Palace, swimming. */
function Urashima() {
  return <g>
    <Ripples rx={14} />
    <g className="island-legend-bob">
      <path d="M-11,-3 l-5,3 l4,-1 Z M9,-3 l6,3 l-5,-1 Z" fill="var(--leaf)" {...thin} />
      <path d="M11,-6 Q16,-8 17,-5 Q16,-2 11,-3 Z" fill="var(--leaf)" {...thin} />
      <circle cx="15.2" cy="-5.6" r="0.6" fill="var(--ink)" />
      <path d="M-12,-3 Q-11,-13 0,-14 Q11,-13 12,-3 Z" fill="color-mix(in srgb, var(--leaf) 70%, var(--wood))" {...ink} />
      <path d="M-4,-12 l-2,4 l2,4 h8 l2,-4 l-2,-4 Z M-6,-8 h-5 M6,-8 h5 M-4,-4 l-2,1 M4,-4 l2,1" fill="none" stroke="var(--ink)" strokeWidth="0.7" opacity="0.6" />
      <rect x="-3" y="-19" width="6" height="5" rx="0.8" fill="var(--ink)" stroke="var(--gold)" strokeWidth="0.8" />
      <path d="M-3,-17 h6" stroke="var(--vermilion)" strokeWidth="0.9" />
    </g>
  </g>;
}

/** A cut bamboo stalk shining, with the tiny princess inside. */
function Kaguya() {
  return <g>
    {shadow(7)}
    <circle className="island-legend-glow" cx="0" cy="-14" r="10" fill="var(--checkpoint-light)" opacity="0.55" />
    <path d="M-3,0 V-22 L3,-25 V0 Z" fill="var(--leaf)" {...ink} />
    <path d="M-3,-8 h6 M-3,-16 h6" stroke="var(--ink)" strokeWidth="0.8" />
    <path d="M-3,-22 L3,-25" stroke="var(--gold)" strokeWidth="1.4" />
    <circle cx="0" cy="-19.6" r="1.3" fill="var(--paper)" {...thin} strokeWidth="0.5" />
    <path d="M-1.4,-20.4 Q0,-22 1.4,-20.4" fill="var(--ink)" />
    <path d="M3,-20 Q8,-24 9,-30 Q5,-27 3,-22 Z M-3,-12 Q-8,-14 -10,-19 Q-6,-17 -3,-14 Z" fill="var(--leaf)" {...thin} />
    {[[-7, -28], [7, -16], [-6, -6]].map(([x, y]) => <path key={x * y} className="island-legend-glint" d={`M${x},${y - 2} L${x + 0.6},${y - 0.6} L${x + 2},${y} L${x + 0.6},${y + 0.6} L${x},${y + 2} L${x - 0.6},${y + 0.6} L${x - 2},${y} L${x - 0.6},${y - 0.6} Z`} fill="var(--gold)" />)}
  </g>;
}

/** The moon rabbit pounding mochi in its mortar. */
function MoonRabbit() {
  return <g>
    {shadow(11)}
    <path d="M2,0 L3,-6 H13 L14,0 Z" fill="var(--wood)" {...ink} />
    <ellipse cx="8" cy="-6" rx="5" ry="1.6" fill="var(--wood)" {...ink} />
    <ellipse cx="8" cy="-6.4" rx="3.4" ry="1" fill="var(--paper)" />
    <g className="island-legend-pound">
      <path d="M-1,-16 L7,-9" stroke="var(--wood)" strokeWidth="1.4" strokeLinecap="round" />
      <rect x="5" y="-12" width="5" height="3.2" rx="0.8" transform="rotate(40 7.5 -10.4)" fill="var(--wood)" {...thin} />
    </g>
    <ellipse cx="-5" cy="-5" rx="5.5" ry="4.8" fill="var(--paper)" {...ink} />
    <circle cx="-3" cy="-11" r="3.4" fill="var(--paper)" {...ink} />
    <path d="M-4,-14 Q-7,-22 -4.6,-22 Q-2.6,-20 -2.6,-14 Z M-2,-14 Q-1,-21 1,-20 Q1.6,-17 -0.6,-13.6 Z" fill="var(--paper)" {...thin} />
    <path d="M-3.8,-19 v3" stroke="var(--blossom)" strokeWidth="0.9" />
    <circle cx="-1.6" cy="-11.4" r="0.55" fill="var(--ink)" />
    <circle cx="-10" cy="-4" r="1.4" fill="var(--paper)" {...thin} />
  </g>;
}

/** An Inari fox in stone on its plinth, with a red bib and a key in its mouth. */
function Kitsune() {
  return <g>
    {shadow(8)}
    <path d="M-7,0 V-5 H7 V0 Z" fill="var(--stone)" {...ink} />
    <path d="M-7,-5 L-5,-7 H9 L7,-5 Z" fill="color-mix(in srgb, var(--stone) 75%, var(--paper))" {...ink} />
    <path d="M4,-7 Q11,-10 9,-17 Q7,-21 5,-18 Q7,-13 2,-10 Z" fill="var(--paper)" {...ink} />
    <path d="M-4,-7 Q-6,-14 -2,-17 L2,-17 Q4,-12 3,-7 Z" fill="var(--paper)" {...ink} />
    <path d="M-3,-14 Q0,-11 3,-14 L2,-11 Q0,-9 -2,-11 Z" fill="var(--vermilion)" {...thin} />
    <path d="M-3.6,-17 L-4.2,-24 L-1.4,-20 M1.6,-20 L3.6,-24 L3.2,-17" fill="var(--paper)" {...thin} />
    <path d="M-3.6,-17 Q-4,-22 0,-22 Q4,-22 3.6,-17 Q2,-15 0,-14.6 Q-2,-15 -3.6,-17 Z" fill="var(--paper)" {...ink} />
    <path d="M-2.2,-19 l1,0.4 M2.2,-19 l-1,0.4" stroke="var(--vermilion)" strokeWidth="0.8" />
    <path d="M-1,-15.6 h5" stroke="var(--gold)" strokeWidth="1" />
    <circle cx="4.4" cy="-15.6" r="0.9" fill="none" stroke="var(--gold)" strokeWidth="0.7" />
  </g>;
}

/** A kappa sitting by its pond with a cucumber, the dish of water on its head. */
function Kappa() {
  return <g>
    <ellipse cx="-4" cy="-2" rx="12" ry="4" fill="var(--shallow)" {...ink} />
    <path d="M-10,-2 q2,-1 4,0 M-3,-3 q2,-1 4,0" fill="none" stroke="var(--foam)" strokeWidth="0.8" />
    <ellipse cx="9" cy="-6" rx="5" ry="5.5" fill="color-mix(in srgb, var(--leaf) 60%, var(--wood))" {...ink} />
    <ellipse cx="9" cy="-6.5" rx="4" ry="5" fill="var(--leaf)" {...thin} />
    <path d="M6,-2 l-2,2 M12,-2 l2,2" stroke="var(--ink)" strokeWidth="1" />
    <circle cx="9" cy="-14.5" r="4.6" fill="var(--leaf)" {...ink} />
    <path d="M4.6,-16 l-1,-1.6 l1.8,0.4 l0.2,-1.6 l1.4,1 l0.6,-1.4 l1.2,1.2" fill="none" stroke="var(--ink)" strokeWidth="0.7" />
    <ellipse cx="9" cy="-18.6" rx="2.8" ry="1" fill="var(--paper)" {...thin} />
    <ellipse cx="9" cy="-18.8" rx="1.8" ry="0.5" fill="var(--shallow)" />
    <path d="M5.4,-13.8 L3,-13 L5.6,-12.4 Z" fill="var(--straw)" {...thin} />
    <circle cx="7.4" cy="-15.2" r="0.6" fill="var(--ink)" />
    <path d="M10,-8 L17,-11" stroke="var(--leaf)" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M10,-8 L17,-11" stroke="var(--ink)" strokeWidth="0.5" strokeDasharray="1 1.4" />
  </g>;
}

/** Bunbuku Chagama: the iron tea kettle with a tanuki's head, legs and tail. */
function Bunbuku() {
  return <g>
    {shadow(9)}
    <path d="M-7,0 l-1,-3 M-3,0 v-3 M3,0 v-3 M7,0 l1,-3" stroke="var(--wood)" strokeWidth="2" strokeLinecap="round" />
    <path d="M7,-6 Q15,-6 13,-1 Q11,1 9,-2" fill="color-mix(in srgb, var(--wood) 70%, var(--ink))" {...thin} />
    <path d="M-9,-3 Q-11,-11 -6,-13 H6 Q11,-11 9,-3 Z" fill="var(--slate)" {...ink} />
    <path d="M-9,-8 H9" stroke="var(--ink)" strokeWidth="0.8" opacity="0.5" />
    <path d="M-6,-13 Q0,-22 6,-13" fill="none" stroke="var(--ink)" strokeWidth="1" />
    <circle cx="0" cy="-15" r="4.4" fill="var(--wood)" {...ink} />
    <circle cx="-3.4" cy="-18.4" r="1.4" fill="var(--wood)" {...thin} />
    <circle cx="3.4" cy="-18.4" r="1.4" fill="var(--wood)" {...thin} />
    <path d="M-3.4,-15.6 Q-1.6,-17 -0.6,-15 Q-1.6,-13.6 -3.4,-15.6 Z M3.4,-15.6 Q1.6,-17 0.6,-15 Q1.6,-13.6 3.4,-15.6 Z" fill="color-mix(in srgb, var(--wood) 50%, var(--ink))" />
    <ellipse cx="0" cy="-13" rx="2" ry="1.4" fill="var(--paper)" />
    <circle cx="0" cy="-13.6" r="0.6" fill="var(--ink)" />
    <path className="island-legend-steam" d="M-8,-12 q-2,-3 0,-5 q2,-2 0,-5" fill="none" stroke="var(--steam)" strokeWidth="1.2" strokeLinecap="round" />
  </g>;
}

const TANZAKU = [
  { x: -8, y: -42, colour: "var(--vermilion)" }, { x: 7, y: -46, colour: "var(--gold)" }, { x: -5, y: -30, colour: "var(--blossom)" },
  { x: 9, y: -33, colour: "var(--shallow)" }, { x: -9, y: -20, colour: "var(--paper)" }, { x: 5, y: -22, colour: "var(--leaf)" },
] as const;

/** A Tanabata bamboo hung with paper wishes. */
function Tanabata() {
  return <g>
    {shadow(7)}
    <path d="M-1.4,0 Q-2,-30 0,-56 L2,-56 Q0,-30 1.4,0 Z" fill="var(--leaf)" {...ink} />
    {[-12, -24, -36, -48].map(y => <path key={y} d={`M-1.6,${y} h3.4`} stroke="var(--ink)" strokeWidth="0.7" />)}
    <path d="M0,-44 Q-8,-46 -13,-44 M0,-36 Q8,-38 13,-36 M0,-26 Q-8,-28 -12,-24 M0,-16 Q7,-18 10,-15 M1,-52 Q6,-54 9,-50" fill="none" stroke="var(--leaf)" strokeWidth="1.1" />
    {[[-13, -44, -20], [13, -36, 20], [-12, -24, -30], [10, -15, 30], [9, -50, 20], [-6, -50, -30]].map(([x, y, angle]) => <ellipse key={x * y} cx={x} cy={y} rx="3.4" ry="1.2" transform={`rotate(${angle} ${x} ${y})`} fill="var(--leaf)" {...thin} strokeWidth="0.5" />)}
    {TANZAKU.map(slip => <g key={slip.x * slip.y} className="island-legend-sway">
      <rect x={slip.x - 1.3} y={slip.y} width="2.6" height="7" fill={slip.colour} {...thin} strokeWidth="0.5" />
    </g>)}
  </g>;
}

/** Sōjōbō, the tengu of Mount Kurama: red face, long nose, wings and a feather fan. */
function Tengu() {
  return <g>
    {shadow(8)}
    <path d="M-3,-14 Q-13,-22 -12,-10 Q-9,-12 -6,-8 Z M3,-14 Q13,-22 12,-10 Q9,-12 6,-8 Z" fill="var(--slate)" {...ink} />
    <path d="M-4,0 L-3,-4 M4,0 L3,-4" stroke="var(--ink)" strokeWidth="1.4" />
    <path d="M-5,-2 Q-6,-10 -4,-15 H4 Q6,-10 5,-2 Z" fill="var(--paper)" {...ink} />
    <path d="M-4,-15 L0,-9 L4,-15" fill="none" stroke="var(--ink)" strokeWidth="0.8" />
    <circle cx="-1" cy="-10" r="1" fill="var(--vermilion)" /><circle cx="1" cy="-8" r="1" fill="var(--vermilion)" />
    <circle cx="0" cy="-19" r="4" fill="var(--vermilion)" {...ink} />
    <path d="M1,-19.4 L9,-17.6 L1,-17.8 Z" fill="var(--vermilion)" {...ink} strokeWidth="0.8" />
    <path d="M-3.4,-21 l2,0.6 M0.6,-21 l2,-0.2" stroke="var(--ink)" strokeWidth="0.8" />
    <path d="M-3,-17 Q-1,-14.6 1,-16.6" fill="none" stroke="var(--paper)" strokeWidth="0.9" />
    <rect x="-1.6" y="-24.6" width="3.2" height="2.2" fill="var(--ink)" />
    <g transform="rotate(-20 -7 -10)">
      <path d="M-7,-10 L-10,-17 Q-7,-19 -4,-17 Z" fill="var(--maple)" {...thin} />
      <path d="M-7,-10 v3" stroke="var(--wood)" strokeWidth="1" />
    </g>
  </g>;
}

const DRAWINGS: Readonly<Record<JapaneseLegendId, () => ReactElement>> = {
  momotaro: Momotaro,
  urashima: Urashima,
  kaguya: Kaguya,
  "moon-rabbit": MoonRabbit,
  kitsune: Kitsune,
  kappa: Kappa,
  bunbuku: Bunbuku,
  tanabata: Tanabata,
  tengu: Tengu,
};

/** A legend's drawing, filling its box: `width` by `height` island-drawing units above its foot. */
export function JapaneseLegendDrawing({ legend }: { legend: JapaneseLegend }) {
  const Drawing = DRAWINGS[legend.id];
  return <svg aria-hidden="true" viewBox={`${-legend.width / 2} ${-legend.height} ${legend.width} ${legend.height}`} className="island-legend-art block h-full w-full overflow-visible"><Drawing /></svg>;
}
