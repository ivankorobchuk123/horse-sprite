// src/features/results/store/index.spec.ts
// Phase 5 Plan 05-01 — full coverage of the results Vuex module.
// Replaces the Phase 4 no-op `append` stub with a real implementation and
// asserts the cross-module integration where `race/finishRound` writes here.

import { describe, it, expect, beforeEach } from 'vitest';
import { createStore, Store } from 'vuex';
import type { RootState } from '@/store/types';
import { horses } from '@/features/horses/store';
import { program } from '@/features/program/store';
import { race } from '@/features/race/store';
import { results } from '@/features/results/store';

/**
 * Mirror of the freshStore() helper used in race/store/index.spec.ts and
 * program/store/index.spec.ts — single source of truth for the four-module
 * Vuex shape under test. strict:false avoids commit-tracking noise; the
 * STATE-03 lint guard is the structural enforcement of "no direct writes".
 */
function freshStore(): Store<RootState> {
  return createStore<RootState>({
    modules: { horses, program, race, results },
    strict: false,
  });
}

describe('results Vuex module — RES-01 + TEST-01 (append/clear/idempotency)', () => {
  let store: Store<RootState>;

  beforeEach(() => {
    store = freshStore();
  });

  // Test 1 — initial state shape
  it('starts with finished as an empty array', () => {
    expect(store.state.results.finished).toEqual([]);
    expect(store.state.results.finished.length).toBe(0);
  });

  // Test 2 — single append writes a frozen RaceResult
  it('dispatch results/append with one round adds 1 entry with the right shape', async () => {
    await store.dispatch('results/append', {
      roundIndex: 0,
      order: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'h7', 'h8', 'h9', 'h10'],
    });
    expect(store.state.results.finished.length).toBe(1);
    const entry = store.state.results.finished[0];
    expect(entry.roundIndex).toBe(0);
    expect([...entry.order]).toEqual(['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'h7', 'h8', 'h9', 'h10']);
    // The action defensively freezes the order array
    expect(Object.isFrozen(entry.order)).toBe(true);
  });

  // Test 3 — multiple appends across distinct rounds preserve insertion order
  it('two dispatches for different roundIndexes yield two entries in order', async () => {
    await store.dispatch('results/append', { roundIndex: 0, order: ['a'] });
    await store.dispatch('results/append', { roundIndex: 1, order: ['b'] });
    expect(store.state.results.finished.length).toBe(2);
    expect(store.state.results.finished[0].roundIndex).toBe(0);
    expect(store.state.results.finished[1].roundIndex).toBe(1);
    expect([...store.state.results.finished[0].order]).toEqual(['a']);
    expect([...store.state.results.finished[1].order]).toEqual(['b']);
  });

  // Test 4 — idempotency on roundIndex: re-append REPLACES the existing entry
  it('dispatching results/append for an existing roundIndex replaces (not duplicates)', async () => {
    await store.dispatch('results/append', { roundIndex: 0, order: ['first'] });
    expect(store.state.results.finished.length).toBe(1);
    await store.dispatch('results/append', { roundIndex: 0, order: ['second', 'third'] });
    expect(store.state.results.finished.length).toBe(1);
    expect(store.state.results.finished[0].roundIndex).toBe(0);
    expect([...store.state.results.finished[0].order]).toEqual(['second', 'third']);
  });

  // Test 5 — clear resets finished to []
  it('dispatch results/clear after multiple appends resets finished to []', async () => {
    await store.dispatch('results/append', { roundIndex: 0, order: ['a'] });
    await store.dispatch('results/append', { roundIndex: 1, order: ['b'] });
    expect(store.state.results.finished.length).toBe(2);
    await store.dispatch('results/clear');
    expect(store.state.results.finished).toEqual([]);
    expect(store.state.results.finished.length).toBe(0);
  });

  // Test 6 — immutability: each append produces a fresh frozen array
  it('append swaps to a new frozen finished array reference (no in-place mutation)', async () => {
    const initial = store.state.results.finished;
    await store.dispatch('results/append', { roundIndex: 0, order: ['x'] });
    const afterFirst = store.state.results.finished;
    expect(afterFirst).not.toBe(initial);
    expect(Object.isFrozen(afterFirst)).toBe(true);

    await store.dispatch('results/append', { roundIndex: 1, order: ['y'] });
    const afterSecond = store.state.results.finished;
    expect(afterSecond).not.toBe(afterFirst);
    expect(Object.isFrozen(afterSecond)).toBe(true);
  });

  // Test 7 — integration: drive race/finishRound and assert results/append wrote
  it('race/finishRound integration writes one RaceResult to results.finished', async () => {
    await store.dispatch('horses/seed');
    await store.dispatch('program/generate');
    // program/generate dispatches race/markReady; explicit dispatch is idempotent
    // but kept here to mirror the documented FSM contract.
    await store.dispatch('race/markReady');
    await store.dispatch('race/start');
    expect(store.state.race.status).toBe('running');
    expect(store.state.race.currentRoundIndex).toBe(0);

    const round0Runners = store.state.program.rounds[0].runners;
    const order = [...round0Runners]; // simulated finishing order = lane order
    await store.dispatch('race/finishRound', { order });

    expect(store.state.results.finished.length).toBe(1);
    expect(store.state.results.finished[0].roundIndex).toBe(0);
    expect([...store.state.results.finished[0].order]).toEqual(order);
  });

  // Test 8 — integration: six finishRound dispatches yield 6 ordered results
  it('six race/finishRound dispatches populate finished with roundIndex 0..5', async () => {
    await store.dispatch('horses/seed');
    await store.dispatch('program/generate');
    await store.dispatch('race/markReady');
    await store.dispatch('race/start');
    for (let i = 0; i < 6; i++) {
      const runners = store.state.program.rounds[i].runners;
      await store.dispatch('race/finishRound', { order: [...runners] });
    }
    expect(store.state.results.finished.length).toBe(6);
    for (let i = 0; i < 6; i++) {
      expect(store.state.results.finished[i].roundIndex).toBe(i);
    }
    // After round 5 the FSM transitions to finished
    expect(store.state.race.status).toBe('finished');
  });
});
