// src/features/results/store/index.ts
// Namespaced Vuex module for finished-round results. Phase 5 owns full
// population (append + capture action + getters). Phase 3 adds only the
// `clear` mutation + `clear` action that program/generate calls when
// regenerating (PROG-04 regen-clears-Results half).

import type { Module } from 'vuex'
import type { RootState } from '@/store/types'
import type { ResultsState } from './types'

const state = (): ResultsState => ({
  finished: [],
})

export const results: Module<ResultsState, RootState> = {
  namespaced: true,
  state,
  getters: {
    // all: (state) => state.finished                                                                   // Phase 5
  },
  mutations: {
    /** Wipe all captured results. Called when a fresh program is generated (PROG-04). */
    clear(state) {
      state.finished = []
    },
    // append(state, result: RaceResult) { state.finished = [...state.finished, result] }               // Phase 5
  },
  actions: {
    /** Manual reset hook used by program/generate via root dispatch. Phase 5 keeps this. */
    clear({ commit }): void {
      commit('clear')
    },
    /**
     * Phase 4 stub. The race module's `finishRound` action dispatches this
     * when a round completes so the cross-module contract is wired now;
     * Phase 5 replaces the body with the real append-to-finished mutation.
     * No-op until then. Payload shape is locked: `{ roundIndex, order }`.
     */
    append(_ctx, _payload: { roundIndex: number; order: ReadonlyArray<string> }): void {
      // Intentional no-op — Phase 5 implements (plan 04-01 stubs only)
      void _payload
    },
    // capture({ commit }, payload: { roundIndex: number; order: ReadonlyArray<string> }) { ... }      // Phase 5
  },
}
