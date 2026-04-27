---
phase: 04-race-engine-track
verified: 2026-04-24T19:50:00Z
status: passed
score: 30/30 must-haves verified
overrides_applied: 0
re_verification: false
---

# Phase 4: Race Engine & Track — Verification Report

**Phase Goal:** Deliver the centrepiece of the submission — horses visibly moving and overtaking on a 10-lane track across all six rounds, driven by a clean requestAnimationFrame loop and a finite-state Start/Pause/Resume machine that never snaps position on resume.

**Verified:** 2026-04-24T19:50:00Z
**Status:** passed
**Re-verification:** No — initial verification

## Goal Achievement

### ROADMAP Success Criteria (Phase 4 contract)

| # | Success Criterion | Status | Evidence |
|---|-------------------|--------|----------|
| SC-1 | Clicking "Start" runs round 1, rounds 2–6 auto-advance with finishing order | ✓ VERIFIED | `useRaceEngine.finishCurrentRound()` builds `order` from `firstCrossTimestamp` map, dispatches `race/finishRound`, schedules next round after 800ms; SUMMARY.md Task 3 Playwright table confirms "Rounds 1→2→3→4 each ~28s; observed 4 round transitions with auto-advance + 800ms breath ✓" and "After all 6 rounds: status='finished', currentRoundIndex=5 ✓" |
| SC-2 | Start/Pause/Resume button reflects FSM state; race module enforces explicit FSM | ✓ VERIFIED | `App.vue:50` `raceLabel = computed<'Start'|'Pause'|'Resume'>`; `App.vue:61-67` `raceDisabled` + `generateDisabled` computeds; `RACE_TRANSITIONS` frozen table in `src/features/race/lib/fsm.ts`; race store mutation guards via `isValidTransition`; 5 FSM states (idle\|ready\|running\|paused\|finished) typed in `src/types/index.ts` |
| SC-3 | Mid-round Pause freezes within one frame; Resume continues without snap | ✓ VERIFIED | `useRaceEngine.pause()` calls `cancelAnimationFrame` + `lastTimestamp = 0`; first frame after resume re-seeds (`if (lastTimestamp === 0) { lastTimestamp = timestamp; ... return }` — dt=0 first frame). SUMMARY Task 3: "Resume → no snap (RACE-03): Frame 1: 0px jump (lastTimestamp=0 reseed); Frame 2: +0.26px ✓" |
| SC-4 | 10-lane track + lane numbers + FINISH line + distance label; weighted-random with overtakes | ✓ VERIFIED | `RaceTrack.vue` v-for 10 `RaceLane` + `FinishLine` + `RaceDistanceLabel`; `RaceLane.vue` shows lane-number cell + runner with HorseSwatch; `FinishLine.vue` is 4px `$color-accent` strip absolute right; distance label per FSM state ("1st Lap — 1200m" etc.); `computeSpeed` formula uses condition + `±NOISE_RANGE` jitter for overtakes |
| SC-5 | Vitest covers speed function, tick advancement, finish detection — seeded determinism | ✓ VERIFIED | `engine.spec.ts` ships 18 assertions across 4 describe blocks: `computeSpeed` (6 incl. determinism by seed), `advancePosition` (5 incl. framerate-independence), `detectFinish` (4), `mulberry32` (3); all seeded with `mulberry32(42|123|99)` for determinism |

**ROADMAP Score:** 5/5 success criteria verified

### Observable Truths (Aggregated from PLAN frontmatter must_haves)

