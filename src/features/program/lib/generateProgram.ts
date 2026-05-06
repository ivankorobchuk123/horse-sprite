// src/features/program/lib/generateProgram.ts
// Pure program generator. Given >= 10 horses and an optional seeded RNG,
// returns a Program of exactly 6 frozen Rounds at distances 1200..2200m,
// each with 10 distinct horse ids drawn independently per round.
//
// PROG-01: 6 rounds, fixed distance sequence
// PROG-02: 10 distinct horses per round, composition varies across rounds
// TEST-03: covered by ./generateProgram.spec.ts (single source of truth for the contract)

import type { Horse, Round, Program } from '@/types';

/**
 * Locked distance sequence per UI-SPEC + REQUIREMENTS PROG-01.
 * Index aligned with Round.index (0..5).
 */
export const ROUND_DISTANCES: readonly [1200, 1400, 1600, 1800, 2000, 2200] = Object.freeze([
  1200, 1400, 1600, 1800, 2000, 2200,
] as const);

/**
 * Fisher–Yates partial shuffle: returns the first `take` elements of a
 * uniformly-random permutation of `source`, using the supplied `rng`.
 * Mutates a local copy; does not touch the input array.
 */
function sample<T>(source: ReadonlyArray<T>, take: number, rng: () => number): T[] {
  const pool = source.slice();
  const out: T[] = [];
  for (let i = 0; i < take; i++) {
    const j = i + Math.floor(rng() * (pool.length - i));
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
    out.push(pool[i]);
  }
  return out;
}

/**
 * Build a 6-round program. Each round samples 10 horses independently from the
 * supplied pool (rounds may share horses, but no duplicates within a round).
 *
 * @param horses Horse pool. Must contain at least 10 entries.
 * @param rng    PRNG returning numbers in [0, 1). Defaults to Math.random.
 * @throws       Error when horses.length < 10.
 */
export function generateProgram(
  horses: ReadonlyArray<Horse>,
  rng: () => number = Math.random,
): Program {
  if (horses.length < 10) {
    throw new Error(`generateProgram requires at least 10 horses (got ${horses.length})`);
  }

  const ids: ReadonlyArray<Horse['id']> = horses.map((horse) => horse.id);

  const rounds: Round[] = ROUND_DISTANCES.map((distance, index): Round => {
    const runners: ReadonlyArray<Horse['id']> = Object.freeze(sample(ids, 10, rng));
    return Object.freeze({
      index,
      distance,
      runners,
    });
  });

  return Object.freeze(rounds);
}
