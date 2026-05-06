import { describe, it, expect, beforeEach } from 'vitest';
import { createStore, Store } from 'vuex';
import type { RootState } from '@/store/types';
import { horses } from '@/features/horses/store';
import { program } from '@/features/program/store';
import { race } from '@/features/race/store';
import { results } from '@/features/results/store';
import type { RaceResult } from '@/types';

function freshStore(): Store<RootState> {
  return createStore<RootState>({
    modules: { horses, program, race, results },
    strict: false, // strict mode noise during commits is unnecessary in unit tests
  });
}

describe('program Vuex module — PROG-01, PROG-02, PROG-04 (regen-resets-state)', () => {
  let store: Store<RootState>;

  beforeEach(() => {
    store = freshStore();
  });

  it('starts empty — rounds: [], hasProgram: false', () => {
    expect(store.state.program.rounds.length).toBe(0);
    expect(store.getters['program/hasProgram']).toBe(false);
  });

  it('after seeding horses + generate, populates exactly 6 rounds', async () => {
    await store.dispatch('horses/seed');
    await store.dispatch('program/generate');
    expect(store.state.program.rounds.length).toBe(6);
    expect(store.state.program.rounds.map((round) => round.distance)).toEqual([
      1200, 1400, 1600, 1800, 2000, 2200,
    ]);
    for (const round of store.state.program.rounds) {
      expect(round.runners.length).toBe(10);
    }
  });

  it('after generate, hasProgram is true', async () => {
    await store.dispatch('horses/seed');
    await store.dispatch('program/generate');
    expect(store.getters['program/hasProgram']).toBe(true);
  });

  it('regen replaces the prior Program — second generate yields a fresh rounds reference, still 6 long', async () => {
    await store.dispatch('horses/seed');
    await store.dispatch('program/generate');
    const first = store.state.program.rounds;
    await store.dispatch('program/generate');
    const second = store.state.program.rounds;
    expect(second).not.toBe(first);
    expect(second.length).toBe(6);
  });

  it('PROG-04: regen wipes captured Results before populating the new Program', async () => {
    await store.dispatch('horses/seed');
    // Pre-seed results via a test-only state replacement: build a store whose
    // results module starts non-empty.
    const seededResult: RaceResult = { roundIndex: 0, order: ['x', 'y'] };
    const storeWithResults = createStore<RootState>({
      modules: {
        horses,
        program,
        race,
        results: {
          ...results,
          state: () => ({ finished: [seededResult] }),
        },
      },
      strict: false,
    });
    await storeWithResults.dispatch('horses/seed');
    expect(storeWithResults.state.results.finished.length).toBe(1);
    await storeWithResults.dispatch('program/generate');
    expect(storeWithResults.state.results.finished.length).toBe(0);
    expect(storeWithResults.state.program.rounds.length).toBe(6);
  });

  it('throws when state.horses.list has fewer than 10 horses', () => {
    // No horses/seed dispatch — list stays []. The action body is synchronous
    // and Vuex 4.1's wrappedActionHandler invokes it directly (vuex.cjs.js:324),
    // so a sync throw propagates out of dispatch() before the Promise wrap —
    // it does NOT become a rejected Promise. Assert as a sync throw.
    expect(() => store.dispatch('program/generate')).toThrow(/at least 10/i);
  });

  it('clear action wipes the program back to empty', async () => {
    await store.dispatch('horses/seed');
    await store.dispatch('program/generate');
    expect(store.getters['program/hasProgram']).toBe(true);
    await store.dispatch('program/clear');
    expect(store.state.program.rounds.length).toBe(0);
    expect(store.getters['program/hasProgram']).toBe(false);
  });

  it('exposes exactly two mutations: program/setRounds and program/clear', () => {
    const programMutations = Object.keys(
      (store as unknown as { _mutations: Record<string, unknown> })._mutations,
    )
      .filter((k) => k.startsWith('program/'))
      .sort();
    expect(programMutations).toEqual(['program/clear', 'program/setRounds']);
  });

  it('Phase 4 STATE-04: after generate, race FSM transitions idle → ready', async () => {
    expect(store.state.race.status).toBe('idle'); // pre-condition: fresh store
    await store.dispatch('horses/seed');
    await store.dispatch('program/generate');
    expect(store.state.race.status).toBe('ready'); // post-condition: race woken
  });
});
