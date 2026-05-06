// src/features/horses/store/types.ts
// State shape for the `horses` Vuex module. Populated in Phase 2.

import type { Horse } from '@/types';

export interface HorsesState {
  /** The 20 horses. Populated once at app init in Phase 2. */
  list: ReadonlyArray<Horse>;
}
