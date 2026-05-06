// src/features/race/lib/engine.ts
// Pure race-simulation math. The rAF loop in useRaceEngine (Plan 04-03) calls
// these functions per frame. Zero DOM access, zero Vue imports, zero store
// imports — testable with deterministic seeded RNG (TEST-02).
//
// Locked numerics per 04-UI-SPEC.md §Animation Contract. Plan 04-04 may tune
// BASE_SPEED_MPS ±20% during the human-verify checkpoint.

import type { Horse, RunnerPosition } from '@/types';

// ---------------------------------------------------------------------------
// Locked constants (UI-SPEC §Animation Contract — Speed function)
// ---------------------------------------------------------------------------

/** Base speed in metres per second. Locked baseline; tuneable ±20% at human-verify. */
export const BASE_SPEED_MPS = 60;

/** Condition=1 → 0.505x multiplier. */
export const CONDITION_FLOOR = 0.5;

/** Condition=100 → 1.0x multiplier. */
export const CONDITION_CEIL = 1.0;

/** Per-frame jitter range: ±25% — produces visible overtakes. */
export const NOISE_RANGE = 0.25;

// ---------------------------------------------------------------------------
// Pure functions
// ---------------------------------------------------------------------------

/**
 * Compute a runner's speed in metres-per-second for the current frame.
 *
 * Formula: BASE * (FLOOR + (condition/100) * (CEIL - FLOOR)) * (1 + noise)
 * where noise = (rng() - 0.5) * 2 * NOISE_RANGE  ∈ [-0.25, +0.25]
 *
 * RACE-06: weighted-random — higher condition raises mean speed; per-frame
 * noise produces overtakes so outcomes are non-deterministic.
 *
 * @param horse Runner with `condition` in [1, 100].
 * @param rng   PRNG returning numbers in [0, 1). Inject mulberry32(seed) for tests.
 */
export function computeSpeed(horse: Horse, rng: () => number): number {
  const conditionMultiplier =
    CONDITION_FLOOR + (horse.condition / 100) * (CONDITION_CEIL - CONDITION_FLOOR);
  const noise = (rng() - 0.5) * 2 * NOISE_RANGE;
  return BASE_SPEED_MPS * conditionMultiplier * (1 + noise);
}

/**
 * Advance a runner's distance by one frame and clamp at the finish line.
 *
 * RACE-07: delta-time multiplication makes movement framerate-independent —
 * 60 frames at 16ms each cover the same ground as 30 frames at 33ms each.
 *
 * @param currentDistance Metres covered so far this round.
 * @param speedMps        Output of computeSpeed for this frame.
 * @param dtSec           Frame delta in seconds (e.g. 0.016 for 60fps).
 * @param roundDistance   Round.distance — runner cannot exceed this.
 */
export function advancePosition(
  currentDistance: number,
  speedMps: number,
  dtSec: number,
  roundDistance: number,
): number {
  const next = currentDistance + speedMps * dtSec;
  return Math.min(roundDistance, next);
}

/**
 * Round-finished detector. RACE-08: round completes only when all 10 runners
 * have crossed the finish line.
 *
 * @returns true iff positions is non-empty AND every entry's distance >= roundDistance.
 */
export function detectFinish(
  positions: ReadonlyArray<RunnerPosition>,
  roundDistance: number,
): boolean {
  if (positions.length === 0) {
    return false;
  }
  return positions.every((position) => position.distance >= roundDistance);
}

// ---------------------------------------------------------------------------
// Seeded PRNG — exported so tests + Plan 04-03 + Phase 6 E2E share one RNG
// ---------------------------------------------------------------------------

/**
 * Mulberry32 — tiny 32-bit seedable PRNG. Same seed → identical sequence.
 *
 * Mirror of the seed used by Plan 03-01's program-generator spec; exported
 * here so the race engine spec asserts deterministic outcomes and Plan
 * 04-03's optional `rng` parameter can accept the same RNG for E2E tests.
 *
 * @param seed Any 32-bit integer.
 * @returns A function that yields numbers in [0, 1).
 */
export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return function (): number {
    state = (state + 0x6d2b79f5) >>> 0;
    let result = state;
    result = Math.imul(result ^ (result >>> 15), result | 1);
    result ^= result + Math.imul(result ^ (result >>> 7), result | 61);
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
  };
}
