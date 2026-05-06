// src/features/results/store/types.ts
// State shape for the `results` Vuex module. Populated in Phase 5.

import type { RaceResult } from '@/types';

export interface ResultsState {
  /** Appended one RaceResult per finished round, in finishing order. Empty in Phase 1. */
  finished: ReadonlyArray<RaceResult>;
}
