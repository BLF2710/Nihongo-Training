import { useId } from "react";
import type { ReactElement } from "react";
import {
  ENGLAND_CLIFFS, ENGLAND_COAST, ENGLAND_FIELDS, ENGLAND_HAMLETS, ENGLAND_HILLS, ENGLAND_ISLETS, ENGLAND_LOCH, ENGLAND_MOUNTAINS, ENGLAND_RIVER,
  ENGLAND_ROADS, ENGLAND_SHEEP, ENGLAND_VIEW, ENGLAND_WOODS, ENGLISH_PLACES, roadEndOf,
} from "../../data/world/englishMap";
import type { EnglishPlaceId } from "../../lib/englishMap";
import type { Point } from "../../lib/islandMap";
import { smoothClosedPath, smoothOpenPath } from "../../lib/svgPath";
import { Box, Cylinder, GroundShadow, HipRoof, Pine, Post } from "../islandMap/solids";
import { LIGHT, SHADE } from "../islandMap/solidView";

// The English map's art, drawn in the map's units (data/world/englishMap.ts) with the island map's colours
// (IslandMap.css), so it follows the time of day, and in its shallow oblique view (islandMap/solids.tsx): the land
// stands on a stepped shore, and buildings are solids with lit tops and shaded sides. The land is one drawing; each
// place's landmark is its own small drawing, so it can sit inside the place's button.

