// src/features/horses/composables/useHorses.ts
// Feature composable wrapping useStore() — returns read-only slices of horses state.
// Phase 2 will add dispatchers (generate, etc.) to this surface.

import { computed } from 'vue'
import type { ComputedRef } from 'vue'
import { useStore } from '@/composables/useTypedStore'
import type { Horse } from '@/types'

export interface UseHorses {
  list: ComputedRef<ReadonlyArray<Horse>>
}

export function useHorses(): UseHorses {
  const store = useStore()
  return {
    list: computed<ReadonlyArray<Horse>>(() => store.state.horses.list),
  }
}