#### Plan 04-01 (FSM + Race Store)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | RaceStatus FSM enforces transitions; invalid are silent no-ops (no throw) | ✓ VERIFIED | `! grep "throw new Error" src/features/race/store/index.ts` exits 0; `RACE_TRANSITIONS` Object.freeze in `fsm.ts:25-31`; setStatus mutation early-returns on self-loop + invalid |
| 2 | program/generate dispatches race/markReady (idle→ready) | ✓ VERIFIED | `dispatch('race/markReady', null, { root: true })` in `src/features/program/store/index.ts`; program spec asserts `race.status === 'ready'` after generate |
| 3 | race/start commits running + currentRoundIndex:0 + 10 RunnerPositions seeded | ✓ VERIFIED | `start` action in race store: `commit('setCurrentRoundIndex', 0)` + `commit('setPositions', buildPositions(round.runners))` + `commit('setStatus', 'running')` |
| 4 | race/pause from running only; race/resume from paused only | ✓ VERIFIED | Both actions early-return when status mismatches (FSM guard); spec covers both paths |
| 5 | race/finishRound advances index; on round 5 commits finished | ✓ VERIFIED | `if (nextIndex >= 6) commit('setStatus', 'finished')` in race store finishRound action |
| 6 | race/reset commits ready, -1, [] | ✓ VERIFIED | `reset` mutation in race store: status='ready', currentRoundIndex=-1, positions=[] |
| 7 | pnpm lint:store remains green (STATE-03) | ✓ VERIFIED | Run output: "STATE-03 OK — no direct store.state mutations detected" |

#### Plan 04-02 (Pure Engine Library)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 8 | computeSpeed formula correct (BASE × (FLOOR + (cond/100)·(CEIL-FLOOR)) × (1+noise)) | ✓ VERIFIED | `engine.ts:69-74` matches formula; spec asserts cond=100/rng=0.5→60, cond=1/rng=0.5→30.3, cond=50/rng=0→33.75, cond=50/rng=1→56.25 |
| 9 | advancePosition clamped at finish line | ✓ VERIFIED | `Math.min(roundDistance, currentDistance + speedMps * dtSec)` in engine.ts; spec asserts (1190,30,1.0,1200) → 1200 |
| 10 | detectFinish all-or-nothing | ✓ VERIFIED | `positions.every(p => p.distance >= roundDistance)` in engine.ts; spec covers empty, all-finished, one-short |
| 11 | mulberry32 deterministic | ✓ VERIFIED | Spec asserts same-seed-same-sequence (5-call byte-identical) + different-seed-different-output |
| 12 | Locked constants: BASE_SPEED_MPS=60, FLOOR=0.5, CEIL=1.0, NOISE_RANGE=0.25 | ✓ VERIFIED | `grep -Eq "BASE_SPEED_MPS\s*=\s*60"` + `grep -Eq "NOISE_RANGE\s*=\s*0\.25"` both exit 0 |
| 13 | Pure: zero DOM/Vue/Vuex imports | ✓ VERIFIED | `! grep -E "from ['\"](vue\|vuex)"` exits 0; only imports `@/types` |

#### Plan 04-03 (Race Engine Composable + Components)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 14 | useRace().toggle dispatches start/pause/resume by FSM state; idle/finished no-op | ✓ VERIFIED | `useRace.ts` toggle switch covers ready→start, running→pause, paused→resume; spec covers all 5 FSM states (8 tests total) |
| 15 | useRaceEngine owns rAF loop with delta-time + setProperty('--runner-x') DOM writes; no setInterval | ✓ VERIFIED | `requestAnimationFrame`/`cancelAnimationFrame` + `el.style.setProperty('--runner-x', ...)` present; `! grep "setInterval" useRaceEngine.ts` exits 0 |
| 16 | On pause, lastTimestamp=0 reseed for no-snap on resume | ✓ VERIFIED | `pause()` sets `lastTimestamp = 0`; tick re-seeds in first-frame branch (`if (lastTimestamp === 0)`); SUMMARY Task 3 confirms visually verified |
| 17 | When all 10 cross finish, dispatch finishRound + 800ms breath + next-round tick | ✓ VERIFIED | `finishCurrentRound()` builds order, dispatches, `setTimeout(... INTER_ROUND_DELAY_MS)` (800) before re-syncing + next rAF |
| 18 | RaceLane: lane number + track + runner with HorseSwatch + exposed runnerEl | ✓ VERIFIED | `RaceLane.vue` template includes `.race-lane__number` + `.race-lane__track` + runner div with `<HorseSwatch>` + `defineExpose({ runnerEl })` |
| 19 | FinishLine: 4px $color-accent vertical strip absolute-right | ✓ VERIFIED | `FinishLine.vue` SCSS: `width: $track-finish-line-width; background: $color-accent; right: 0` |
| 20 | RaceDistanceLabel: pure presentational with text prop | ✓ VERIFIED | `RaceDistanceLabel.vue` defines `interface Props { text: string }`; renders `{{ text }}` |

