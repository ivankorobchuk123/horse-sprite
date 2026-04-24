// src/features/results/composables/useResults.ts
// Feature composable wrapping useStore() — returns read-only slices of results state.
// Phase 5 will add dispatchers (capture, clear) to this surface.

import { computed } from 'vue'
import type { ComputedRef } from 'vue'
import { useStore } from '@/composables/useTypedStore'
import type { RaceResult } from '@/types'

export interface UseResults {
  finished: ComputedRef<ReadonlyArray<RaceResult>>
}

export function useResults(): UseResults {
  const store = useStore()
  return {
    finished: computed<ReadonlyArray<RaceResult>>(() => store.state.results.finished),
  }
}
