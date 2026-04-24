// src/features/program/composables/useProgram.ts
// Feature composable wrapping useStore() — returns read-only slices of program state.
// Phase 3 will add dispatchers (generate, clear) to this surface.

import { computed } from 'vue'
import type { ComputedRef } from 'vue'
import { useStore } from '@/composables/useTypedStore'
import type { Program } from '@/types'

export interface UseProgram {
  rounds: ComputedRef<Program>
}

export function useProgram(): UseProgram {
  const store = useStore()
  return {
    rounds: computed<Program>(() => store.state.program.rounds),
  }
}
