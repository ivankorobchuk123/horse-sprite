// src/features/race/store/index.spec.ts
// Phase 4 Plan 04-01 — STATE-04 FSM enforcement + RACE-08 round-completion flow.
// Covers the 25-cell transition matrix on the pure helper, then full happy-path
// + every illegal-transition no-op on the live Vuex module.

import { describe, it, expect, beforeEach } from 'vitest';
import { createStore, Store } from 'vuex';
import type { RootState } from '@/store/types';
import type { RaceStatus, RunnerPosition } from '@/types';
import { horses } from '@/features/horses/store';
import { program } from '@/features/program/store';
import { race } from '@/features/race/store';
import { results } from '@/features/results/store';
import { isValidTransition, RACE_TRANSITIONS } from '@/features/race/lib/fsm';

const ALL_STATES: ReadonlyArray<RaceStatus> = ['idle', 'ready', 'running', 'paused', 'finished'];

/**
 * The transition table from UI-SPEC §Race FSM Transition Table, expressed as
 * (from, to) → expected isValidTransition result. Self-loops are excluded
 * (the helper does not consider from===to a "valid transition" — the consumer
 * decides that's a no-op).
 */
const LEGAL_TRANSITIONS: ReadonlyArray<[RaceStatus, RaceStatus]> = [
  ['idle', 'ready'],
  ['ready', 'idle'],
  ['ready', 'running'],
  ['running', 'paused'],
  ['running', 'finished'],
  ['paused', 'running'],
  ['finished', 'idle'],
  ['finished', 'ready'],
];

function freshStore(): Store<RootState> {
  return createStore<RootState>({
    modules: { horses, program, race, results },
    strict: false, // strict mode noise during commits is unnecessary in unit tests
  });
}

/**
 * Force the race FSM into a target state by issuing the legal sequence of dispatches.
 *
 * NOTE: dispatches `race/markReady` directly rather than relying on
 * `program/generate` to wake the FSM. Plan 04-01 Task 1 tests the race module
 * in isolation; the program → race coupling is asserted in the program spec
 * (Plan 04-01 Task 2 extends that file).
 */
async function driveTo(store: Store<RootState>, target: RaceStatus): Promise<void> {
  if (target === 'idle') {
    return;
  }
  await store.dispatch('horses/seed');
  await store.dispatch('program/generate'); // populates rounds[0..5] for race/start
  await store.dispatch('race/markReady'); // idle → ready
  if (target === 'ready') {
    return;
  }
  await store.dispatch('race/start'); // ready → running
  if (target === 'running') {
    return;
  }
  if (target === 'paused') {
    await store.dispatch('race/pause');
    return;
  }
  if (target === 'finished') {
    // Finish all 6 rounds.
    for (let i = 0; i < 6; i++) {
      await store.dispatch('race/finishRound', { order: [] });
    }
  }
}

describe('race FSM lib (STATE-04) — isValidTransition 25-cell matrix', () => {
  // Programmatic loop: every legal pair returns true; every illegal pair returns false.
  for (const from of ALL_STATES) {
    for (const to of ALL_STATES) {
      const isLegal = LEGAL_TRANSITIONS.some(
        ([legalFrom, legalTo]) => legalFrom === from && legalTo === to,
      );
      it(`${from} → ${to} ${isLegal ? 'is valid' : 'is INVALID'}`, () => {
        expect(isValidTransition(from, to)).toBe(isLegal);
      });
    }
  }

  it('exposes RACE_TRANSITIONS frozen with one entry per status', () => {
    expect(Object.isFrozen(RACE_TRANSITIONS)).toBe(true);
    expect(Object.keys(RACE_TRANSITIONS).sort()).toEqual([...ALL_STATES].sort());
  });
});

