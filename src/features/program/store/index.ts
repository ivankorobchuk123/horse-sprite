// src/features/program/store/index.ts
// Namespaced Vuex module for the 6-round program schedule.
// Phase 3 (Plan 03-02): populated bodies. Calls the pure generator from
// @/features/program/lib/generateProgram and clears Results on regen
// (PROG-04 regen-resets-state half).

import type { Module } from 'vuex';
import type { RootState } from '@/store/types';
import type { Program } from '@/types';
import type { ProgramState } from './types';
import { generateProgram } from '@/features/program/lib/generateProgram';

const state = (): ProgramState => ({
  rounds: [],
});

export const program: Module<ProgramState, RootState> = {
  namespaced: true,
  state,
  getters: {
    /** True when a Program has been generated (length === 6 by construction). */
    hasProgram: (state): boolean => state.rounds.length === 6,
  },
  mutations: {
    setRounds(state, rounds: Program) {
      state.rounds = rounds;
    },
    clear(state) {
      state.rounds = [];
    },
  },
  actions: {
    /**
     * Generate a fresh 6-round program from the current horse pool.
     *
     * PROG-01 + PROG-02: delegated to the pure generator (covered by 03-01 spec).
     * PROG-04 regen-resets-state half: ALSO dispatches `results/clear` so any
     * Results captured from a previous race series are wiped before the new
     * program begins. Phase 5 populates the results module; this dispatch
     * is a no-op until then but locks the contract now.
     *
     * Phase 4 STATE-04 chain: ALSO dispatches `race/markReady` so the race
     * FSM transitions idle→ready (or finished→ready on re-entry). The
     * race/setStatus mutation guard silently no-ops if the race is currently
     * running/paused — UI prevents that path via generateDisabled (Plan 04-04).
     *
     * Throws when state.horses.list contains fewer than 10 horses (the pure
     * generator's invariant). In normal operation main.ts seeds 20 on boot,
     * so this throw is a defensive guard, not an expected control-flow path.
     */
    generate({ commit, dispatch, rootState }): void {
      const program: Program = generateProgram(rootState.horses.list);
      commit('setRounds', program);
      dispatch('results/clear', null, { root: true });
      // Phase 4 STATE-04: wake the race FSM. Transitions idle→ready or finished→ready.
      // No-op via race/setStatus guard if race is currently running/paused.
      dispatch('race/markReady', null, { root: true });
    },
    /** Manual reset — dispatched by useProgram().clear(). Wipes the program back to []. */
    clear({ commit }): void {
      commit('clear');
    },
  },
};
