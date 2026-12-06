// The small creatures that make an island feel lived in: sparrows and crows pecking that fly off when the traveller
// comes near and come back once they've gone, chickens that scatter, sheep, cows and horses grazing, pigs rooting, butterflies fluttering, dragonflies
// darting over a pond and a cat asleep. Each only says where it is and how it holds itself; the scene draws them.
// Pure (no three.js, no React, no browser), so it runs under node's test runner. Positions are in tiles; `height` is
// how far above the ground.
import type { Vector } from "../errands/movement.ts";

export const CREATURE_KINDS = ["sparrow", "crow", "chicken", "sheep", "cow", "pig", "horse", "butterfly", "dragonfly", "cat"] as const;
export type CreatureKind = typeof CREATURE_KINDS[number];

/** Where some creatures of a kind live: `count` of them round `at` (a point in tiles), staying within `range` tiles
 *  of it (each kind has its own range unless said). */
export type CreatureSpot = { kind: CreatureKind; at: Vector; count: number; range?: number };

/** How a creature is this moment. `heading` turns it from facing south (radians, as people turn); `flap` is how far
 *  its wings are raised (0 to 1); `lean` tips it forward (pecking, grazing) or, for the sleeping cat, how full its
 *  breath is (0 to 1). */
export type CreaturePose = { x: number; z: number; height: number; heading: number; flap: number; lean: number; isVisible: boolean };

export interface Creature {
  update(seconds: number, traveller: Vector): CreaturePose;
}

type Random = () => number;

/** How near the traveller comes before birds take off, and before chickens scatter, in tiles. */
export const BIRD_SCARE_DISTANCE = 2.2;
export const CHICKEN_SCARE_DISTANCE = 1.6;
/** How long a scared bird flies before it's out of sight, and how long it then stays away, in seconds. */
export const FLIGHT_SECONDS = 3;
export const AWAY_SECONDS = 8;
const FLIGHT = { across: 3, up: 2.2 } as const;
/** Birds come back only once the traveller is this much further than the scare distance. */
const RETURN_MARGIN = 1.5;
const LANDING_SECONDS = 1.2;
const HOP = { seconds: 0.25, height: 0.12, reach: 0.35 } as const;
const DEFAULT_RANGE: Readonly<Record<CreatureKind, number>> = { sparrow: 0.8, crow: 1, chicken: 1.5, sheep: 2, cow: 2, pig: 1.5, horse: 2.5, butterfly: 1.2, dragonfly: 1.4, cat: 0 };

/** The heading (as people turn: 0 faces south, positive turns east) that faces along a move. */
export const headingOf = (dx: number, dz: number): number => Math.atan2(dx, dz);

/** A point within `range` of `home`, chosen by `random`. */
function pointNear(home: Vector, range: number, random: Random): Vector {
  const angle = random() * Math.PI * 2, distance = Math.sqrt(random()) * range;
  return { x: home.x + Math.cos(angle) * distance, y: home.y + Math.sin(angle) * distance };
}

const distanceBetween = (a: Vector, b: Vector) => Math.hypot(a.x - b.x, a.y - b.y);

type BirdState =
  | { kind: "pecking"; wait: number; hop: { from: Vector; to: Vector; time: number } | null }
  | { kind: "flying"; time: number; from: Vector; away: Vector }
  | { kind: "away"; time: number }
  | { kind: "landing"; time: number; to: Vector };

/** A sparrow or crow on the ground: hops about pecking, takes off away from the traveller when they come near, and
 *  lands again at home once they're gone. */
export class GroundBird implements Creature {
  private state: BirdState;
  private at: Vector;
  private heading: number;
  private height = 0;
  private readonly home: Vector;
  private readonly range: number;
  private readonly random: Random;

  constructor(home: Vector, range: number, random: Random) {
    this.home = home; this.range = range; this.random = random;
    this.at = pointNear(home, range, random);
    this.heading = random() * Math.PI * 2;
    this.state = { kind: "pecking", wait: random() * 2, hop: null };
  }

  update(seconds: number, traveller: Vector): CreaturePose {
    const state = this.state;
    if (state.kind === "pecking") return this.peck(state, seconds, traveller);
    if (state.kind === "flying") return this.fly(state, seconds);
    if (state.kind === "away") return this.stayAway(state, seconds, traveller);
    return this.land(state, seconds);
  }

  private pose(flap: number, lean: number, isVisible = true): CreaturePose {
    return { x: this.at.x, z: this.at.y, height: this.height, heading: this.heading, flap, lean, isVisible };
  }

