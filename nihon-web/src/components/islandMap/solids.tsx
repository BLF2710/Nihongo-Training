// Things on the maps drawn as solids in a shallow oblique view, shared by the Japanese island map (IslandArt.tsx) and
// the English map (englishMap/EnglandArt.tsx). Colours are the island map's (IslandMap.css).

import { DEPTH, LIGHT, SHADE } from "./solidView";

const ink = { stroke: "var(--ink)", strokeWidth: 2, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

// Built things on Practice, Games and Review are drawn as solids in the islands' shallow oblique view: depth runs up and
// to the right, tops catch the light, right-hand sides are in shade, and each stands on a soft shadow.

export type BoxProps = { x: number; y: number; width: number; height: number; depth: number; fill: string };

/** A block seen from the front and above: front face, lit top and shaded side. (x, y) is its front bottom-left corner. */
export function Box({ x, y, width, height, depth, fill }: BoxProps) {
  const dx = depth * DEPTH.x;
  const dy = depth * DEPTH.y;
  const top = y - height;
  const right = x + width;
  const side = `M${right},${y} L${right + dx},${y + dy} L${right + dx},${top + dy} L${right},${top} Z`;
  const lid = `M${x},${top} L${right},${top} L${right + dx},${top + dy} L${x + dx},${top + dy} Z`;
  return <g>
    <path d={side} fill={fill} {...ink} strokeWidth="1.2" />
    <path d={side} fill="var(--ink)" opacity={SHADE} />
    <path d={lid} fill={fill} {...ink} strokeWidth="1.2" />
    <path d={lid} fill="var(--paper)" opacity={LIGHT} />
    <rect x={x} y={top} width={width} height={height} fill={fill} {...ink} strokeWidth="1.2" />
  </g>;
}

export type RoofProps = { x: number; y: number; width: number; depth: number; height: number; ridge: number; fill: string };

/** A hipped roof over a width × depth frame whose front eave runs right from (x, y). `ridge` is the ridge's share of the
 *  width: 0 makes a pyramid roof. */
export function HipRoof({ x, y, width, depth, height, ridge, fill }: RoofProps) {
  const dx = depth * DEPTH.x;
  const dy = depth * DEPTH.y;
  const centre = x + width / 2 + dx / 2;
  const ridgeY = y + dy / 2 - height;
  const half = (width * ridge) / 2;
  const front = `M${x},${y} L${x + width},${y} L${centre + half},${ridgeY} L${centre - half},${ridgeY} Z`;
  const side = `M${x + width},${y} L${x + width + dx},${y + dy} L${centre + half},${ridgeY} Z`;
  return <g>
    <path d={side} fill={fill} {...ink} strokeWidth="1.3" />
    <path d={side} fill="var(--ink)" opacity={SHADE} />
    <path d={front} fill={fill} {...ink} strokeWidth="1.3" />
    <path d={`M${x + 2},${y - 1.5} L${x + width - 2},${y - 1.5}`} stroke="var(--paper)" strokeWidth="1" opacity="0.35" />
  </g>;
}

/** A round wooden post, outlined in ink, from (x, y) up by `height`. */
export function Post({ x, y, height, width = 3 }: { x: number; y: number; height: number; width?: number }) {
  return <g>
    <line x1={x} y1={y} x2={x} y2={y - height} stroke="var(--ink)" strokeWidth={width + 1.6} strokeLinecap="round" />
    <line x1={x} y1={y} x2={x} y2={y - height} stroke="var(--wood)" strokeWidth={width} strokeLinecap="round" />
  </g>;
}

export function GroundShadow({ x, y, rx }: { x: number; y: number; rx: number }) {
  return <ellipse cx={x} cy={y} rx={rx} ry={rx * 0.3} fill="var(--ink)" opacity="0.15" />;
}

/** A short round thing (a stone basin, a drum) seen from above: its side, then its lit top. */
export function Cylinder({ x, y, rx, height, fill }: { x: number; y: number; rx: number; height: number; fill: string }) {
  const ry = rx * 0.38;
  return <g transform={`translate(${x},${y})`}>
    <path d={`M${-rx},${-height} V0 A${rx},${ry} 0 0 0 ${rx},0 V${-height} Z`} fill={fill} {...ink} strokeWidth="1.3" />
    <path d={`M${rx * 0.3},${-height} V${ry * 0.9} A${rx},${ry} 0 0 0 ${rx},0 V${-height} Z`} fill="var(--ink)" opacity={SHADE} />
    <ellipse cy={-height} rx={rx} ry={ry} fill={fill} {...ink} strokeWidth="1.3" />
    <ellipse cy={-height} rx={rx} ry={ry} fill="var(--paper)" opacity={LIGHT} />
  </g>;
}

export function Pine({ x, y, size }: { x: number; y: number; size: number }) {
  return <g transform={`translate(${x},${y}) scale(${size})`}>
    <line x1="0" y1="0" x2="0" y2="-12" stroke="var(--wood)" strokeWidth="4" />
    <path d="M-16,-10 L0,-34 L16,-10 Z M-12,-24 L0,-46 L12,-24 Z" fill="var(--leaf)" {...ink} strokeWidth="1.5" />
  </g>;
}
