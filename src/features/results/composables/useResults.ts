// src/features/results/composables/useResults.ts
// Feature composable wrapping useStore() — read-only slices of results state.
//
// No write-side dispatchers exposed: results are append-only and driven by
// the race FSM (race/finishRound dispatches results/append). Components
// never call append directly. (Future Phase 6 may add a `clear` dispatcher
// here for E2E setup if needed — deferred.)
//
// Naming mirrors useProgram().rounds and useHorses().list for template
// ergonomics: `list` for the array, `count` for the length, `hasResults`
// for the boolean v-if guard.

import { computed } from 'vue';
import type { ComputedRef } from 'vue';
import { useStore } from '@/composables/useTypedStore';
import type { RaceResult } from '@/types';

export interface UseResults {
  list: ComputedRef<ReadonlyArray<RaceResult>>;
  count: ComputedRef<number>;
  hasResults: ComputedRef<boolean>;
}

export function useResults(): UseResults {
  const store = useStore();
  return {
    list: computed<ReadonlyArray<RaceResult>>(() => store.state.results.finished),
    count: computed<number>(() => store.state.results.finished.length),
    hasResults: computed<boolean>(() => store.state.results.finished.length > 0),
  };
}