  private peck(state: Extract<BirdState, { kind: "pecking" }>, seconds: number, traveller: Vector): CreaturePose {
    if (distanceBetween(this.at, traveller) < BIRD_SCARE_DISTANCE) {
      const dx = this.at.x - traveller.x, dy = this.at.y - traveller.y, length = Math.hypot(dx, dy) || 1;
      this.state = { kind: "flying", time: 0, from: this.at, away: { x: this.at.x + (dx / length) * FLIGHT.across, y: this.at.y + (dy / length) * FLIGHT.across } };
      this.heading = headingOf(dx, dy);
      return this.pose(1, 0);
    }
    if (state.hop) {
      const time = state.hop.time + seconds, share = Math.min(1, time / HOP.seconds);
      this.at = { x: state.hop.from.x + (state.hop.to.x - state.hop.from.x) * share, y: state.hop.from.y + (state.hop.to.y - state.hop.from.y) * share };
      this.height = Math.sin(share * Math.PI) * HOP.height;
      this.state = share >= 1 ? { kind: "pecking", wait: 0.6 + this.random() * 2, hop: null } : { ...state, hop: { ...state.hop, time } };
      return this.pose(0.3, 0);
    }
    const wait = state.wait - seconds;
    if (wait > 0) {
      this.state = { ...state, wait };
      // Pecking: a dip of the head now and then while it waits.
      return this.pose(0, Math.max(0, Math.sin(wait * 9)) * 0.6);
    }
    const goal = pointNear(this.home, this.range, this.random);
    const dx = goal.x - this.at.x, dy = goal.y - this.at.y, length = Math.hypot(dx, dy) || 1;
    const reach = Math.min(HOP.reach, length);
    const to = { x: this.at.x + (dx / length) * reach, y: this.at.y + (dy / length) * reach };
    this.heading = headingOf(dx, dy);
    this.state = { kind: "pecking", wait: 0, hop: { from: this.at, to, time: 0 } };
    return this.pose(0, 0);
  }

  private fly(state: Extract<BirdState, { kind: "flying" }>, seconds: number): CreaturePose {
    const time = state.time + seconds, share = Math.min(1, time / FLIGHT_SECONDS);
    this.at = { x: state.from.x + (state.away.x - state.from.x) * share, y: state.from.y + (state.away.y - state.from.y) * share };
    this.height = share * FLIGHT.up;
    if (share >= 1) { this.state = { kind: "away", time: 0 }; return this.pose(0, 0, false); }
    this.state = { ...state, time };
    return this.pose(1, 0);
  }

  private stayAway(state: Extract<BirdState, { kind: "away" }>, seconds: number, traveller: Vector): CreaturePose {
    const time = state.time + seconds;
    const to = pointNear(this.home, this.range, this.random);
    const isClear = distanceBetween(to, traveller) > BIRD_SCARE_DISTANCE + RETURN_MARGIN;
    this.state = time >= AWAY_SECONDS && isClear ? { kind: "landing", time: 0, to } : { kind: "away", time };
    return this.pose(0, 0, false);
  }

  private land(state: Extract<BirdState, { kind: "landing" }>, seconds: number): CreaturePose {
    const time = state.time + seconds, share = Math.min(1, time / LANDING_SECONDS);
    this.at = state.to;
    this.height = (1 - share) * FLIGHT.up * 0.6;
    if (share >= 1) { this.height = 0; this.state = { kind: "pecking", wait: 1, hop: null }; return this.pose(0, 0); }
    this.state = { ...state, time };
    return this.pose(1, 0);
  }
}

/** Something that strolls from point to point near home and stops a while at each: a chicken pecking (scattering
 *  from the traveller), or a sheep, a cow, a pig or a horse grazing (which don't mind them). */
export class Forager implements Creature {
  private at: Vector;
  private goal: Vector;
  private wait: number;
  private heading: number;
  private readonly home: Vector;
  private readonly range: number;
  private readonly random: Random;
  private readonly look: { speed: number; pause: number; scareDistance: number | null };

  constructor(home: Vector, range: number, random: Random, look: { speed: number; pause: number; scareDistance: number | null }) {
    this.home = home; this.range = range; this.random = random; this.look = look;
    this.at = pointNear(home, range, random);
    this.goal = this.at;
    this.wait = random() * look.pause;
    this.heading = random() * Math.PI * 2;
  }

  update(seconds: number, traveller: Vector): CreaturePose {
    const scare = this.look.scareDistance;
    const isScared = scare !== null && distanceBetween(this.at, traveller) < scare;
    if (isScared) this.fleeFrom(traveller);
    const speed = this.look.speed * (isScared ? 3 : 1);
    const dx = this.goal.x - this.at.x, dy = this.goal.y - this.at.y, length = Math.hypot(dx, dy);
    if (length > 0.01) {
      const step = Math.min(length, speed * seconds);
      this.at = { x: this.at.x + (dx / length) * step, y: this.at.y + (dy / length) * step };
      this.heading = headingOf(dx, dy);
      return { x: this.at.x, z: this.at.y, height: 0, heading: this.heading, flap: isScared ? 1 : 0, lean: 0, isVisible: true };
    }
    this.wait -= seconds;
    if (this.wait <= 0) {
      this.goal = pointNear(this.home, this.range, this.random);
      this.wait = this.look.pause * (0.5 + this.random());
    }
    return { x: this.at.x, z: this.at.y, height: 0, heading: this.heading, flap: 0, lean: Math.max(0, Math.sin(this.wait * 3)), isVisible: true };
  }

