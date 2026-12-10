import { FSRS_ALGORITHM } from "./fsrs";
import { SM2_ALGORITHM } from "./srsScheduler";
import type { SpacedRepetitionAlgorithm } from "./srsScheduler";

/** The spaced-repetition algorithms the review deck can use, by the name SRS_ALGORITHM gives. */
export const SRS_ALGORITHMS = { sm2: SM2_ALGORITHM, fsrs: FSRS_ALGORITHM } as const satisfies Record<string, SpacedRepetitionAlgorithm>;
export type SrsAlgorithmName = keyof typeof SRS_ALGORITHMS;
const DEFAULT_ALGORITHM: SrsAlgorithmName = "sm2";

const isAlgorithmName = (value: string): value is SrsAlgorithmName => Object.prototype.hasOwnProperty.call(SRS_ALGORITHMS, value);

/** SRS_ALGORITHM names an algorithm this server doesn't have. */
export class UnknownSrsAlgorithmError extends Error {
  constructor(name: string) {
    super(`SRS_ALGORITHM must be one of ${Object.keys(SRS_ALGORITHMS).join(", ")}, not "${name}".`);
    this.name = "UnknownSrsAlgorithmError";
  }
}

/** Factory: the algorithm SRS_ALGORITHM names (sm2 when unset), checked when the server starts. */
export function srsAlgorithmFromEnv(env: NodeJS.ProcessEnv = process.env): SpacedRepetitionAlgorithm {
  const name = env.SRS_ALGORITHM?.trim().toLowerCase() || DEFAULT_ALGORITHM;
  if (!isAlgorithmName(name)) throw new UnknownSrsAlgorithmError(name);
  return SRS_ALGORITHMS[name];
}
