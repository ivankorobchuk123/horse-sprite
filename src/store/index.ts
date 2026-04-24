// src/store/index.ts
// Phase 1 wiring. The four module bodies are INLINE PLACEHOLDERS;
// plan 03 replaces them with real `import { horses } from '@/features/horses/store'` etc.

import type { InjectionKey } from 'vue'
import type { Module } from 'vuex'
import { createStore, Store, useStore as baseUseStore } from 'vuex'

import type {
  RootState,
  HorsesState,
  ProgramState,
  RaceState,
  ResultsState,
} from './types'

// --- BEGIN PLACEHOLDER MODULES (plan 03 replaces these with feature imports) ---
const horses: Module<HorsesState, RootState> = {
  namespaced: true,
  state: (): HorsesState => ({ list: [] }),
  getters: {},
  mutations: {},
  actions: {},
}

const program: Module<ProgramState, RootState> = {
  namespaced: true,
  state: (): ProgramState => ({ rounds: [] }),
  getters: {},
  mutations: {},
  actions: {},
}

const race: Module<RaceState, RootState> = {
  namespaced: true,
  state: (): RaceState => ({
    status: 'idle',
    currentRoundIndex: -1,
    positions: [],
  }),
  getters: {},
  mutations: {},
  actions: {},
}

const results: Module<ResultsState, RootState> = {
  namespaced: true,
  state: (): ResultsState => ({ finished: [] }),
  getters: {},
  mutations: {},
  actions: {},
}
// --- END PLACEHOLDER MODULES ---

export const key: InjectionKey<Store<RootState>> = Symbol('store')

export const store = createStore<RootState>({
  modules: { horses, program, race, results },
  strict: import.meta.env.DEV,
})

export function useStore(): Store<RootState> {
  return baseUseStore(key)
}
