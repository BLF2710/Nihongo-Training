// The people who live on an island going about their day: each walks a round of stops (straight along a row or a
// column from one to the next), does a job at each for a while, and gives way to the traveller when they walk up
// close in front. Pure (no three.js, no React, no browser), so it runs under node's test runner.
import type { Direction, IsBlocked, Vector } from "../errands/movement.ts";
import type { Rect } from "../errands/townMap.ts";

/** What a resident does at a stop. A stop with no time (`seconds` 0) is a corner they walk round. */
export const ACTIVITIES = ["stand", "sweep", "sit", "read", "wave", "hammer", "chop", "saw", "fish", "tend", "cheer"] as const;
export type Activity = typeof ACTIVITIES[number];

/** A stop on a resident's round: the tile they stand on, the way they face there, what they do and for how long. */
export type RoutineStop = { tile: Vector; facing: Direction; activity: Activity; seconds: number };

/** What a resident says when the traveller talks to them: who they are (in English), their `words` in the language
 *  the island teaches, and what those mean in the learner's own. */
export type ResidentTalk = { name: string; words: string; meaning: string };

/** Someone who lives on an island: how they look (`model`) and their round, walked over and over (from the last stop
 *  back to the first). One stop means they stay at it; only those can be talked to (`talk`), as they stay put. */
export type Resident = { id: string; model: string; round: readonly RoutineStop[]; talk?: ResidentTalk };

/** A resident the traveller can walk up to and talk to, where they stand. */
export type Talker = { id: string; tile: Vector; talk: ResidentTalk };

const isStandingStill = (resident: Resident): boolean => resident.round.length === 1;

/** The ground taken by the residents who stay at one spot, so nobody walks through them. */
export const groundOfStandingResidents = (residents: readonly Resident[]): Rect[] =>
  residents.filter(isStandingStill).map(({ round }) => ({ ...round[0].tile, width: 1, height: 1 }));

/** The residents with something to say who stay put, so they can be walked up to. */
export const talkersOf = (residents: readonly Resident[]): Talker[] =>
  residents.flatMap(resident => resident.talk && isStandingStill(resident) ? [{ id: resident.id, tile: resident.round[0].tile, talk: resident.talk }] : []);

/** How a resident stands this moment: where, facing which way, and walking, standing still or at their job. */
export type ResidentPose = { position: Vector; facing: Direction; motion: "walk" | "idle" | Activity };

/** Tiles a second: an unhurried stroll, a third of the traveller's walk. */
export const STROLL_SPEED = 1.5;
/** How near in front of them the traveller must be for a walking resident to stop and let them by, in tiles. */
export const GIVE_WAY_DISTANCE = 1.4;

export class TownLifeError extends Error {
  constructor(message: string) { super(message); this.name = "TownLifeError"; }
}

const middleOf = ({ x, y }: Vector): Vector => ({ x: x + 0.5, y: y + 0.5 });

/** The way to face to look from `from` towards `to` (along whichever axis is further). */
export function directionTowards(from: Vector, to: Vector): Direction {
  const dx = to.x - from.x, dy = to.y - from.y;
  if (Math.abs(dx) >= Math.abs(dy)) return dx < 0 ? "left" : "right";
  return dy < 0 ? "up" : "down";
}

/** The tiles walked from one tile to the next along a row or a column, both ends included; null if they're not on one. */
export function tilesBetween(from: Vector, to: Vector): Vector[] | null {
  if (from.x !== to.x && from.y !== to.y) return null;
  const steps = Math.abs(to.x - from.x) + Math.abs(to.y - from.y);
  const step = { x: Math.sign(to.x - from.x), y: Math.sign(to.y - from.y) };
  return Array.from({ length: steps + 1 }, (_, index) => ({ x: from.x + step.x * index, y: from.y + step.y * index }));
}

/** What's wrong with a resident's round, for checking content: a leg that isn't along a row or column, a tile on the
 *  way that can't be walked, a negative time. Empty when the round can be walked. */
