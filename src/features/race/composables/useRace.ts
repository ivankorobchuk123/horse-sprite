// src/features/race/composables/useRace.ts
// Feature composable wrapping useStore() — returns read-only slices of race state.
// Phase 4 will add dispatchers (start, pause, resume) to this surface.

import { computed } from 'vue'
import type { ComputedRef } from 'vue'
import { useStore } from '@/composables/useTypedStore'
import type { RaceStatus, RunnerPosition } from '@/types'

export interface UseRace {
  status: ComputedRef<RaceStatus>
  currentRoundIndex: ComputedRef<number>
  positions: ComputedRef<ReadonlyArray<RunnerPosition>>
}

export function useRace(): UseRace {
  const store = useStore()
  return {
    status: computed<RaceStatus>(() => store.state.race.status),
    currentRoundIndex: computed<number>(() => store.state.race.currentRoundIndex),
    positions: computed<ReadonlyArray<RunnerPosition>>(() => store.state.race.positions),
  }
}