#### Plan 04-04 (Integration + AppHeader extension)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 21 | App loads idle: Generate enabled, Start visible-disabled, distance label "Generate a program..." | ✓ VERIFIED | App.vue raceDisabled covers idle; distanceLabelText computed has `case 'idle': return 'Generate a program to ready the track.'`; SUMMARY Task 3 confirms visually |
| 22 | Generate → Start enabled, distance label "1st Lap — 1200m", 10 lanes parked at x=0 | ✓ VERIFIED | program/generate dispatches race/markReady (status→ready); RaceTrack lanes computed renders round 0 when currentRoundIndex < 0; SUMMARY confirms |
| 23 | Start → race begins, label flips Pause, Generate disabled, horses move L→R, FINISH visible | ✓ VERIFIED | `track.start()` in onToggleRace; raceLabel='Pause' when running; generateDisabled covers running/paused; SUMMARY: "position 0 → 308px linear over 1.5s ✓" |
| 24 | Pause → freeze in one frame, label flips Resume, Generate stays disabled (PROG-04) | ✓ VERIFIED | engine.pause() cancels rAF synchronously; raceLabel='Resume' when paused; generateDisabled covers paused; SUMMARY: "position 571.62px → 571.62px frozen for 800ms ✓" |
| 25 | Resume → motion continues with no snap (RACE-03) | ✓ VERIFIED | lastTimestamp=0 reseed pattern; SUMMARY Task 3: "Frame 1: 0px jump (lastTimestamp=0 reseed); Frame 2: +0.26px; +250ms: +5.96px (linear continuation) ✓" |
| 26 | All 10 cross finish → 800ms breath → round 2 starts under "2nd Lap — 1400m"; 6 rounds auto-advance | ✓ VERIFIED | finishCurrentRound + setTimeout(800ms); ORDINAL array in RaceTrack distanceLabelText; SUMMARY: "Rounds 1→2→3→4 each ~28s; observed 4 round transitions ✓" |
| 27 | After round 6, label "Series complete...", Start disabled, Generate enabled | ✓ VERIFIED | `case 'finished': return 'Series complete — Generate Program to run again'`; raceDisabled covers finished; generateDisabled covers only running/paused; SUMMARY: "After all 6 rounds: status='finished', Start disabled, Generate enabled ✓" |
| 28 | Generate from finished → fresh program + ready re-entry | ✓ VERIFIED | finished→ready transition in RACE_TRANSITIONS table; program/generate dispatches markReady which calls setStatus('ready'); SUMMARY: "click Generate → status='ready'; click Start → status='running', currentRoundIndex=0, fresh program ✓" |
| 29 | Console clean during full series | ✓ VERIFIED | SUMMARY Task 3: "Console clean: 0 errors, 0 warnings, 0 Vuex strict-mode throws ✓" |
| 30 | TrackPlaceholder.vue DELETED | ✓ VERIFIED | `test ! -f src/features/race/components/TrackPlaceholder.vue` exits 0; `! grep TrackPlaceholder src/components/AppLayout.vue` exits 0 |

