// src/store/index.ts
// Root Vuex 4 store. Namespaced modules live under @/features/*/store.

import type { InjectionKey } from 'vue';
import { createStore, Store, useStore as baseUseStore } from 'vuex';

import type { RootState } from './types';

import { horses } from '@/features/horses/store';
import { program } from '@/features/program/store';
import { race } from '@/features/race/store';
import { results } from '@/features/results/store';

export const key: InjectionKey<Store<RootState>> = Symbol('store');

export const store = createStore<RootState>({
  modules: { horses, program, race, results },
  strict: import.meta.env.DEV,
});

export function useStore(): Store<RootState> {
  return baseUseStore(key);
}
