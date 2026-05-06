// src/features/results/store/index.ts
// Namespaced Vuex module for finished-round results.
//
// Phase 5 Plan 05-01: real `append` action lives here. The race FSM dispatches
// `results/append` from `finishRound` (race/store/index.ts) — this module owns
// the write. Components never dispatch append directly; results are an
// append-only side-effect of the race engine.
//
// Idempotency contract (RES-01, T-05-03 mitigation):
//   Re-dispatching `results/append` with a roundIndex that already exists
//   REPLACES the existing entry. This makes the action safe to re-enter if
//   the FSM re-runs a round (e.g. after a hypothetical reset path). It is
//   covered by the spec — see Test 4.

import type { Module } from 'vuex';
import type { RootState } from '@/store/types';
import type { RaceResult } from '@/types';
import type { ResultsState } from './types';

const state = (): ResultsState => ({
  finished: [],
});

export const results: Module<ResultsState, RootState> = {
  namespaced: true,
  state,
  getters: {
    // No getters yet — the read surface lives in useResults composable.
  },
  mutations: {
    /** Wipe all captured results. Called when a fresh program is generated (PROG-04). */
    clear(state) {
      state.finished = [];
    },
    /**
     * Append a RaceResult to state.finished, or replace the existing entry
     * with the same roundIndex (idempotent on roundIndex). Always emits a
     * fresh frozen array reference so reactivity sees the change.
     *
     * T-05-02 mitigation: Object.freeze on the new array prevents
     * out-of-band mutation by consumers holding the slice.
     */
    appendResult(state, result: RaceResult) {
      const existingIdx = state.finished.findIndex(
        (entry) => entry.roundIndex === result.roundIndex,
      );
      const next = [...state.finished];
      if (existingIdx >= 0) {
        next[existingIdx] = result;
      } else {
        next.push(result);
      }
      state.finished = Object.freeze(next);
    },
  },
  actions: {
    /** Manual reset hook used by program/generate via root dispatch. */
    clear({ commit }): void {
      commit('clear');
    },
    /**
     * Real append (Plan 05-01 — replaces the Phase 4 no-op stub). The race
     * module's `finishRound` action dispatches this with `{ roundIndex, order }`
     * once a round completes. The action defensively copies + freezes
     * `payload.order` (T-05-01 mitigation) — incoming arrays may be reused
     * by the engine's per-round position buffer, so we capture a stable
     * snapshot here before committing the mutation.
     */
    append({ commit }, payload: { roundIndex: number; order: ReadonlyArray<string> }): void {
      const result: RaceResult = {
        roundIndex: payload.roundIndex,
        order: Object.freeze([...payload.order]),
      };
      commit('appendResult', result);
    },
  },
};
