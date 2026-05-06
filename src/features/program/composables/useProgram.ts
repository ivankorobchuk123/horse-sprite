// src/features/program/composables/useProgram.ts
// Feature composable wrapping useStore() — read-only program slices + the
// generate/clear dispatchers wired in Plan 03-02.
//
// Components import this composable; they never touch store directly. Phase 3
// Plan 03 mounts <ProgramPanel> which calls useProgram().generate via App.vue's
// @generate handler on <AppHeader>.

import { computed } from 'vue';
import type { ComputedRef } from 'vue';
import { useStore } from '@/composables/useTypedStore';
import type { Program } from '@/types';

export interface UseProgram {
  rounds: ComputedRef<Program>;
  hasProgram: ComputedRef<boolean>;
  generate: () => void;
  clear: () => void;
}

export function useProgram(): UseProgram {
  const store = useStore();
  return {
    rounds: computed<Program>(() => store.state.program.rounds),
    hasProgram: computed<boolean>(() => store.getters['program/hasProgram'] as boolean),
    generate: (): void => {
      store.dispatch('program/generate');
    },
    clear: (): void => {
      store.dispatch('program/clear');
    },
  };
}
