// src/features/race/store/types.ts
// State shape for the `race` Vuex module. Includes the finite-state enum per STATE-04;
// transitions are defined in Phase 4.

import type { RaceStatus, RunnerPosition } from '@/types';

export interface RaceState {
  /** Finite-state enum — transitions defined in Phase 4. */
  status: RaceStatus;
  /** -1 when no round active; 0..5 during/after a round. */
  currentRoundIndex: number;
  /** Per-frame positions for the active round; empty when idle. */
  positions: ReadonlyArray<RunnerPosition>;
}
