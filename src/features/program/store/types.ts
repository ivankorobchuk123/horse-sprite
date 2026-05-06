// src/features/program/store/types.ts
// State shape for the `program` Vuex module. Populated in Phase 3.

import type { Program } from '@/types';

export interface ProgramState {
  /** Exactly 6 rounds when generated; empty until first Generate click. */
  rounds: Program;
}