**Score:** 30/30 truths verified

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `src/features/race/lib/fsm.ts` | Pure isValidTransition + RACE_TRANSITIONS | ✓ VERIFIED | exports both; imported by race store |
| `src/features/race/store/index.ts` | 4 mutations + 5 actions, FSM-guarded | ✓ VERIFIED | setStatus/setCurrentRoundIndex/setPositions/reset + markReady/start/pause/resume/finishRound; no throws |
| `src/features/race/store/index.spec.ts` | FSM matrix + 12+ behaviour tests | ✓ VERIFIED | 21 `it()` blocks |
| `src/features/program/store/index.ts` | dispatches race/markReady | ✓ VERIFIED | grep confirms |
| `src/features/program/store/index.spec.ts` | + race.status === 'ready' assertion | ✓ VERIFIED | 9 `it()` blocks (was 8) |
| `src/features/race/lib/engine.ts` | 4 constants + 4 functions, pure | ✓ VERIFIED | BASE_SPEED_MPS=60, NOISE_RANGE=0.25, no Vue/Vuex |
| `src/features/race/lib/engine.spec.ts` | TEST-02: 18+ assertions, seeded | ✓ VERIFIED | 18 `it()` blocks |
| `src/features/race/composables/useRace.ts` | Extended with start/pause/resume/toggle | ✓ VERIFIED | All 4 dispatchers present |
| `src/features/race/composables/useRace.spec.ts` | 5 toggle FSM-state tests | ✓ VERIFIED | 8 `it()` blocks |
| `src/features/race/composables/useRaceEngine.ts` | rAF loop + DOM writes + 800ms breath | ✓ VERIFIED | All required patterns present |
| `src/features/race/components/RaceLane.vue` | Lane num + runner + HorseSwatch + defineExpose | ✓ VERIFIED | `translate3d(var(--runner-x...` + defineExpose({ runnerEl }) |
| `src/features/race/components/FinishLine.vue` | 4px accent strip | ✓ VERIFIED | $track-finish-line-width + $color-accent |
| `src/features/race/components/RaceDistanceLabel.vue` | text prop, pure presentational | ✓ VERIFIED | text prop + interpolation |
| `src/features/race/components/RaceTrack.vue` | useRaceEngine + 10-lane v-for + FinishLine + RaceDistanceLabel + defineExpose | ✓ VERIFIED | All composition pieces present |
| `src/components/AppHeader.vue` | 3 optional props with withDefaults | ✓ VERIFIED | raceLabel/raceDisabled/generateDisabled with defaults 'Start'/false/false |
| `src/components/AppHeader.spec.ts` | 5 baseline + 6 new prop tests | ✓ VERIFIED | 11 `it()` blocks |
| `src/App.vue` | useRace + 3 computeds + onToggleRace + bindAppLayout | ✓ VERIFIED | All FSM-derived computeds + handler + fix-up function-style ref |
| `src/components/AppLayout.vue` | RaceTrack + defineExpose trackRef | ✓ VERIFIED | Import RaceTrack, render with `ref="trackRef"`, defineExpose |
| `src/features/race/components/TrackPlaceholder.vue` | DELETED | ✓ VERIFIED | `test ! -f` exits 0 |

### Key Link Verification

