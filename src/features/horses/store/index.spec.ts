// src/features/horses/store/index.spec.ts
// Phase 5 Plan 05-03 — TEST-01 closes the horses-module coverage gap.
// Covers setList mutation, count getter, seed action (all 20 horses with
// names + colors + conditions 1-100 + unique ids), and module isolation
// (seed does not bleed into program/race/results state).

import { describe, it, expect, beforeEach } from 'vitest';
import { createStore, Store } from 'vuex';
import type { RootState } from '@/store/types';
import type { Horse } from '@/types';
import { horses } from '@/features/horses/store';
import { program } from '@/features/program/store';
import { race } from '@/features/race/store';
import { results } from '@/features/results/store';
import { HORSE_COLORS } from '@/features/horses/constants/palette';
import { HORSE_NAMES } from '@/features/horses/constants/names';

/**
 * Mirror of the freshStore() helper used in program/race/results spec files —
 * single source of truth for the four-module Vuex shape under test.
 * strict:false avoids commit-tracking noise; the STATE-03 lint guard is the
 * structural enforcement of "no direct writes" — this spec uses commit/dispatch
 * exclusively (read-only access to state via getters and store.state).
 */
function freshStore(): Store<RootState> {
  return createStore<RootState>({
    modules: { horses, program, race, results },
    strict: false,
  });
}

describe('horses Vuex module — initial state', () => {
  let store: Store<RootState>;

  beforeEach(() => {
    store = freshStore();
  });

  it('list starts as an empty array', () => {
    expect(store.state.horses.list).toEqual([]);
    expect(store.state.horses.list.length).toBe(0);
  });

  it('count getter returns 0 on a fresh store', () => {
    expect(store.getters['horses/count']).toBe(0);
  });
});

describe('horses Vuex module — setList mutation', () => {
  let store: Store<RootState>;

  beforeEach(() => {
    store = freshStore();
  });

  it('commit horses/setList writes the provided array', () => {
    const sample: Horse = { id: 'a', name: 'A', color: '#000000', condition: 50 };
    store.commit('horses/setList', [sample]);
    expect(store.state.horses.list.length).toBe(1);
    expect(store.state.horses.list[0].id).toBe('a');
    expect(store.state.horses.list[0].name).toBe('A');
    expect(store.state.horses.list[0].color).toBe('#000000');
    expect(store.state.horses.list[0].condition).toBe(50);
  });

  it('commit horses/setList with empty array clears the list', () => {
    store.commit('horses/setList', [{ id: 'a', name: 'A', color: '#000000', condition: 50 }]);
    expect(store.state.horses.list.length).toBe(1);
    store.commit('horses/setList', []);
    expect(store.state.horses.list.length).toBe(0);
    expect(store.getters['horses/count']).toBe(0);
  });

  it('commit horses/setList replaces (does not append)', () => {
    const first: Horse = { id: 'first', name: 'First', color: '#111111', condition: 10 };
    const second: Horse = { id: 'second', name: 'Second', color: '#222222', condition: 20 };
    store.commit('horses/setList', [first]);
    store.commit('horses/setList', [second]);
    expect(store.state.horses.list.length).toBe(1);
    expect(store.state.horses.list[0].id).toBe('second');
  });
});

describe('horses Vuex module — count getter', () => {
  let store: Store<RootState>;

  beforeEach(() => {
    store = freshStore();
  });

  it('returns 1 after setting a 1-horse list', () => {
    store.commit('horses/setList', [{ id: 'a', name: 'A', color: '#000000', condition: 50 }]);
    expect(store.getters['horses/count']).toBe(1);
  });

  it('returns 20 after dispatching horses/seed', async () => {
    await store.dispatch('horses/seed');
    expect(store.getters['horses/count']).toBe(20);
  });
});

describe('horses Vuex module — seed action', () => {
  let store: Store<RootState>;

  beforeEach(() => {
    store = freshStore();
  });

  it('produces exactly 20 horses (HORSE-01)', async () => {
    await store.dispatch('horses/seed');
    expect(store.state.horses.list.length).toBe(20);
  });

  it('all 20 ids are unique (HORSE-01: stable id)', async () => {
    await store.dispatch('horses/seed');
    const ids = store.state.horses.list.map((horse) => horse.id);
    expect(new Set(ids).size).toBe(20);
  });

  it('colours match HORSE_COLORS in order', async () => {
    await store.dispatch('horses/seed');
    const colors = store.state.horses.list.map((horse) => horse.color);
    expect(colors).toEqual([...HORSE_COLORS]);
  });

  it('names match HORSE_NAMES in order', async () => {
    await store.dispatch('horses/seed');
    const names = store.state.horses.list.map((horse) => horse.name);
    expect(names).toEqual([...HORSE_NAMES]);
  });

  it('conditions are integers in [1, 100] inclusive (HORSE-01)', async () => {
    await store.dispatch('horses/seed');
    for (const horse of store.state.horses.list) {
      expect(Number.isInteger(horse.condition)).toBe(true);
      expect(horse.condition).toBeGreaterThanOrEqual(1);
      expect(horse.condition).toBeLessThanOrEqual(100);
    }
  });

  it('re-dispatching horses/seed replaces the list (not appends) and produces fresh ids', async () => {
    await store.dispatch('horses/seed');
    const firstIds = new Set(store.state.horses.list.map((horse) => horse.id));
    expect(firstIds.size).toBe(20);
    await store.dispatch('horses/seed');
    expect(store.state.horses.list.length).toBe(20); // still 20, not 40
    const secondIds = store.state.horses.list.map((horse) => horse.id);
    // None of the second-dispatch ids should appear in the first dispatch's id set
    for (const id of secondIds) {
      expect(firstIds.has(id)).toBe(false);
    }
  });
});

describe('horses Vuex module — module isolation', () => {
  it('horses/seed does not bleed into program/race/results state', async () => {
    const store = freshStore();
    await store.dispatch('horses/seed');
    expect(store.state.program.rounds.length).toBe(0);
    expect(store.state.race.status).toBe('idle');
    expect(store.state.race.currentRoundIndex).toBe(-1);
    expect(store.state.race.positions).toEqual([]);
    expect(store.state.results.finished.length).toBe(0);
  });
});
