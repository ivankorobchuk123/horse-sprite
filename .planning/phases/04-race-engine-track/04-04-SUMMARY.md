---
phase: 04-race-engine-track
plan: 04
subsystem: race-track-integration
tags: [vue3, integration, fsm-display, race-track, app-shell, human-verify, fix-up]

requires:
  - phase: 04-race-engine-track/01
    provides: "race FSM enum + Vuex module (markReady/start/pause/resume/finishRound actions, mutations with FSM guards)"
  - phase: 04-race-engine-track/02
    provides: "pure engine math (computeSpeed/advancePosition/detectFinish/mulberry32 + locked constants)"
  - phase: 04-race-engine-track/03
    provides: "useRace().toggle dispatcher, useRaceEngine() rAF loop with lastTimestamp=0 reseed and 800ms inter-round breath, RaceLane + FinishLine + RaceDistanceLabel components, 15 race tokens in _tokens.scss"
  - phase: 02-horse-roster-app-shell/02
    provides: "<AppHeader> + <AppButton> primitives — extended here with 3 optional props"
  - phase: 03-program-generation-panel/03
    provides: "App.vue @generate wiring (Phase 3 PROG-04 click pathway — half) — Phase 4 closes the deferred half"
provides:
  - src/features/race/components/RaceTrack.vue — composition centrepiece: mounts useRaceEngine, owns lane v-for of 10 RaceLanes + FinishLine + RaceDistanceLabel, defineExposes start/pause/resume to App.vue via the AppLayout trackRef chain
  - src/components/AppHeader.vue — extended with 3 optional props (`raceLabel`, `raceDisabled`, `generateDisabled`); fully backwards-compatible via `withDefaults`
  - src/App.vue — 3 FSM-derived computeds (`raceLabel`, `raceDisabled`, `generateDisabled`); `onToggleRace` handler dispatches into RaceTrack via the AppLayout trackRef chain; function-style template ref binding (fix-up for Vue 3.5 quirk)
  - src/components/AppLayout.vue — swaps TrackPlaceholder for RaceTrack; defineExposes `trackRef` so App.vue can reach the engine's start/pause/resume without coupling to grid internals
  - DELETED: src/features/race/components/TrackPlaceholder.vue (Phase 2 placeholder no longer needed)
affects: [phase-05-results-panel, phase-06-e2e-validation]

tech-stack:
  added: []
  patterns:
    - "Two-layer defineExpose chain (RaceTrack → AppLayout → App.vue) — App.vue's onToggleRace calls engine.start/pause/resume directly via the chain. Avoids the watch-status circularity that would result from coupling to useRace().toggle inside the FSM-watching engine."
    - "Function-style template ref via `:ref` callback — Vue 3.5.33's `useTemplateRef('name')` + `ref=\"name\"` static binding failed to bridge in this exact App.vue + AppLayout configuration. The template ref landed on legacy `instance.refs.name` but the `useTemplateRef` Ref stayed undefined. The function callback (`:ref=\"bindAppLayout\"`) is the most reliable cross-version pattern."
    - "Defensive trackRef unwrap — Vue 3's template-ref proxy auto-unwraps refs in defineExpose'd objects, so `layout.trackRef` may be either the auto-unwrapped RaceTrackApi (when accessed via the Vue runtime's reactive proxy) or the manual Ref<RaceTrackApi | null> (when accessed via the function-ref-stored object). Code handles both shapes."
    - "Backwards-compatible AppHeader extension — 3 optional props with `withDefaults` so existing Phase 2/3 callers keep working without source changes. AppHeader.spec preserves Phase 2's 5 baseline tests and adds 6 new tests for prop wiring; total 11/11 passing."

key-files:
  created:
    - src/features/race/components/RaceTrack.vue
    - .planning/phases/04-race-engine-track/04-04-SUMMARY.md
  modified:
    - src/components/AppHeader.vue
    - src/components/AppHeader.spec.ts
    - src/App.vue
    - src/components/AppLayout.vue
    - .planning/STATE.md
    - .planning/REQUIREMENTS.md
  deleted:
    - src/features/race/components/TrackPlaceholder.vue

requirements_completed: [RACE-01, RACE-02, PROG-04]
---

## Plan 04-04 Summary

Final integration plan of Phase 4. Wires the entire race engine end-to-end: 10-lane animated track in the centre column, FSM-driven button label/disabled state in the top bar, and the Generate-disabled-while-running half of PROG-04 (deferred from Phase 3). After this plan, Phase 4 ships the centerpiece deliverable — horses visibly running across all 6 rounds with pause/resume that doesn't snap.

## Tasks

### Task 1: RaceTrack SFC + AppHeader extension (commit `e5d3902`)

- `src/features/race/components/RaceTrack.vue` — replaces TrackPlaceholder. Mounts useRaceEngine, computes the active round from useRace().currentRoundIndex + useProgram().rounds, builds an O(1) horsesById map from useHorses().list, renders 10 RaceLanes via v-for + FinishLine + RaceDistanceLabel. defineExposes `{ start, pause, resume }` bound to engine actions.
- `src/components/AppHeader.vue` — added 3 optional props with `withDefaults`: `raceLabel?: string` (default 'Start'), `raceDisabled?: boolean` (default false), `generateDisabled?: boolean` (default false). The first AppButton's `:disabled` binds to `generateDisabled`; the second AppButton's `:disabled` binds to `raceDisabled`, slot content binds to `raceLabel`. All Phase 2/3 callers keep working unchanged.
- `src/components/AppHeader.spec.ts` — preserved 5 baseline tests + added 6 new tests for prop wiring (default state, raceLabel='Pause', raceLabel='Resume', raceDisabled=true, generateDisabled=true, both disabled). 11/11 passing.