  /** Runs a little way off from the traveller, staying near home. */
  private fleeFrom(traveller: Vector): void {
    const dx = this.at.x - traveller.x, dy = this.at.y - traveller.y, length = Math.hypot(dx, dy) || 1;
    const away = { x: this.at.x + (dx / length) * 1.5, y: this.at.y + (dy / length) * 1.5 };
    const fromHome = distanceBetween(away, this.home), limit = this.range + 1;
    this.goal = fromHome <= limit ? away : { x: this.home.x + ((away.x - this.home.x) / fromHome) * limit, y: this.home.y + ((away.y - this.home.y) / fromHome) * limit };
  }
}

/** A butterfly fluttering in loops round its flowers, rising and dipping. */
export class Butterfly implements Creature {
  private time: number;
  private readonly home: Vector;
  private readonly range: number;
  private readonly speed: number;

  constructor(home: Vector, range: number, random: Random) {
    this.home = home; this.range = range * (0.6 + random() * 0.4);
    this.time = random() * 100;
    this.speed = 0.5 + random() * 0.4;
  }

  update(seconds: number): CreaturePose {
    this.time += seconds;
    const t = this.time * this.speed;
    const x = this.home.x + Math.sin(t) * this.range, z = this.home.y + Math.sin(t * 1.7) * this.range * 0.6;
    const heading = headingOf(Math.cos(t), Math.cos(t * 1.7) * 1.7 * 0.6);
    return { x, z, height: 0.6 + Math.sin(t * 2.3) * 0.25, heading, flap: (Math.sin(this.time * 22) + 1) / 2, lean: 0, isVisible: true };
  }
}

/** A dragonfly over water: hovers, then darts to another spot nearby. */
export class Dragonfly implements Creature {
  private at: Vector;
  private goal: Vector;
  private hover: number;
  private heading = 0;
  private time = 0;
  private readonly home: Vector;
  private readonly range: number;
  private readonly random: Random;

  constructor(home: Vector, range: number, random: Random) {
    this.home = home; this.range = range; this.random = random;
    this.at = pointNear(home, range, random);
    this.goal = this.at;
    this.hover = random();
  }

  update(seconds: number): CreaturePose {
    this.time += seconds;
    const dx = this.goal.x - this.at.x, dy = this.goal.y - this.at.y, length = Math.hypot(dx, dy);
    if (length > 0.01) {
      const step = Math.min(length, 4 * seconds);
      this.at = { x: this.at.x + (dx / length) * step, y: this.at.y + (dy / length) * step };
      this.heading = headingOf(dx, dy);
    } else if ((this.hover -= seconds) <= 0) {
      this.goal = pointNear(this.home, this.range, this.random);
      this.hover = 0.5 + this.random();
    }
    return { x: this.at.x, z: this.at.y, height: 0.45 + Math.sin(this.time * 3) * 0.05, heading: this.heading, flap: (Math.sin(this.time * 40) + 1) / 2, lean: 0, isVisible: true };
  }
}

/** A cat curled up asleep, breathing slowly. */
export class SleepingCat implements Creature {
  private time: number;
  private readonly at: Vector;
  private readonly heading: number;

  constructor(at: Vector, random: Random) {
    this.at = at;
    this.time = random() * 10;
    this.heading = random() * Math.PI * 2;
  }

  update(seconds: number): CreaturePose {
    this.time += seconds;
    return { x: this.at.x, z: this.at.y, height: 0, heading: this.heading, flap: 0, lean: (Math.sin(this.time * 1.6) + 1) / 2, isVisible: true };
  }
}

const CHICKEN = { speed: 0.6, pause: 2, scareDistance: CHICKEN_SCARE_DISTANCE } as const;
const SHEEP = { speed: 0.3, pause: 6, scareDistance: null } as const;
const COW = { speed: 0.25, pause: 9, scareDistance: null } as const;
const PIG = { speed: 0.35, pause: 4, scareDistance: null } as const;
const HORSE = { speed: 0.4, pause: 7, scareDistance: null } as const;

type CreatureMaker = (home: Vector, range: number, random: Random) => Creature;
const MAKERS: Readonly<Record<CreatureKind, CreatureMaker>> = {
  sparrow: (home, range, random) => new GroundBird(home, range, random),
  crow: (home, range, random) => new GroundBird(home, range, random),
  chicken: (home, range, random) => new Forager(home, range, random, CHICKEN),
  sheep: (home, range, random) => new Forager(home, range, random, SHEEP),
  cow: (home, range, random) => new Forager(home, range, random, COW),
  pig: (home, range, random) => new Forager(home, range, random, PIG),
  horse: (home, range, random) => new Forager(home, range, random, HORSE),
  butterfly: (home, range, random) => new Butterfly(home, range, random),
  dragonfly: (home, range, random) => new Dragonfly(home, range, random),
  cat: (home, _range, random) => new SleepingCat(home, random),
};

/** The creatures living at a spot. */
export function creaturesAt({ kind, at, count, range = DEFAULT_RANGE[kind] }: CreatureSpot, random: Random): Creature[] {
  return Array.from({ length: count }, () => MAKERS[kind](at, range, random));
}