| From | To | Via | Status |
|------|-----|-----|--------|
| race/store/index.ts | race/lib/fsm.ts | `import { isValidTransition }` | ✓ WIRED |
| program/store/index.ts | race/markReady | `dispatch('race/markReady', null, { root: true })` | ✓ WIRED |
| useRaceEngine.ts | race/lib/engine.ts | `import { computeSpeed, advancePosition, detectFinish }` | ✓ WIRED |
| useRaceEngine.ts | race/start, race/pause, race/resume, race/finishRound | `store.dispatch(...)` | ✓ WIRED |
| RaceTrack.vue | useRaceEngine | `useRaceEngine()` + surfaceRef + laneRunnerRefs | ✓ WIRED |
| RaceTrack.vue | RaceLane.vue | v-for with :ref="(el) => collectLaneRef(i, el)" | ✓ WIRED |
| App.vue | AppLayout (trackRef chain) | `:ref="bindAppLayout"` + layout?.trackRef | ✓ WIRED (fix-up commit `e2526d9`) |
| App.vue | AppHeader | `:race-label`, `:race-disabled`, `:generate-disabled`, `@toggle-race` | ✓ WIRED |
| AppLayout.vue | RaceTrack.vue | `<RaceTrack ref="trackRef" />` + `defineExpose({ trackRef })` | ✓ WIRED |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|---------------------|--------|
| RaceTrack.vue | `lanes` | computed from `renderRound.runners` × `horsesById.value.get(horseId)` (driven by `useProgram().rounds` + `useHorses().horseList`) | Yes — Phase 2 horses/seed produces 20 horses; Phase 3 program/generate produces 6 rounds × 10 runners | ✓ FLOWING |
| RaceTrack.vue | `distanceLabelText` | computed from `status.value` + `renderRound.value` (FSM-driven) | Yes — drives all 5 state strings; SUMMARY confirms each verified | ✓ FLOWING |
| RaceLane.vue | `--runner-x` CSS var | `el.style.setProperty('--runner-x', ${x}px)` from useRaceEngine tick | Yes — `x = positionsLocal[i].distance * pxPerMeter`; SUMMARY confirms 0→308px linear motion | ✓ FLOWING |
| AppHeader.vue | `raceLabel`, `raceDisabled`, `generateDisabled` | App.vue computeds reading `useRace().status` | Yes — FSM transitions drive label flips Start↔Pause↔Resume; SUMMARY Task 3 confirms each | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Lint passes | `pnpm lint` | exit 0 | ✓ PASS |
| Format passes | `pnpm exec prettier --check src/` | "All matched files use Prettier code style!" | ✓ PASS |
| Type-check passes | `pnpm type-check` | exit 0 (vue-tsc strict) | ✓ PASS |
| Unit tests pass | `pnpm test:unit` | "Test Files 9 passed (9), Tests 111 passed (111)" | ✓ PASS |
| Build passes | `pnpm build` | "✓ 81 modules transformed; CSS 7.65 kB; JS 91.08 kB; built in 543ms" | ✓ PASS |
| Store guard passes | `pnpm lint:store` | "STATE-03 OK — no direct store.state mutations detected" | ✓ PASS |
| Engine spec exit | `pnpm test:unit src/features/race/lib/engine.spec.ts` | passes (subset of 111-test run) | ✓ PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| RACE-01 | 04-04 | Start runs round 1; rounds 2–6 auto-advance | ✓ SATISFIED | finishCurrentRound + setTimeout(800ms); SUMMARY Task 3 confirms 6-round auto-advance |
| RACE-02 | 04-04 | Button toggles Start/Pause/Resume by FSM, disabled with no Program | ✓ SATISFIED | App.vue raceLabel computed switches on status; raceDisabled covers idle/finished |
| RACE-03 | 04-03 | Pause freezes in one frame; Resume continues without snap | ✓ SATISFIED | lastTimestamp=0 reseed pattern; SUMMARY Task 3 "Frame 1: 0px jump ✓" |
| RACE-04 | 04-03 + 04-04 | 10-lane track + lane numbers + FINISH + distance label | ✓ SATISFIED | RaceTrack v-for 10 RaceLane + FinishLine + RaceDistanceLabel; SUMMARY confirms visually |
| RACE-05 | 04-03 | Lane-bound runner motion (lane assignment stable per round) | ✓ SATISFIED | RaceLane positions runner via `--runner-x` CSS var on absolute element within lane track |
| RACE-06 | 04-02 | Weighted-random speed function (condition + noise) | ✓ SATISFIED | computeSpeed formula in engine.ts; spec covers boundaries (cond=1, 50, 100; rng=0, 0.5, 1) |
| RACE-07 | 04-02 + 04-03 | rAF loop with delta-time framerate-independence | ✓ SATISFIED | advancePosition delta-time math + useRaceEngine rAF tick with `dtSec = (timestamp - lastTimestamp) / 1000` |
| RACE-08 | 04-01 + 04-03 | Round completes when all 10 cross finish; finishing order captured | ✓ SATISFIED | finishRound action + finishCurrentRound builds order from firstCrossTimestamp Map |
| STATE-04 | 04-01 | RaceStatus FSM with explicit transition table | ✓ SATISFIED | RACE_TRANSITIONS frozen Record; isValidTransition guard in setStatus mutation |
| TEST-02 | 04-02 | Vitest covers speed/tick/finish with seeded determinism | ✓ SATISFIED | engine.spec.ts: 18 assertions, mulberry32(42\|123\|99) for determinism |
| PROG-04 | 03-02 + 04-04 | Generate disabled while race running/paused; regen resets state | ✓ SATISFIED | generateDisabled computed covers running/paused (Phase 4); regen-resets-state from Phase 3 |

