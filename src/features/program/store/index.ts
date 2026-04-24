// src/features/program/store/index.ts
// Namespaced Vuex module for the 6-round program schedule. Phase 1 skeleton — Phase 3 populates bodies.

import type { Module } from 'vuex'
import type { RootState } from '@/store/types'
import type { ProgramState } from './types'

const state = (): ProgramState => ({
  rounds: [],
})

export const program: Module<ProgramState, RootState> = {
  namespaced: true,
  state,
  getters: {
    // rounds: (state) => state.rounds                                   // Phase 3
    // isReady: (state) => state.rounds.length === 6                     // Phase 3
  },
  mutations: {
    // setRounds(state, rounds: Program) { state.rounds = rounds }       // Phase 3
    // clear(state) { state.rounds = [] }                                // Phase 3
  },
  actions: {
    // async generate({ commit, rootState }) { ... }                     // Phase 3
  },
}