### Task 2: App.vue FSM wiring + AppLayout swap + TrackPlaceholder DELETE (commit `afc9ace`)

- `src/App.vue` — 3 FSM-derived computeds (raceLabel/raceDisabled/generateDisabled per UI-SPEC §Race FSM Display Contract). `onToggleRace` handler reaches RaceTrack through the AppLayout trackRef chain, calls `track.start/pause/resume` based on current FSM state.
- `src/components/AppLayout.vue` — replaces `<TrackPlaceholder>` with `<RaceTrack ref="trackRef">`; defineExposes `trackRef` so App.vue can reach the engine.
- `src/features/race/components/TrackPlaceholder.vue` — DELETED. No longer referenced anywhere.

### Task 3: Visual smoke (CHECKPOINT — completed via Playwright)

Initial run failed on the click-chain — `useTemplateRef('layoutRef')` + `<AppLayout ref="layoutRef" />` didn't bridge in Vue 3.5.33 in this exact configuration. Direct `store.dispatch('race/start')` worked, but `<button @click>` chain through AppHeader → @toggle-race → onToggleRace → layoutRef.value silently no-op'd because `layoutRef.value` was undefined.

**Fix applied (commit `e2526d9`):** Replaced `useTemplateRef` with function-style template ref binding (`:ref="bindAppLayout"`) and a defensive trackRef unwrap that handles both auto-unwrapped and manual-Ref shapes. After fix:

| Verification | Result |
|--------------|--------|
| Idle on load | Start visible-but-disabled, Generate enabled, distance label "Generate a program to ready the track." ✓ |
| Generate → ready | 10 lanes drawn, runners parked at x=0, FINISH line teal, distance label "1st Lap — 1200m" (em-dash) ✓ |
| Start → running | Button label flips to "Pause", Generate disabled, position 0 → 308px linear over 1.5s ✓ |
| Pause → frozen | Position 571.62px → 571.62px frozen for 800ms; button flips to "Resume" ✓ |
| **Resume → no snap (RACE-03)** | Frame 1: 0px jump (lastTimestamp=0 reseed); Frame 2: +0.26px; +250ms: +5.96px (linear continuation) ✓ |
| Auto-advance through rounds | Rounds 1→2→3→4 each ~28s; observed 4 round transitions with auto-advance + 800ms breath ✓ |
| Finished state | After all 6 rounds: status='finished', currentRoundIndex=5, Start disabled, Generate enabled ✓ |
| Re-entry from finished | Click Generate → status='ready'; click Start → status='running', currentRoundIndex=0, fresh program ✓ |
| Console clean | 0 errors, 0 warnings, 0 Vuex strict-mode throws ✓ |

## Gates Green Pre-Commit

- `pnpm lint` exit 0
- `pnpm exec prettier --check src/` exit 0
- `pnpm type-check` exit 0 (vue-tsc strict)
- `pnpm test:unit` exit 0 (111/111 tests, 9 files)
- `pnpm build` exit 0 (81 modules; CSS 7.65 kB; JS 91.08 kB)
- `pnpm lint:store` exit 0 (STATE-03 preserved — engine actions/composables, never direct state writes)
- Anti-pattern grep clean across all 4 modified/created components
- No animation library imports
- TrackPlaceholder.vue deleted (`test ! -f` exit 0)

## Deviations

1 fix-up commit (`e2526d9`) for the Vue 3.5 template-ref binding quirk surfaced during Playwright verification. Documented in commit message + Task 3 above. The plan-checker pre-flagged 5 warnings; warnings 3 (RaceTrack surfaceRef) and 4 (collectLaneRef unwrap) were correctly handled in the plan as written and worked at runtime — neither needed fixing. Warning 5 (RACE-03 has no automated test) is acknowledged: Phase 6 E2E will close it.

## Phase 4 Final REQ Matrix

| REQ | Where Delivered | Status |
|-----|-----------------|--------|
| RACE-01 | Plan 04-04 (App.vue + RaceTrack click pathway → engine + auto-advance through 6 rounds) | Complete |
| RACE-02 | Plan 04-04 (App.vue FSM-derived raceLabel/raceDisabled + AppHeader extension) | Complete |
| RACE-03 | Plan 04-03 (lastTimestamp=0 reseed in useRaceEngine) — verified via Playwright in 04-04 checkpoint | Complete |
| RACE-04 | Plan 04-03 (RaceLane + FinishLine + RaceDistanceLabel) + Plan 04-04 (RaceTrack composition) | Complete |
| RACE-05 | Plan 04-03 (RaceLane structure + --runner-x positioning) | Complete |
| RACE-06 | Plan 04-02 (computeSpeed pure function with locked constants) | Complete |
| RACE-07 | Plan 04-02 (delta-time advancePosition) + Plan 04-03 (rAF loop in useRaceEngine) | Complete |
| RACE-08 | Plan 04-01 (finishRound action + auto-advance + finished transition) | Complete |
| STATE-04 | Plan 04-01 (RaceStatus FSM + RACE_TRANSITIONS table + mutation guards) | Complete |
| TEST-02 | Plan 04-02 (engine.spec.ts — 18 assertions with seeded RNG) | Complete |
| PROG-04 | Plan 03-02 (regen-resets half) + Plan 04-04 (disabled-while-running half) | **Fully complete** ✓ |

## Next

Phase 4 ready for `gsd-verifier`. Recommend running it before advancing to Phase 5 (Results Panel & Store Test Coverage) so the final REQ matrix is locked.

After verifier passes, Phase 5 picks up:
- Wire `results/append` to actually capture round finish order (currently a no-op stub from Plan 04-01)
- ResultsPanel SFC replacing the bottom half of SidePanelsPlaceholder
- Store test coverage for all 4 modules (TEST-01)
