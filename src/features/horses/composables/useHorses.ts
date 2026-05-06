// src/features/horses/composables/useHorses.ts
// Feature composable wrapping useStore() — returns read-only slices of horses state
// plus the `seed` dispatcher used by main.ts on app boot (wired in Plan 02-04).

import { computed } from 'vue';
import type { ComputedRef } from 'vue';
import { useStore } from '@/composables/useTypedStore';
import type { Horse } from '@/types';

export interface UseHorses {
  list: ComputedRef<ReadonlyArray<Horse>>;
  count: ComputedRef<number>;
  seed: () => void;
}

export function useHorses(): UseHorses {
  const store = useStore();
  return {
    list: computed<ReadonlyArray<Horse>>(() => store.state.horses.list),
    count: computed<number>(() => store.getters['horses/count'] as number),
    seed: (): void => {
      store.dispatch('horses/seed');
    },
  };
}
