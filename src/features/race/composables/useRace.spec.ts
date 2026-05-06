// src/features/race/composables/useRace.spec.ts
// Phase 4 Plan 04-03 — locks the toggle() dispatch routing per FSM state.
//
// useRace().toggle() is the one-line UI dispatch surface bound to AppHeader's
// @toggle-race emit. Per UI-SPEC §Race FSM Display Contract, it must dispatch:
//   - ready    → race/start
//   - running  → race/pause
//   - paused   → race/resume
//   - idle, finished → no-op (button is disabled in UI; defence in depth here)

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { defineComponent, h } from 'vue';
import { mount } from '@vue/test-utils';
import { createStore, Store } from 'vuex';
import type { RootState } from '@/store/types';
import { horses } from '@/features/horses/store';
import { program } from '@/features/program/store';
import { race } from '@/features/race/store';
import { results } from '@/features/results/store';
import { key } from '@/store';
import { useRace } from '@/features/race/composables/useRace';

function freshStore(): Store<RootState> {
  return createStore<RootState>({
    modules: { horses, program, race, results },
    strict: false, // strict mode noise during commits is unnecessary in unit tests
  });
}

/**
 * Mount a tiny probe component that calls useRace() inside <script setup>'s
 * setup() context (where inject(key) resolves). Captures the returned surface
 * so tests can call dispatchers directly.
 */
function mountWithStore(store: Store<RootState>): ReturnType<typeof useRace> {
  let captured!: ReturnType<typeof useRace>;
  const Probe = defineComponent({
    setup() {
      captured = useRace();
      return () => h('div');
    },
  });
  mount(Probe, { global: { plugins: [[store, key]] } });
  return captured;
}

describe('useRace().toggle — FSM-routed dispatch', () => {
  let store: Store<RootState>;
  let dispatchSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    store = freshStore();
    dispatchSpy = vi.spyOn(store, 'dispatch');
  });

  it('status=idle → toggle is a silent no-op (no race/* dispatch)', () => {
    const { toggle } = mountWithStore(store);
    expect(store.state.race.status).toBe('idle');
    dispatchSpy.mockClear();
    toggle();
    const raceCalls = dispatchSpy.mock.calls.filter((call) => String(call[0]).startsWith('race/'));
    expect(raceCalls).toHaveLength(0);
  });

  it('status=ready → toggle dispatches race/start', async () => {
    await store.dispatch('horses/seed');
    await store.dispatch('program/generate'); // wakes race/markReady → ready
    expect(store.state.race.status).toBe('ready');
    const { toggle } = mountWithStore(store);
    dispatchSpy.mockClear();
    toggle();
    expect(dispatchSpy).toHaveBeenCalledWith('race/start');
  });

  it('status=running → toggle dispatches race/pause', async () => {
    await store.dispatch('horses/seed');
    await store.dispatch('program/generate');
    await store.dispatch('race/start'); // → running
    expect(store.state.race.status).toBe('running');
    const { toggle } = mountWithStore(store);
    dispatchSpy.mockClear();
    toggle();
    expect(dispatchSpy).toHaveBeenCalledWith('race/pause');
  });

  it('status=paused → toggle dispatches race/resume', async () => {
    await store.dispatch('horses/seed');
    await store.dispatch('program/generate');
    await store.dispatch('race/start');
    await store.dispatch('race/pause'); // → paused
    expect(store.state.race.status).toBe('paused');
    const { toggle } = mountWithStore(store);
    dispatchSpy.mockClear();
    toggle();
    expect(dispatchSpy).toHaveBeenCalledWith('race/resume');
  });

  it('status=finished → toggle is a silent no-op (no race/* dispatch)', () => {
    // Build a store whose race module starts in 'finished' via state replacement.
    // Reaching 'finished' through the legal action chain requires advancing 6
    // rounds via finishRound; state replacement is cleaner and equivalent for
    // testing toggle()'s routing logic (which only reads status.value).
    const finishedStore = createStore<RootState>({
      modules: {
        horses,
        program,
        race: {
          ...race,
          state: () => ({ status: 'finished', currentRoundIndex: 5, positions: [] }),
        },
        results,
      },
      strict: false,
    });
    const finishedSpy = vi.spyOn(finishedStore, 'dispatch');
    const { toggle } = mountWithStore(finishedStore);
    expect(finishedStore.state.race.status).toBe('finished');
    finishedSpy.mockClear();
    toggle();
    const raceCalls = finishedSpy.mock.calls.filter((call) => String(call[0]).startsWith('race/'));
    expect(raceCalls).toHaveLength(0);
  });
});

describe('useRace() — direct dispatchers', () => {
  it('start() dispatches race/start', () => {
    const store = freshStore();
    const spy = vi.spyOn(store, 'dispatch');
    const { start } = mountWithStore(store);
    spy.mockClear();
    start();
    expect(spy).toHaveBeenCalledWith('race/start');
  });

  it('pause() dispatches race/pause', () => {
    const store = freshStore();
    const spy = vi.spyOn(store, 'dispatch');
    const { pause } = mountWithStore(store);
    spy.mockClear();
    pause();
    expect(spy).toHaveBeenCalledWith('race/pause');
  });

  it('resume() dispatches race/resume', () => {
    const store = freshStore();
    const spy = vi.spyOn(store, 'dispatch');
    const { resume } = mountWithStore(store);
    spy.mockClear();
    resume();
    expect(spy).toHaveBeenCalledWith('race/resume');
  });
});
