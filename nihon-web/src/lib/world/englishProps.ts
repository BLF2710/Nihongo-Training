// The small things that make an English village a place people live in, rather than buildings standing in a field:
// lamp posts along the street, a hanging sign naming each shop, picket fences and hedges round the gardens, flower
// beds, market stalls, benches and the maypole on the green. They're built in code (components/world3d/english), as
// the KayKit pack has none of them. Each blocks the ground it stands on. Pure (no three.js, no browser).
import type { Direction, Vector } from "../errands/movement.ts";
import type { ModelPlacement } from "./islandModels.ts";

export const ENGLISH_PROP_KINDS = [
  "lamp-post", "hanging-sign", "picket-fence", "hedge", "flower-bed", "bench", "maypole",
  "stall-apples", "stall-bread", "stall-cloth",
] as const;
export type EnglishPropKind = (typeof ENGLISH_PROP_KINDS)[number];

/** The ground a piece takes when it faces south: across its front, and from front to back, in tiles. A row piece
 *  (fence, hedge, flower bed) runs as far as it's told. */
const GROUND: Readonly<Record<EnglishPropKind, { width: number; depth: number }>> = {
  "lamp-post": { width: 1, depth: 1 }, "hanging-sign": { width: 1, depth: 1 }, maypole: { width: 1, depth: 1 },
  bench: { width: 2, depth: 1 }, "picket-fence": { width: 1, depth: 1 }, hedge: { width: 1, depth: 1 }, "flower-bed": { width: 1, depth: 1 },
  "stall-apples": { width: 3, depth: 2 }, "stall-bread": { width: 3, depth: 2 }, "stall-cloth": { width: 3, depth: 2 },
};
const ROWS: ReadonlySet<EnglishPropKind> = new Set<EnglishPropKind>(["picket-fence", "hedge", "flower-bed"]);

const MODEL_PREFIX = "english:";
export const englishPropModel = (kind: EnglishPropKind): string => `${MODEL_PREFIX}${kind}`;

/** The kind of an English piece's model name, or null for any other model (a KayKit building, say). */
export function englishPropOf(model: string): EnglishPropKind | null {
  if (!model.startsWith(MODEL_PREFIX)) return null;
  const kind = model.slice(MODEL_PREFIX.length);
  return ENGLISH_PROP_KINDS.find(known => known === kind) ?? null;
}

export class UnnamedSignError extends Error {
  constructor() { super("A hanging sign needs the name painted on it."); this.name = "UnnamedSignError"; }
}

/** `length`: how many tiles a row piece runs (east, or south when it faces east or west). `sign`: a hanging sign's
 *  words. */
type EnglishPropOptions = { facing?: Direction; length?: number; sign?: string };

const isSideways = (facing: Direction | undefined) => facing === "left" || facing === "right";

/** An English piece with the north-west corner of its ground at `corner`. Built in tiles, so drawn at scale 1. */
export function englishProp(kind: EnglishPropKind, corner: Vector, { facing, length, sign }: EnglishPropOptions = {}): ModelPlacement {
  if (kind === "hanging-sign" && !sign?.trim()) throw new UnnamedSignError();
  const ground = GROUND[kind];
  const across = ROWS.has(kind) ? Math.max(1, length ?? 1) : ground.width;
  const [width, height] = isSideways(facing) ? [ground.depth, across] : [across, ground.depth];
  return { model: englishPropModel(kind), at: { ...corner, width, height }, scale: 1, ...(facing ? { facing } : {}), ...(sign ? { sign } : {}) };
}
