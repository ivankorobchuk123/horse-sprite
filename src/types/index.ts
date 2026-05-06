// src/types/index.ts
// Shared domain types for Horse Racing. Imported by store modules and components.

export type RaceStatus = 'idle' | 'ready' | 'running' | 'paused' | 'finished';

export interface Horse {
  id: string;
  /** Human-readable name, e.g. "Silverstream" */
  name: string;
  /** Hex colour; unique across the 20 horses (validated at generation time in Phase 2) */
  color: string;
  /** Condition score 1..100; biases per-horse mean speed */
  condition: number;
}

export interface Round {
  /** 0..5 */
  index: number;
  /** Fixed sequence 1200, 1400, 1600, 1800, 2000, 2200 */
  distance: 1200 | 1400 | 1600 | 1800 | 2000 | 2200;
  /** Exactly 10 horse ids, no duplicates within a round */
  runners: ReadonlyArray<Horse['id']>;
}

/** Exactly 6 rounds. Length not enforced at the type level (tuple of 6 is too brittle for Phase 2's generator); enforced by the generator + tests instead. */
export type Program = ReadonlyArray<Round>;

export interface RunnerPosition {
  horseId: Horse['id'];
  /** 1..10, assigned when the round starts */
  lane: number;
  /** Metres covered this round; in [0, round.distance] */
  distance: number;
}

export interface RaceResult {
  /** 0..5, matches Round.index */
  roundIndex: number;
  /** Finishing order — 10 horse ids in order of crossing FINISH */
  order: ReadonlyArray<Horse['id']>;
}
