// src/features/race/store/index.ts
// Race Vuex module — STATE-04 FSM enforcement + RACE-08 round-completion flow.
// Mutations enforce the transition table (anti-pattern #19: invalid transitions
// silently no-op, never throw). The engine composable (Plan 04-03) dispatches
// these actions; it does NOT touch state directly.

import type { Module } from 'vuex';
import type { RootState } from '@/store/types';
import type { RaceStatus, RunnerPosition } from '@/types';
import type { RaceState } from './types';
import { isValidTransition } from '@/features/race/lib/fsm';

const state = (): RaceState => ({
  status: 'idle',
  currentRoundIndex: -1,
  positions: [],
});

/** Build initial RunnerPosition[] for a round — lane 1..10, distance 0. */
function buildPositions(runners: ReadonlyArray<string>): ReadonlyArray<RunnerPosition> {
  return Object.freeze(
    runners.map(
      (horseId, i): RunnerPosition => ({
        horseId,
        lane: i + 1,
        distance: 0,
      }),
    ),
  );
}

export const race: Module<RaceState, RootState> = {
  namespaced: true,
  state,
  getters: {
    status: (state): RaceStatus => state.status,
    currentRoundIndex: (state): number => state.currentRoundIndex,
    positions: (state): ReadonlyArray<RunnerPosition> => state.positions,
  },
  mutations: {
    /**
     * STATE-04 transition guard. Anti-pattern #19: invalid transition is a
     * silent no-op — no throw, no console output, no commit. The FSM table
     * is the single source of truth.
     */
    setStatus(state, status: RaceStatus): void {
      if (state.status === status) {
        return;
      } // self-loop: skip silently
      if (!isValidTransition(state.status, status)) {
        return;
      } // illegal: skip silently
      state.status = status;
    },
    setCurrentRoundIndex(state, index: number): void {
      state.currentRoundIndex = index;
    },
    setPositions(state, positions: ReadonlyArray<RunnerPosition>): void {
      state.positions = positions;
    },
    /** Hard reset to ready/-1/[]. Called when a fresh program lands while finished. */
    reset(state): void {
      state.status = 'ready';
      state.currentRoundIndex = -1;
      state.positions = [];
    },
  },
  actions: {
    /**
     * Wakes the FSM when a Program lands. Called by program/generate (root
     * dispatch). Transitions: idle→ready, finished→ready. From other states:
     * no-op via the setStatus guard.
     */
    markReady({ commit }): void {
      commit('setStatus', 'ready');
    },
    /**
     * Begin round 0. Only fires from ready. Builds initial positions from
     * rootState.program.rounds[0].runners. The engine composable (Plan 04-03)
     * starts the rAF loop AFTER this action returns.
     *
     * RACE-08 first-half: subsequent rounds start via finishRound's auto-advance.
     */
    start({ commit, state, rootState }): void {
      if (state.status !== 'ready') {
        return;
      }
      const round = rootState.program.rounds[0];
      if (!round || round.runners.length !== 10) {
        return;
      } // defensive — program/hasProgram guards UI
      commit('setCurrentRoundIndex', 0);
      commit('setPositions', buildPositions(round.runners));
      commit('setStatus', 'running');
    },
    /** Pause an in-flight round. Engine composable (Plan 04-03) calls cancelAnimationFrame. */
    pause({ commit, state }): void {
      if (state.status !== 'running') {
        return;
      }
      commit('setStatus', 'paused');
    },
    /** Resume a paused round. Engine composable re-enters requestAnimationFrame. */
    resume({ commit, state }): void {
      if (state.status !== 'paused') {
        return;
      }
      commit('setStatus', 'running');
    },
    /**
     * Round complete. Engine dispatches this with the finishing positions
     * already committed via setPositions. Auto-advances to the next round
     * OR finalises the series after round 5 (RACE-08).
     *
     * Phase 5 will fill in the results/append payload using `finalPositions`;
     * Phase 4 stub-dispatches with the order so Phase 5 has a stable shape.
     */
    finishRound(
      { commit, dispatch, state, rootState },
      payload: { order: ReadonlyArray<string> },
    ): void {
      if (state.status !== 'running') {
        return;
      }
      // Stub dispatch — results module currently no-ops; Phase 5 implements append
      dispatch(
        'results/append',
        { roundIndex: state.currentRoundIndex, order: payload.order },
        { root: true },
      );

      const nextIndex = state.currentRoundIndex + 1;
      if (nextIndex >= 6) {
        commit('setStatus', 'finished');
        return;
      }
      const nextRound = rootState.program.rounds[nextIndex];
      if (!nextRound) {
        commit('setStatus', 'finished'); // defensive — should not happen with a 6-round program
        return;
      }
      commit('setCurrentRoundIndex', nextIndex);
      commit('setPositions', buildPositions(nextRound.runners));
      // status stays 'running' — engine composable schedules the next-round tick after the 800ms breath
    },
  },
};
