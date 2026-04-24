// src/features/results/store/index.ts
// Namespaced Vuex module for finished-round results. Phase 1 skeleton — Phase 5 populates bodies.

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
    // append(state, result: RaceResult) { state.finished = [...state.finished, result] }               // Phase 5
    // clear(state) { state.finished = [] }                                                             // Phase 5
  },
  actions: {
    // capture({ commit }, payload: { roundIndex: number; order: ReadonlyArray<string> }) { ... }      // Phase 5
  },
}
