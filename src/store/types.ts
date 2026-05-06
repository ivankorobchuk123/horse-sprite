// src/store/types.ts
// Root state composes the four feature module states.
// Each State interface is owned by its feature folder.

import type { HorsesState } from '@/features/horses/store/types';
import type { ProgramState } from '@/features/program/store/types';
import type { RaceState } from '@/features/race/store/types';
import type { ResultsState } from '@/features/results/store/types';

export interface RootState {
  horses: HorsesState;
  program: ProgramState;
  race: RaceState;
  results: ResultsState;
}