const ink = { stroke: "var(--ink)", strokeWidth: 2, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const thinInk = { ...ink, strokeWidth: 1.2 };
/** How far the shore drops below the grass, in map units, drawn in steps so it reads as a solid edge. */
const SHORE_DEPTH = 14;
const SHORE_STEP = 2;
/** The shore round the white cliffs, and what it fades back to past their reach: its steps, the dark foot of the
 *  shore and the beach on top. The colours change over the last part of the reach, from CLIFF_EDGE. */
const CLIFF_COLOURS = [
  { id: "face", near: "var(--paper)", far: "var(--shore)" },
  { id: "foot", near: "color-mix(in srgb, var(--paper) 80%, var(--ink))", far: "var(--shore-dark)" },
  { id: "beach", near: "var(--grass)", far: "var(--sand)" },
] as const;
const CLIFF_EDGE = 0.8;
/** How far a road bends off the straight line between two places, as a share of its length. */
const ROAD_BEND = 0.12;
/** How many straight pieces a road is cut into to find where it crosses the river. */
const ROAD_SAMPLES = 48;
const BEACH_WIDTH = 8;
// Three ripple rings, evenly spaced through their animation (EnglandMap.css).
const RIPPLE_DELAYS = [0, -2, -4];
const CROP_FILL = { straw: "var(--straw)", grass: "var(--grass-shade)" } as const;
const ROOF_FILL = { slate: "var(--slate)", straw: "var(--straw)", vermilion: "var(--vermilion)" } as const;
/** Darker patches of grass on the highlands and the western moor, so the land isn't one flat green. */
const MOORS = [{ x: 520, y: 130, rx: 190, ry: 110 }, { x: 262, y: 548, rx: 96, ry: 74 }, { x: 860, y: 520, rx: 70, ry: 90 }];
/** An islet's outline: a circle pushed in and out at these points, so each looks hand drawn. */
const ISLET_WOBBLE = [1, 0.82, 1.1, 0.9, 1.05, 0.78, 1.12, 0.92];
const ISLET_RADIUS = 34;

const COAST = smoothClosedPath(ENGLAND_COAST);
const RIVER = smoothOpenPath(ENGLAND_RIVER);
const SHORE_STEPS = Array.from({ length: SHORE_DEPTH / SHORE_STEP }, (_, index) => SHORE_DEPTH - index * SHORE_STEP);

type Road = { from: Point; bend: Point; to: Point };

/** A gently bent road between two points. */
function roadBetween(from: Point, to: Point): Road {
  const middle = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
  return { from, to, bend: { x: middle.x + (to.y - from.y) * ROAD_BEND, y: middle.y - (to.x - from.x) * ROAD_BEND } };
}

const roadPath = ({ from, bend, to }: Road) => `M${from.x},${from.y} Q${bend.x},${bend.y} ${to.x},${to.y}`;

/** A point along a road, `t` from 0 (its start) to 1 (its end). */
function pointOnRoad({ from, bend, to }: Road, t: number): Point {
  const a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t;
  return { x: a * from.x + b * bend.x + c * to.x, y: a * from.y + b * bend.y + c * to.y };
}

/** Where two straight pieces cross, if they do. */
function crossingOf(p: Point, q: Point, r: Point, s: Point): Point | null {
  const d = (q.x - p.x) * (s.y - r.y) - (q.y - p.y) * (s.x - r.x);
  if (d === 0) return null;
  const t = ((r.x - p.x) * (s.y - r.y) - (r.y - p.y) * (s.x - r.x)) / d;
  const u = ((r.x - p.x) * (q.y - p.y) - (r.y - p.y) * (q.x - p.x)) / d;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? { x: p.x + t * (q.x - p.x), y: p.y + t * (q.y - p.y) } : null;
}

/** Where a road crosses the river, with the road's heading there in degrees, if it does. */
function bridgeOf(road: Road): { at: Point; angle: number } | null {
  for (let index = 0; index < ROAD_SAMPLES; index++) {
    const p = pointOnRoad(road, index / ROAD_SAMPLES), q = pointOnRoad(road, (index + 1) / ROAD_SAMPLES);
    for (let bank = 0; bank < ENGLAND_RIVER.length - 1; bank++) {
      const at = crossingOf(p, q, ENGLAND_RIVER[bank], ENGLAND_RIVER[bank + 1]);
      if (at) return { at, angle: (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI };
    }
  }
  return null;
}

const placeById = new Map(ENGLISH_PLACES.map(place => [place.id, place]));
const ROADS: Road[] = ENGLAND_ROADS.flatMap(([fromId, toId]) => {
  const from = placeById.get(fromId), to = placeById.get(toId);
  return from && to ? [roadBetween(roadEndOf(from), roadEndOf(to))] : [];
});
const BRIDGES = ROADS.flatMap(road => bridgeOf(road) ?? []);

/** An islet's coast, round its middle. */
function isletPath({ x, y, size }: { x: number; y: number; size: number }): string {
  const points = ISLET_WOBBLE.map((push, index) => {
    const angle = (index / ISLET_WOBBLE.length) * Math.PI * 2;
    return { x: x + Math.cos(angle) * ISLET_RADIUS * size * push * 1.3, y: y + Math.sin(angle) * ISLET_RADIUS * size * push * 0.8 };
  });
  return smoothClosedPath(points);
}

/** A round broadleaf tree: trunk, canopy with its shaded right side and a lit patch. */
function Oak({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return <g transform={`translate(${x},${y}) scale(${size})`}>
    <ellipse cx="2" cy="1" rx="9" ry="3" fill="var(--ink)" opacity="0.15" />
    <rect x="-1.8" y="-7" width="3.6" height="8" fill="var(--wood)" {...thinInk} />
    <circle cx="0" cy="-14" r="10" fill="var(--leaf)" {...thinInk} />
    <path d="M3,-23 A10,10 0 0 1 3,-5 A12,12 0 0 0 3,-23 Z" fill="var(--ink)" opacity={SHADE} />
    <circle cx="-4" cy="-17" r="3.5" fill="var(--paper)" opacity={LIGHT} />
  </g>;
}

const Tree = ({ x, y, isPine }: { x: number; y: number; isPine: boolean }) => isPine ? <Pine x={x} y={y} size={0.55} /> : <Oak x={x} y={y} />;

/** A rounded hill, lit on its left and shaded on its right. */
function Hill({ x, y, size }: { x: number; y: number; size: number }) {
  return <g transform={`translate(${x},${y}) scale(${size})`}>
    <path d="M-36,0 Q-22,-30 0,-32 Q22,-30 36,0 Z" fill="var(--grass-shade)" {...thinInk} />
    <path d="M4,-32 Q22,-30 36,0 L14,0 Q16,-18 4,-32 Z" fill="var(--ink)" opacity={SHADE * 0.6} />
    <path d="M-26,-10 Q-18,-24 -4,-27" fill="none" stroke="var(--paper)" strokeWidth="2" opacity={LIGHT} strokeLinecap="round" />
  </g>;
}

/** A rocky peak of the highlands with snow on its top, its right face in shade. */
function Mountain({ x, y, size }: { x: number; y: number; size: number }) {
  return <g transform={`translate(${x},${y}) scale(${size})`}>
    <path d="M-46,0 L-12,-54 L-2,-46 L10,-62 L46,0 Z" fill="var(--stone)" {...ink} />
    <path d="M10,-62 L46,0 L6,0 L16,-30 Z" fill="var(--ink)" opacity={SHADE} />
    <path d="M-12,-54 L-2,-46 L10,-62 L20,-46 L12,-42 L4,-48 L-4,-40 L-18,-45 Z" fill="var(--paper)" {...thinInk} />
    <path d="M-30,-14 L-20,-30 M-6,-8 L2,-24" stroke="var(--ink)" strokeWidth="1" opacity="0.35" strokeLinecap="round" />
  </g>;
}

/** A timber bridge carrying a road over the river, turned to the road's heading. */
function Bridge({ at, angle }: { at: Point; angle: number }) {
  return <g transform={`translate(${at.x},${at.y}) rotate(${angle})`}>
    <rect x="-12" y="-5" width="24" height="10" rx="1.5" fill="var(--wood)" {...thinInk} />
    {[-7, -2, 3, 8].map(x => <line key={x} x1={x} y1="-5" x2={x} y2="5" stroke="var(--ink)" strokeWidth="0.7" opacity="0.4" />)}
    <path d="M-12,-5 H12 M-12,5 H12" stroke="var(--ink)" strokeWidth="1.8" />
  </g>;
}

/** A ploughed field, tilted a little to lie on the land, with its furrows. */
function Field({ x, y, turn, crop }: { x: number; y: number; turn: number; crop: keyof typeof CROP_FILL }) {
  return <g transform={`translate(${x},${y}) rotate(${turn}) skewX(-14)`}>
    <rect x="-26" y="-12" width="52" height="24" rx="3" fill={CROP_FILL[crop]} {...thinInk} />
    {[-6, 0, 6].map(rowY => <line key={rowY} x1="-22" y1={rowY} x2="22" y2={rowY} stroke="var(--ink)" strokeWidth="0.8" opacity="0.3" />)}
  </g>;
}

function Sheep({ x, y }: Point) {
  return <g transform={`translate(${x},${y})`}>
    <ellipse cx="1" cy="2" rx="5" ry="1.6" fill="var(--ink)" opacity="0.15" />
    <ellipse cx="0" cy="-2" rx="4.5" ry="3.2" fill="var(--paper)" {...thinInk} />
    <circle cx="4.5" cy="-3" r="1.6" fill="var(--ink)" />
  </g>;
}

/** A small island offshore, on its own stepped shore: a copse on a wooded one, boulders on a rocky one. */
function Islet(islet: (typeof ENGLAND_ISLETS)[number]) {
  const coast = isletPath(islet);
  const { x, y, size } = islet;
  return <g>
    <path d={coast} transform={`translate(0,${SHORE_DEPTH * 0.6})`} fill="var(--shallow)" stroke="var(--shallow)" strokeWidth="16" strokeLinejoin="round" opacity="0.8" />
    <path d={coast} transform={`translate(0,${SHORE_DEPTH * 0.5})`} fill="var(--shore-dark)" {...ink} />
    <path d={coast} fill={islet.kind === "wooded" ? "var(--grass)" : "var(--sand)"} {...ink} />
    {islet.kind === "wooded"
      ? <><Pine x={x - 12 * size} y={y + 2} size={0.5 * size} /><Oak x={x + 10 * size} y={y + 4} size={0.85 * size} /><Pine x={x} y={y + 10 * size} size={0.45 * size} /></>
      : <><path d={`M${x - 18 * size},${y + 4} l8,-14 l9,4 l5,10 Z`} fill="var(--stone)" {...thinInk} /><path d={`M${x + 2},${y + 6} l7,-18 l10,6 l4,12 Z`} fill="var(--stone)" {...thinInk} /></>}
  </g>;
}

/** The land: shallows and ripples round a stepped shore, a beach just inside the coast, moors, then the highlands,
 *  hills, fields, the loch and river, the roads and their bridges, woods, cottages and sheep; islets offshore. */
export function EnglandLand() {
  const ids = { blur: useId(), clip: useId(), cliffs: useId() };
  return <svg aria-hidden="true" viewBox={`0 0 ${ENGLAND_VIEW.width} ${ENGLAND_VIEW.height}`} className="absolute inset-0 h-full w-full">
    <defs>
      <filter id={ids.blur} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9" /></filter>
      <clipPath id={ids.clip}><path d={COAST} /></clipPath>
      {/* The white cliffs are the island's own shore, white round their middle: its steps chalk, its beach grass. */}
      {CLIFF_COLOURS.map(({ id, near, far }) => <radialGradient key={id} id={`${ids.cliffs}-${id}`} gradientUnits="userSpaceOnUse" cx={ENGLAND_CLIFFS.x} cy={ENGLAND_CLIFFS.y} r={ENGLAND_CLIFFS.reach}>
        <stop offset={CLIFF_EDGE} style={{ stopColor: near }} /><stop offset="1" style={{ stopColor: far }} />
      </radialGradient>)}
    </defs>
    {ENGLAND_ISLETS.map(islet => <Islet key={`${islet.x},${islet.y}`} {...islet} />)}
    <g transform={`translate(0,${SHORE_DEPTH})`}>
      <path d={COAST} fill="var(--shallow)" stroke="var(--shallow)" strokeWidth="44" strokeLinejoin="round" filter={`url(#${ids.blur})`} />
      {RIPPLE_DELAYS.map(delay => <path key={delay} className="england-ripple" d={COAST} fill="none" stroke="var(--foam)" strokeWidth="1.6" style={{ animationDelay: `${delay}s` }} />)}
      <path className="england-foam" d={COAST} fill="none" stroke="var(--foam)" strokeWidth="7" strokeLinejoin="round" />
    </g>
    {SHORE_STEPS.map(depth => <path key={depth} d={COAST} transform={`translate(0,${depth})`} fill={`url(#${ids.cliffs}-${depth === SHORE_DEPTH ? "foot" : "face"})`} {...(depth === SHORE_DEPTH ? ink : {})} />)}
    <path d={COAST} fill="var(--grass)" />
    <g clipPath={`url(#${ids.clip})`} filter={`url(#${ids.blur})`}>
      {MOORS.map(moor => <ellipse key={`${moor.x},${moor.y}`} cx={moor.x} cy={moor.y} rx={moor.rx} ry={moor.ry} fill="var(--grass-shade)" opacity="0.55" />)}
    </g>
    <path d={COAST} fill="none" stroke={`url(#${ids.cliffs}-beach)`} strokeWidth={BEACH_WIDTH * 2} clipPath={`url(#${ids.clip})`} />
    <path d={COAST} fill="none" {...ink} />
    {ENGLAND_MOUNTAINS.map(mountain => <Mountain key={`${mountain.x},${mountain.y}`} {...mountain} />)}
    {ENGLAND_HILLS.map(hill => <Hill key={`${hill.x},${hill.y}`} {...hill} />)}
    {ENGLAND_FIELDS.map(field => <Field key={`${field.x},${field.y}`} {...field} />)}
    <ellipse cx={ENGLAND_LOCH.x} cy={ENGLAND_LOCH.y + 2} rx={ENGLAND_LOCH.rx + 2} ry={ENGLAND_LOCH.ry + 2} fill="var(--shore)" {...ink} />
    <ellipse cx={ENGLAND_LOCH.x} cy={ENGLAND_LOCH.y} rx={ENGLAND_LOCH.rx} ry={ENGLAND_LOCH.ry} fill="var(--shallow)" />
    <path d={`M${ENGLAND_LOCH.x - 14},${ENGLAND_LOCH.y - 4} h12 M${ENGLAND_LOCH.x + 4},${ENGLAND_LOCH.y + 3} h14`} stroke="var(--foam)" strokeWidth="1.5" strokeLinecap="round" />
    <path d={RIVER} transform="translate(0,2)" fill="none" stroke="var(--ink)" strokeWidth="11" strokeLinecap="round" />
    <path d={RIVER} fill="none" stroke="var(--shore)" strokeWidth="9" strokeLinecap="round" />
    <path d={RIVER} transform="translate(0,1.5)" fill="none" stroke="var(--shallow)" strokeWidth="6" strokeLinecap="round" />
    {ROADS.map(road => <g key={roadPath(road)}>
      <path d={roadPath(road)} transform="translate(0,1.5)" fill="none" stroke="var(--shore-dark)" strokeWidth="6" strokeLinecap="round" opacity="0.6" />
      <path d={roadPath(road)} fill="none" stroke="var(--sand)" strokeWidth="4.5" strokeLinecap="round" />
    </g>)}
    {BRIDGES.map(bridge => <Bridge key={`${bridge.at.x},${bridge.at.y}`} {...bridge} />)}
    {ENGLAND_WOODS.map(tree => <Tree key={`${tree.x},${tree.y}`} {...tree} />)}
    {ENGLAND_HAMLETS.map(home => <Cottage key={`${home.x},${home.y}`} x={home.x} y={home.y} roof={ROOF_FILL[home.roof]} />)}
    {ENGLAND_SHEEP.map(sheep => <Sheep key={`${sheep.x},${sheep.y}`} {...sheep} />)}
  </svg>;
}

// Landmarks are drawn round their foot at 0,0, rising to about y -80; the room below the foot is for the name label.
export const LANDMARK_VIEW_BOX = "-50 -80 100 115";

/** Battlements along a wall's top front edge, from x for `width`, at height y, each centred in its share of the wall. */
const MERLON_SHARE = 0.55;
function Merlons({ x, y, width }: { x: number; y: number; width: number }) {
  const count = Math.max(2, Math.round(width / 8));
  const step = width / count;
  const gap = (step * (1 - MERLON_SHARE)) / 2;
  return <>{Array.from({ length: count }, (_, index) => <Box key={index} x={x + index * step + gap} y={y} width={step * MERLON_SHARE} height={4} depth={3} fill="var(--stone)" />)}</>;
}

/** A round tower: its drum, a ring of battlements and an arrow slit. (x, y) is the middle of its foot. */
function RoundTower({ x, y, height }: { x: number; y: number; height: number }) {
  return <g>
    <Cylinder x={x} y={y} rx={10} height={height} fill="var(--stone)" />
    {[-8.75, -1.75, 5.25].map(dx => <rect key={dx} x={x + dx} y={y - height - 3} width="3.5" height="5" fill="var(--stone)" {...thinInk} />)}
    <rect x={x - 1.5} y={y - height * 0.6} width="3" height="7" rx="1.5" fill="var(--ink)" />
  </g>;
}

function Flag({ x, y }: Point) {
  return <g>
    <line x1={x} y1={y} x2={x} y2={y - 16} {...ink} strokeWidth="1.4" />
    <path d={`M${x},${y - 16} l12,3.5 l-12,3.5 Z`} fill="var(--vermilion)" {...thinInk} />
  </g>;
}

function Castle() {
  return <g>
    <GroundShadow x={0} y={0} rx={50} />
    <rect x={-14} y={-54} width={28} height={42} fill="var(--stone)" {...ink} />
    <path d="M-4,-30 v-8 a4,4 0 0 1 8,0 v8 Z" fill="var(--slate)" {...thinInk} />
    {[-14, -3, 8].map(x => <rect key={x} x={x} y={-59} width={6} height={5} fill="var(--stone)" {...thinInk} />)}
    <Flag x={0} y={-54} />
    <Box x={-34} y={0} width={68} height={22} depth={12} fill="var(--stone)" />
    <Merlons x={-34} y={-22} width={68} />
    <path d="M-8,0 v-11 a8,8 0 0 1 16,0 v11 Z" fill="var(--wood)" {...thinInk} />
    <path d="M-5,0 v-10 M0,0 v-12 M5,0 v-10" stroke="var(--ink)" strokeWidth="0.8" opacity="0.5" />
    <RoundTower x={-36} y={2} height={34} />
    <RoundTower x={36} y={2} height={34} />
  </g>;
}

/** Arched windows along a front face, at height y. */
function ArchedWindows({ xs, y }: { xs: readonly number[]; y: number }) {
  return <>{xs.map(x => <path key={x} d={`M${x},${y} v-7 a3,3 0 0 1 6,0 v7 Z`} fill="var(--slate)" {...thinInk} />)}</>;
}

function Abbey() {
  return <g>
    <GroundShadow x={0} y={0} rx={48} />
    <Box x={-42} y={-2} width={46} height={20} depth={18} fill="var(--paper)" />
    <HipRoof x={-45} y={-22} width={52} depth={18} height={14} ridge={0.85} fill="var(--slate)" />
    <ArchedWindows xs={[-36, -25, -14, -3]} y={-8} />
    <Box x={8} y={4} width={20} height={44} depth={16} fill="var(--paper)" />
    <HipRoof x={5} y={-40} width={26} depth={16} height={30} ridge={0} fill="var(--slate)" />
    <circle cx="18" cy="-28" r="4" fill="var(--gold)" {...thinInk} />
    <path d="M14,4 v-11 a4,4 0 0 1 8,0 v11 Z" fill="var(--wood)" {...thinInk} />
  </g>;
}

/** A cottage: whitewashed walls under a roof, with a door. (x, y) is the middle of its front foot. */
function Cottage({ x, y, roof }: { x: number; y: number; roof: string }) {
  return <g>
    <GroundShadow x={x + 4} y={y} rx={16} />
    <Box x={x - 11} y={y} width={22} height={13} depth={12} fill="var(--paper)" />
    <HipRoof x={x - 14} y={y - 13} width={28} depth={12} height={12} ridge={0.45} fill={roof} />
    <rect x={x - 3} y={y - 8} width="6" height="8" fill="var(--wood)" {...thinInk} />
    <rect x={x + 5} y={y - 10} width="4" height="4" fill="var(--shallow)" {...thinInk} strokeWidth="0.8" />
  </g>;
}

function Village() {
  return <g>
    <Box x={-10} y={-14} width={18} height={26} depth={12} fill="var(--paper)" />
    <HipRoof x={-12} y={-40} width={22} depth={12} height={28} ridge={0} fill="var(--slate)" />
    <path d="M3.5,-70 v-8 M0,-75 h7" {...ink} strokeWidth="1.6" />
    <ArchedWindows xs={[-4]} y={-22} />
    <Cottage x={-28} y={2} roof="var(--straw)" />
    <Cottage x={28} y={-2} roof="var(--vermilion)" />
    <Cottage x={0} y={6} roof="var(--straw)" />
  </g>;
}

/** A market stall: a counter of goods under a striped awning on posts. (x, y) is the middle of its front foot. */
function Stall({ x, y, awning }: { x: number; y: number; awning: string }) {
  return <g>
    <GroundShadow x={x + 4} y={y} rx={18} />
    <Post x={x - 12} y={y} height={26} width={2} />
    <Box x={x - 13} y={y} width={26} height={9} depth={10} fill="var(--wood)" />
    {[-7, 0, 7].map((dx, index) => <circle key={dx} cx={x + dx + 3} cy={y - 11} r="2.6" fill={["var(--maple)", "var(--leaf)", "var(--gold)"][index]} {...thinInk} strokeWidth="0.8" />)}
    <Post x={x + 12} y={y} height={26} width={2} />
    <HipRoof x={x - 16} y={y - 24} width={32} depth={12} height={8} ridge={0.9} fill={awning} />
    {[-10, -2, 6].map(dx => <path key={dx} d={`M${x + dx},${y - 24} l4,0 l1.5,-7 l-4,0 Z`} fill="var(--paper)" opacity="0.85" />)}
  </g>;
}

function Market() {
  return <g>
    <g transform="translate(0,-8)">
      <GroundShadow x={3} y={0} rx={14} />
      <Box x={-9} y={0} width={18} height={4} depth={12} fill="var(--stone)" />
      <Box x={-6} y={-4} width={12} height={4} depth={8} fill="var(--stone)" />
      <Box x={-2} y={-8} width={4} height={34} depth={3} fill="var(--stone)" />
      <Box x={-8} y={-34} width={16} height={3} depth={3} fill="var(--stone)" />
    </g>
    <Stall x={-28} y={2} awning="var(--vermilion)" />
    <Stall x={28} y={0} awning="var(--slate)" />
    <Box x={-6} y={8} width={7} height={6} depth={6} fill="var(--wood)" />
  </g>;
}

function Windmill() {
  return <g>
    <GroundShadow x={-20} y={2} rx={16} />
    <Cylinder x={-24} y={2} rx={10} height={38} fill="var(--paper)" />
    <path d="M-34,-36 Q-24,-50 -14,-36 Z" fill="var(--wood)" {...thinInk} />
    <path d="M-26,2 v-8 a2,2 0 0 1 4,0 v8 Z" fill="var(--wood)" {...thinInk} />
    <g transform="translate(-24,-38)">
      <g className="england-sails">
        {[0, 90, 180, 270].map(turn => <g key={turn} transform={`rotate(${turn})`}>
          <line x1="0" y1="0" x2="0" y2="-32" {...ink} strokeWidth="1.6" />
          <rect x="1" y="-30" width="7" height="24" fill="var(--paper)" {...thinInk} />
          <path d="M1,-24 h7 M1,-18 h7 M1,-12 h7" stroke="var(--ink)" strokeWidth="0.6" opacity="0.5" />
        </g>)}
        <circle cx="0" cy="0" r="2.5" fill="var(--ink)" />
      </g>
    </g>
  </g>;
}

function Farmstead() {
  return <g>
    <GroundShadow x={24} y={0} rx={26} />
    <Box x={4} y={0} width={32} height={20} depth={18} fill="var(--maple)" />
    <HipRoof x={1} y={-20} width={38} depth={18} height={15} ridge={0.8} fill="var(--wood)" />
    <path d="M14,0 v-13 h12 v13 M14,-13 l12,13 M26,-13 l-12,13" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1" />
    <Windmill />
    <Cylinder x={-2} y={6} rx={5} height={6} fill="var(--straw)" />
    <Cylinder x={8} y={9} rx={4.5} height={5} fill="var(--straw)" />
  </g>;
}

/** The harbour: a warehouse on the quay and a wooden pier reaching out to its foot on the water, where a ship is moored. */
function Harbour() {
  return <g>
    <g>
      {[-30, -18, -6].map(y => <g key={y}>
        <line x1="-5" y1={y + 2} x2="-5" y2={y + 8} {...ink} strokeWidth="2.6" /><line x1="5" y1={y + 2} x2="5" y2={y + 8} {...ink} strokeWidth="2.6" />
      </g>)}
      <path d="M-6,-36 L6,-36 L6,-1 L-6,-1 Z" fill="var(--wood)" {...thinInk} />
      <path d="M-6,-36 L6,-36 L6,-1 L-6,-1 Z" fill="var(--paper)" opacity={LIGHT} />
      <rect x="-6" y="-1" width="12" height="3" fill="var(--wood)" {...thinInk} />
      <rect x="-6" y="-1" width="12" height="3" fill="var(--ink)" opacity={SHADE} />
      {[-30, -24, -18, -12, -6].map(y => <line key={y} x1="-6" y1={y} x2="6" y2={y} stroke="var(--ink)" strokeWidth="0.7" opacity="0.4" />)}
    </g>
    <g transform="translate(-26,-32)">
      <GroundShadow x={4} y={0} rx={18} />
      <Box x={-14} y={0} width={26} height={18} depth={14} fill="var(--paper)" />
      <HipRoof x={-17} y={-18} width={32} depth={14} height={12} ridge={0.4} fill="var(--vermilion)" />
      <rect x="-5" y="-11" width="8" height="11" fill="var(--wood)" {...thinInk} />
    </g>
    <Box x={8} y={-28} width={7} height={6} depth={6} fill="var(--wood)" />
    <g className="england-ship">
      <path d="M10,-10 L46,-10 L40,0 L16,0 Z" fill="var(--wood)" {...ink} strokeWidth="1.4" />
      <path d="M30,-10 L46,-10 L40,0 L30,0 Z" fill="var(--ink)" opacity={SHADE} />
      <path d="M12,-10 L44,-10 L42,-7.5 L14,-7.5 Z" fill="var(--ink)" opacity="0.3" />
      <line x1="28" y1="-10" x2="28" y2="-54" {...ink} strokeWidth="1.6" />
      <path d="M29,-52 Q44,-36 29,-16 Z" fill="var(--paper)" {...thinInk} />
      <path d="M29,-52 Q36,-36 29,-16" fill="none" stroke="var(--ink)" strokeWidth="0.8" opacity="0.4" />
      <path d="M28,-54 l8,2.5 l-8,2.5 Z" fill="var(--vermilion)" />
    </g>
  </g>;
}

const LANDMARKS: Readonly<Record<EnglishPlaceId, () => ReactElement>> = {
  castle: Castle, abbey: Abbey, village: Village, market: Market, farmstead: Farmstead, harbour: Harbour,
};

/** A place's landmark, to fill its button. */
export function Landmark({ id }: { id: EnglishPlaceId }) {
  const Drawing = LANDMARKS[id];
  return <svg aria-hidden="true" viewBox={LANDMARK_VIEW_BOX} className="block h-full w-full overflow-visible"><Drawing /></svg>;
}
