// src/features/race/store/index.ts
// Namespaced Vuex module for race simulation state. Phase 1 skeleton — Phase 4 populates bodies.

import type { Module } from 'vuex'
import type { RootState } from '@/store/types'
import type { RaceState } from './types'

const state = (): RaceState => ({
  status: 'idle',
  currentRoundIndex: -1,
  positions: [],
})

export const race: Module<RaceState, RootState> = {
  namespaced: true,
  state,
  getters: {
    // status: (state) => state.status                                             // Phase 4
    // activeRoundIndex: (state) => state.currentRoundIndex                        // Phase 4
  },
  mutations: {
    // setStatus(state, status: RaceStatus) { state.status = status }              // Phase 4
    // setCurrentRoundIndex(state, i: number) { state.currentRoundIndex = i }      // Phase 4
    // setPositions(state, positions: ReadonlyArray<RunnerPosition>) { state.positions = positions } // Phase 4
  },
  actions: {
    // async start({ commit, dispatch }) { ... }                                   // Phase 4
    // pause({ commit }) { ... }                                                   // Phase 4
    // resume({ commit }) { ... }                                                  // Phase 4
  },
}