describe('race Vuex module — STATE-04 + RACE-08', () => {
  let store: Store<RootState>;

  beforeEach(() => {
    store = freshStore();
  });

  // Test 2 — initial state shape
  it('starts in idle with currentRoundIndex -1 and empty positions', () => {
    expect(store.state.race.status).toBe('idle');
    expect(store.state.race.currentRoundIndex).toBe(-1);
    expect(store.state.race.positions).toEqual([]);
  });

  // Test 3 — markReady from idle wakes the FSM
  it('dispatch race/markReady from idle transitions to ready', async () => {
    await store.dispatch('race/markReady');
    expect(store.state.race.status).toBe('ready');
  });

  // Test 4 — markReady from running is a no-op (running cannot go back to ready)
  it('dispatch race/markReady from running is a silent no-op', async () => {
    await driveTo(store, 'running');
    expect(store.state.race.status).toBe('running');
    await store.dispatch('race/markReady');
    expect(store.state.race.status).toBe('running');
  });

  // Test 5 — start from ready commits running + index 0 + 10 positions
  it('dispatch race/start from ready commits running + index 0 + 10 lane positions', async () => {
    await driveTo(store, 'ready');
    await store.dispatch('race/start');
    expect(store.state.race.status).toBe('running');
    expect(store.state.race.currentRoundIndex).toBe(0);
    expect(store.state.race.positions.length).toBe(10);
    // Lanes 1..10 in order, distance 0 each
    for (let i = 0; i < 10; i++) {
      const position: RunnerPosition = store.state.race.positions[i];
      expect(position.lane).toBe(i + 1);
      expect(position.distance).toBe(0);
    }
    // horseIds match round 0 runners
    const round0 = store.state.program.rounds[0];
    expect(store.state.race.positions.map((position) => position.horseId)).toEqual([
      ...round0.runners,
    ]);
  });

  // Test 6 — start from idle is a no-op
  it('dispatch race/start from idle is a silent no-op', async () => {
    expect(store.state.race.status).toBe('idle');
    await store.dispatch('race/start');
    expect(store.state.race.status).toBe('idle');
    expect(store.state.race.currentRoundIndex).toBe(-1);
    expect(store.state.race.positions.length).toBe(0);
  });

  // Test 7a — pause from running transitions to paused
  it('dispatch race/pause from running transitions to paused', async () => {
    await driveTo(store, 'running');
    await store.dispatch('race/pause');
    expect(store.state.race.status).toBe('paused');
  });

  // Test 7b — pause from non-running states is a no-op
  it('dispatch race/pause from non-running is a silent no-op', async () => {
    // From idle
    await store.dispatch('race/pause');
    expect(store.state.race.status).toBe('idle');
    // From ready
    await driveTo(store, 'ready');
    await store.dispatch('race/pause');
    expect(store.state.race.status).toBe('ready');
    // From paused already
    await driveTo(store, 'paused'); // running→paused
    await store.dispatch('race/pause');
    expect(store.state.race.status).toBe('paused');
  });

  // Test 8a — resume from paused transitions to running
  it('dispatch race/resume from paused transitions to running', async () => {
    await driveTo(store, 'paused');
    await store.dispatch('race/resume');
    expect(store.state.race.status).toBe('running');
  });

  // Test 8b — resume from non-paused states is a no-op
  it('dispatch race/resume from non-paused is a silent no-op', async () => {
    // From idle
    await store.dispatch('race/resume');
    expect(store.state.race.status).toBe('idle');
    // From ready
    const s2 = freshStore();
    await driveTo(s2, 'ready');
    await s2.dispatch('race/resume');
    expect(s2.state.race.status).toBe('ready');
    // From running
    const s3 = freshStore();
    await driveTo(s3, 'running');
    await s3.dispatch('race/resume');
    expect(s3.state.race.status).toBe('running');
  });

  // Test 9 — finishRound on round 0 advances to round 1 and rebuilds positions
  it('dispatch race/finishRound from running on round 0 advances index to 1 and rebuilds positions', async () => {
    await driveTo(store, 'running');
    expect(store.state.race.currentRoundIndex).toBe(0);
    await store.dispatch('race/finishRound', { order: [] });
    expect(store.state.race.status).toBe('running');
    expect(store.state.race.currentRoundIndex).toBe(1);
    expect(store.state.race.positions.length).toBe(10);
    const round1 = store.state.program.rounds[1];
    expect(store.state.race.positions.map((position) => position.horseId)).toEqual([
      ...round1.runners,
    ]);
    for (let i = 0; i < 10; i++) {
      expect(store.state.race.positions[i].lane).toBe(i + 1);
      expect(store.state.race.positions[i].distance).toBe(0);
    }
  });

  // Test 10 — finishRound on round 5 (the 6th round) flips to finished
  it('dispatch race/finishRound from running on round 5 transitions to finished', async () => {
    await driveTo(store, 'running');
    // Advance through rounds 0..4
    for (let i = 0; i < 5; i++) {
      await store.dispatch('race/finishRound', { order: [] });
    }
    expect(store.state.race.currentRoundIndex).toBe(5);
    expect(store.state.race.status).toBe('running');
    // Final round — should flip to finished
    await store.dispatch('race/finishRound', { order: [] });
    expect(store.state.race.status).toBe('finished');
    expect(store.state.race.currentRoundIndex).toBe(5);
  });

  // Test 11 — reset mutation hard-resets state
  it('reset mutation hard-resets to status=ready, index=-1, positions=[]', async () => {
    await driveTo(store, 'finished');
    expect(store.state.race.status).toBe('finished');
    store.commit('race/reset');
    expect(store.state.race.status).toBe('ready');
    expect(store.state.race.currentRoundIndex).toBe(-1);
    expect(store.state.race.positions).toEqual([]);
  });

  // Test 12 — setStatus mutation guard is silent no-op for invalid transitions
  it('setStatus mutation called with invalid transition is a silent no-op', () => {
    expect(store.state.race.status).toBe('idle');
    // idle→running is invalid
    store.commit('race/setStatus', 'running');
    expect(store.state.race.status).toBe('idle');
    // idle→paused is invalid
    store.commit('race/setStatus', 'paused');
    expect(store.state.race.status).toBe('idle');
    // idle→finished is invalid
    store.commit('race/setStatus', 'finished');
    expect(store.state.race.status).toBe('idle');
    // idle→idle is a self-loop (also no-op via early return)
    store.commit('race/setStatus', 'idle');
    expect(store.state.race.status).toBe('idle');
  });

  // Test 13 — finishRound from non-running is a no-op (defensive)
  it('dispatch race/finishRound from non-running is a silent no-op', async () => {
    expect(store.state.race.status).toBe('idle');
    await store.dispatch('race/finishRound', { order: [] });
    expect(store.state.race.status).toBe('idle');
    expect(store.state.race.currentRoundIndex).toBe(-1);
  });
});
