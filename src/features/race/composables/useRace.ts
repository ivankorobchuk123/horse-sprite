// src/features/race/composables/useRace.ts
// Feature composable wrapping useStore() — read-only race slices + the
// Phase 4 dispatchers (start/pause/resume) and a toggle() convenience that
// picks the right dispatch based on current status.
//
// The engine composable (useRaceEngine.ts) ALSO dispatches these actions; this
// composable is the UI's one-line dispatch surface. App.vue uses toggle() in
// the @toggle-race handler (Plan 04-04).

import { computed } from 'vue';
import type { ComputedRef } from 'vue';
import { useStore } from '@/composables/useTypedStore';
import type { RaceStatus, RunnerPosition } from '@/types';

export interface UseRace {
  status: ComputedRef<RaceStatus>;
  currentRoundIndex: ComputedRef<number>;
  positions: ComputedRef<ReadonlyArray<RunnerPosition>>;
  start: () => void;
  pause: () => void;
  resume: () => void;
  /**
   * FSM-aware dispatch convenience. UI handler binds @toggle-race to this one
   * function — the FSM table determines the right action:
   *   - ready    → start
   *   - running  → pause
   *   - paused   → resume
   *   - idle     → no-op (button is disabled in the UI per UI-SPEC FSM Display)
   *   - finished → no-op (button is disabled in the UI per UI-SPEC FSM Display)
   */
  toggle: () => void;
}

export function useRace(): UseRace {
  const store = useStore();
  const status = computed<RaceStatus>(() => store.state.race.status);
  return {
    status,
    currentRoundIndex: computed<number>(() => store.state.race.currentRoundIndex),
    positions: computed<ReadonlyArray<RunnerPosition>>(() => store.state.race.positions),
    start: (): void => {
      store.dispatch('race/start');
    },
    pause: (): void => {
      store.dispatch('race/pause');
    },
    resume: (): void => {
      store.dispatch('race/resume');
    },
    toggle: (): void => {
      switch (status.value) {
        case 'ready':
          store.dispatch('race/start');
          break;
        case 'running':
          store.dispatch('race/pause');
          break;
        case 'paused':
          store.dispatch('race/resume');
          break;
        // idle, finished — no-op (button disabled in UI)
      }
    },
  };
}
