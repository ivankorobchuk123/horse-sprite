// src/features/horses/store/index.ts
// Namespaced Vuex module for the horse roster. Phase 2 populates the bodies.

import type { Module } from 'vuex';
import type { RootState } from '@/store/types';
import type { Horse } from '@/types';
import type { HorsesState } from './types';
import { HORSE_COLORS } from '@/features/horses/constants/palette';
import { HORSE_NAMES } from '@/features/horses/constants/names';

const state = (): HorsesState => ({
  list: [],
});

export const horses: Module<HorsesState, RootState> = {
  namespaced: true,
  state,
  getters: {
    count: (state): number => state.list.length,
  },
  mutations: {
    setList(state, horses: ReadonlyArray<Horse>) {
      state.list = horses;
    },
  },
  actions: {
    /**
     * Seed the roster. Called once from main.ts on app boot (wired in Plan 02-04).
     * Generates 20 horses with HORSE_NAMES[i] + HORSE_COLORS[i] + condition 1..100.
     */
    seed({ commit }): void {
      const list: ReadonlyArray<Horse> = HORSE_COLORS.map(
        (color, i): Horse => ({
          id: crypto.randomUUID(),
          name: HORSE_NAMES[i],
          color,
          condition: Math.floor(Math.random() * 100) + 1,
        }),
      );
      commit('setList', list);
    },
  },
};
