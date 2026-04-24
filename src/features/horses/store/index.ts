// src/features/horses/store/index.ts
// Namespaced Vuex module for the horse roster. Phase 1 skeleton — Phase 2 populates bodies.

import type { Module } from 'vuex'
import type { RootState } from '@/store/types'
import type { HorsesState } from './types'

const state = (): HorsesState => ({
  list: [],
})

export const horses: Module<HorsesState, RootState> = {
  namespaced: true,
  state,
  getters: {
    // count: (state) => state.list.length                                // Phase 2
  },
  mutations: {
    // setList(state, horses: ReadonlyArray<Horse>) { state.list = horses } // Phase 2
  },
  actions: {
    // async generate({ commit }) { ... }                                  // Phase 2
  },
}