**No orphaned requirements.** All 11 declared phase requirements are claimed by at least one plan in the phase.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| (none) | — | — | — | All anti-pattern greps clean: no setInterval, no animation libs, no transition on transform, no raw hex in race component styles |

Note on the "transition.*transform" greps: only matches in the `useRaceEngine.ts` and `RaceTrack.vue` are inside comments documenting the anti-pattern itself ("No CSS transition on the runner's transform"), not actual CSS. The component CSS uses `transform: translate3d(var(--runner-x, 0px), -50%, 0)` with NO transition declared.

### Fix-up Commit

**Commit `e2526d9` (fix-up during human-verify):** Replaced `useTemplateRef('layoutRef')` + `<AppLayout ref="layoutRef" />` with function-style template ref binding (`:ref="bindAppLayout"`) in App.vue. Vue 3.5.33 quirk: the static-ref binding landed on `instance.refs.layoutRef` but the `useTemplateRef` Ref stayed undefined, causing the click chain `AppHeader @toggle-race → onToggleRace → layoutRef.value` to silently no-op.

The fix is a defensive function-callback pattern that handles both auto-unwrapped (Vue runtime proxy) and manual-Ref shapes. Documented in `04-04-SUMMARY.md` Tech Patterns and committed atomically.

**Verification of fix:** `grep -n "bindAppLayout" src/App.vue` returns 2 matches (function definition + template binding); the click pathway is now exercised end-to-end via the SUMMARY Task 3 Playwright table (all 9 sequences green).

### PROG-04 Closure Note

**PROG-04 is now FULLY CLOSED.** This requirement spans two halves:
1. **Phase 3 (regen-resets-state):** Plan 03-02 closed this — clicking Generate twice produces a fresh program and resets dependent state (results.finished cleared via results/clear).
2. **Phase 4 (disabled-while-running):** Plan 04-04 closed this — `generateDisabled` computed in App.vue covers `running | paused` states, binding to AppHeader's `:generate-disabled` prop, which mirrors to the Generate Program button's `:disabled` attribute.

Both halves verified via SUMMARY Task 3 Playwright table: "Generate disabled" confirmed during running and paused states.

### Test Count Growth

| Phase | Tests | Files | Delta |
|-------|-------|-------|-------|
| Phase 3 baseline | 65 | 7 | — |
| Phase 4 (final) | 111 | 9 | +46 (race store +13, program +1, engine +18, useRace +8, AppHeader +6) |

`pnpm test:unit` returned: **111/111 tests passing across 9 files**.

### Human Verification Required

(none) — All 9 manual checkpoint items were programmatically verified via Playwright during human-verify, documented in 04-04-SUMMARY.md Task 3 evidence table. No outstanding human verification items.

### Documentation Inconsistency (Informational, Non-blocking)

The REQUIREMENTS.md status table at the bottom of the file (lines 144-157) still shows RACE-01..08, STATE-04, TEST-02 as "Pending" while the checkbox list at the top (lines 24-50) marks all `[x]` complete. The PROG-04 row also still says "Partial" though both halves are now closed.

**This is a documentation lag, not an implementation gap** — all underlying code, tests, and behaviours are verified complete. Recommend a small REQUIREMENTS.md cleanup pass (status column updates) as a follow-up, but it does NOT block Phase 4 from being marked done since the implementation is complete and the Phase 4 final REQ matrix is fully documented in `04-04-SUMMARY.md`.

### Gates Summary

All project gates green:
- `pnpm lint` exit 0
- `pnpm exec prettier --check src/` "All matched files use Prettier code style!"
- `pnpm type-check` exit 0
- `pnpm test:unit` 111/111 passing across 9 files
- `pnpm lint:store` "STATE-03 OK"
- `pnpm build` 81 modules; CSS 7.65 kB; JS 91.08 kB

---

_Verified: 2026-04-24T19:50:00Z_
_Verifier: Claude (gsd-verifier)_