export function roundProblems(resident: Resident, isBlocked: IsBlocked): string[] {
  const { id, round } = resident;
  if (round.length === 0) return [`${id} has no stops.`];
  if (resident.talk && round.length > 1) return [`${id} has something to say but walks about, so can't be walked up to.`];
  const problems = round.filter(stop => stop.seconds < 0).map(stop => `${id} stops for a negative time at ${stop.tile.x},${stop.tile.y}.`);
  const legs = round.length === 1 ? [[round[0], round[0]]] : round.map((stop, index) => [stop, round[(index + 1) % round.length]]);
  for (const [from, to] of legs) {
    const tiles = tilesBetween(from.tile, to.tile);
    if (!tiles) { problems.push(`${id} walks diagonally from ${from.tile.x},${from.tile.y} to ${to.tile.x},${to.tile.y}.`); continue; }
    const blocked = tiles.find(tile => isBlocked(tile.x, tile.y));
    if (blocked) problems.push(`${id} walks through ${blocked.x},${blocked.y}, which can't be walked.`);
  }
  return problems;
}

type Doing = { kind: "working"; stop: number; left: number } | { kind: "walking"; from: number; travelled: number };

/** One resident's day, stop after stop. `start` staggers them, so residents with the same kind of round don't move
 *  in step: they begin at that stop, already partway through its job by `startSeconds`. */
export class ResidentLife {
  private readonly round: readonly RoutineStop[];
  private doing: Doing;
  private position: Vector;
  private facing: Direction;

  constructor(resident: Resident, start: { stop: number; seconds: number } = { stop: 0, seconds: 0 }) {
    if (resident.round.length === 0) throw new TownLifeError(`${resident.id} has no stops.`);
    this.round = resident.round;
    const stop = ((start.stop % this.round.length) + this.round.length) % this.round.length;
    this.doing = { kind: "working", stop, left: Math.max(0, this.round[stop].seconds - start.seconds) };
    this.position = middleOf(this.round[stop].tile);
    this.facing = this.round[stop].facing;
  }

  /** How they stand now, without moving on. */
  get pose(): ResidentPose {
    if (this.doing.kind === "working") return { position: this.position, facing: this.facing, motion: this.round[this.doing.stop].activity };
    return { position: this.position, facing: this.facing, motion: "walk" };
  }

  /** Lives `seconds` on, with the traveller at `traveller`. */
  update(seconds: number, traveller: Vector): ResidentPose {
    if (this.round.length === 1) return this.pose;
    let left = seconds;
    // A long frame can finish a stop and walk on in the same update; each pass uses up some of it, or stops.
    for (let pass = 0; left > 0 && pass < this.round.length * 2; pass++) {
      if (this.doing.kind === "working") left = this.work(this.doing, left);
      else {
        const walked = this.walk(this.doing, left, traveller);
        if (walked === null) return { position: this.position, facing: this.facing, motion: "idle" };
        left = walked;
      }
    }
    return this.pose;
  }

  /** Works at a stop, and sets off for the next once the job's done; returns the time left over. */
  private work(doing: Extract<Doing, { kind: "working" }>, seconds: number): number {
    if (doing.left > seconds) { this.doing = { ...doing, left: doing.left - seconds }; return 0; }
    this.doing = { kind: "walking", from: doing.stop, travelled: 0 };
    return seconds - doing.left;
  }

  /** Walks towards the next stop; returns the time left over on arriving, 0 if still on the way, or null when they've
   *  stopped to let the traveller by. */
  private walk(doing: Extract<Doing, { kind: "walking" }>, seconds: number, traveller: Vector): number | null {
    const next = (doing.from + 1) % this.round.length;
    const from = middleOf(this.round[doing.from].tile), to = middleOf(this.round[next].tile);
    const length = Math.abs(to.x - from.x) + Math.abs(to.y - from.y);
    const heading = length === 0 ? this.round[next].facing : directionTowards(from, to);
    if (this.isInTheWay(traveller, heading)) {
      this.facing = directionTowards(this.position, traveller);
      return null;
    }
    const travelled = doing.travelled + seconds * STROLL_SPEED;
    this.facing = heading;
    if (travelled < length) {
      const share = travelled / length;
      this.position = { x: from.x + (to.x - from.x) * share, y: from.y + (to.y - from.y) * share };
      this.doing = { ...doing, travelled };
      return 0;
    }
    this.position = to;
    this.facing = this.round[next].facing;
    this.doing = { kind: "working", stop: next, left: this.round[next].seconds };
    return (travelled - length) / STROLL_SPEED;
  }

  /** Whether the traveller stands close in front of them, the way they're walking. */
  private isInTheWay(traveller: Vector, heading: Direction): boolean {
    const dx = traveller.x - this.position.x, dy = traveller.y - this.position.y;
    if (Math.hypot(dx, dy) > GIVE_WAY_DISTANCE) return false;
    const ahead = { up: -dy, down: dy, left: -dx, right: dx }[heading];
    return ahead > 0;
  }
}
