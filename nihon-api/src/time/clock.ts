/** The current time, injected so rules that depend on it can be tested at a fixed moment. */
export interface Clock {
  now(): Date;
}

export const systemClock: Clock = { now: () => new Date() };

/** A clock stopped at one moment, for tests. */
export const fixedClock = (moment: Date): Clock => ({ now: () => new Date(moment.getTime()) });
