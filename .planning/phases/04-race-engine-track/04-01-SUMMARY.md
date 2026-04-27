---
phase: 04-race-engine-track
plan: 01
subsystem: state-management
tags: [vuex4, finite-state-machine, race-store, cross-module-dispatch, vitest, tdd]

# Dependency graph
requires:
  - phase: 01-foundation-store-architecture
    provides: race module skeleton (RaceState type, namespaced module shell), RaceStatus enum + RunnerPosition type, root store wiring
  - phase: 03-program-generation-panel
    provides: program/generate action with results/clear dispatch (extended here), Program type + generator, freshStore() Vitest pattern
provides:
  - Pure FSM transition helper (isValidTransition + frozen RACE_TRANSITIONS) — single source of truth for STATE-04
  - Race Vuex module fully populated (4 mutations + 5 actions) with anti-pattern #19 silent-no-op transition guards
  - Cross-module coupling — program/generate now dispatches race/markReady so the chain `Program lands → race FSM wakes` closes at the contract level
  - 13 new unit tests (12 race + 1 program) covering the 25-cell transition matrix, FSM happy path, every illegal-transition no-op, finishRound auto-advance, finishRound→finished on round 5, and idle→ready cross-module dispatch
  - results/append no-op stub (Phase 5 fills body — locks payload shape `{ roundIndex, order }` now)
affects: [04-02-engine-composable, 04-03-race-track-component, 04-04-app-header-wiring, 05-results-panel]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Pure-helper + mutation-guard split: the FSM table lives in lib/fsm.ts as a frozen Record<RaceStatus, ReadonlySet<RaceStatus>>; the store mutation calls isValidTransition() and early-returns. Spec asserts the helper directly (25 cells) and the store guard via dispatch behaviour (no-ops on illegal)."
    - "Anti-pattern #19 silent no-op enforcement: invalid FSM transitions produce zero side-effects (no throw, no console output, no commit). The setStatus mutation has two early-return guards (self-loop, illegal). Each action also early-returns if state.status doesn't match its expected entry state, so race/start from idle is a no-op rather than an error path."
    - "Cross-module dispatch via root: true — program/generate calls dispatch('race/markReady', null, { root: true }) to close the program → race coupling explicitly (option (b) per UI-SPEC). No Vuex subscriber pattern; the chain is visible in the action body."
    - "Stub-dispatch contract — race/finishRound dispatches results/append now (Phase 5 implements the real append). The results module ships a no-op append action so the dispatch resolves without warning. Locks the payload shape `{ roundIndex, order }` for Phase 5."
    - "Object.freeze on positions arrays — buildPositions() returns a frozen ReadonlyArray<RunnerPosition>, preventing accidental in-place mutations downstream and reinforcing the immutable-update contract."

key-files:
  created:
    - "src/features/race/lib/fsm.ts (32 LOC) — pure isValidTransition + RACE_TRANSITIONS frozen table"
    - "src/features/race/store/index.spec.ts (220 LOC) — 25-cell matrix + 12 store behaviour cases"
  modified:
    - "src/features/race/store/index.ts — populated with mutations (setStatus + guards, setCurrentRoundIndex, setPositions, reset) + actions (markReady, start, pause, resume, finishRound). Was empty Phase 1 skeleton."
    - "src/features/program/store/index.ts — generate action extended to dispatch race/markReady after results/clear (one new line + JSDoc update)"
    - "src/features/program/store/index.spec.ts — appended one new test asserting race.status === 'ready' after generate (no existing tests modified)"
    - "src/features/results/store/index.ts — added results/append no-op stub action (Phase 5 fills body) so race/finishRound's stub-dispatch has a target"

key-decisions:
  - "Plan 04-01: chose option (b) per UI-SPEC §Race FSM Transition Table — program/generate explicitly dispatches race/markReady (cross-module dispatch in the action body) rather than option (a) subscriber pattern in main.ts. Coupling is more visible/auditable in the action body and matches the pre-existing results/clear dispatch convention."
  - "Plan 04-01: added results/append as a no-op stub in this plan (Phase 5 owns the real implementation) — same precedent as Plan 03-02 added results/clear ahead of Phase 5. Locks the payload shape `{ roundIndex, order }` now so Plan 04-03's engine composable can dispatch with a stable contract."
  - "Plan 04-01: spec helper driveTo() dispatches race/markReady directly rather than relying on program/generate to wake the FSM. Task 1's spec tests the race module in isolation; the program → race coupling gets its own dedicated assertion in the program spec (Task 2). Keeps the FSM matrix tests independent of program-module wiring choices."
  - "Plan 04-01: setStatus mutation has TWO early-return guards (self-loop AND illegal-transition) instead of one combined check. Self-loops are idiomatically distinct from invalid transitions (a self-loop is a stable state being re-asserted; an invalid transition is a state machine violation), and splitting them makes the guard read like the spec."
  - "Plan 04-01: buildPositions() returns Object.freeze(ReadonlyArray<RunnerPosition>) — runtime freeze on top of the readonly type. Reinforces the immutable-update contract for any consumer that bypasses the type system."

patterns-established:
  - "Pattern: pure helper + mutation guard — FSM logic lives in a pure src/features/{X}/lib/*.ts module (testable in isolation, no store dependency); the store mutation imports the helper and consumes its return value to guard side-effects. Future state machines (results module Phase 5, any future workflow state) follow the same split."
  - "Pattern: silent no-op on FSM violation — mutations early-return without console output, throw, or any observable side-effect. Dispatchers that double-fire (e.g. spam race/start) become no-ops, not error states. Tests assert the no-op explicitly: dispatch + assert state unchanged."
  - "Pattern: stub-dispatch ahead of consumer — when one module needs to dispatch into another module that won't ship until later, the producer module ships the dispatch + the consumer ships a no-op stub. Locks the payload shape and proves the wiring resolves without warnings, deferring only the body. Used for results/clear (Plan 03-02), now results/append (Plan 04-01)."

requirements-completed: [STATE-04, RACE-08]

# Metrics
duration: ~10min
completed: 2026-04-24
---

# Phase 4 Plan 01: Race Module Population + FSM Wiring Summary

**Race Vuex module ships full STATE-04 finite-state machine with 4 mutations and 5 actions (silent no-op on invalid transitions per anti-pattern #19); program/generate now dispatches race/markReady to close the program → race coupling at the contract level.**

## Performance

- **Duration:** ~10 minutes
- **Started:** 2026-04-24T19:03:50Z
- **Completed:** 2026-04-24T19:08:30Z
- **Tasks:** 2 (both TDD: RED + GREEN)
- **Files modified:** 5 (2 created, 3 modified, 1 conditional add — results/append stub)

## Accomplishments

- **STATE-04 FSM enforcement** — `src/features/race/lib/fsm.ts` exports `isValidTransition` + frozen `RACE_TRANSITIONS` table; the race store's `setStatus` mutation guard calls it and silently no-ops on invalid transitions (anti-pattern #19). 25-cell transition matrix asserted programmatically.
- **Race module fully populated** — 4 mutations (`setStatus` with FSM guard, `setCurrentRoundIndex`, `setPositions`, `reset`) + 5 actions (`markReady`, `start`, `pause`, `resume`, `finishRound`). Each action early-returns if state.status doesn't match its expected entry state; double-clicks during transitions are no-ops, never error states.
- **RACE-08 round-completion flow** — `finishRound` auto-advances `currentRoundIndex` 0..5, rebuilds positions for the next round, flips to `finished` after round 5. Stub-dispatches `results/append` so Phase 5 can fill in the body without re-wiring the engine composable.
- **Program → race coupling** — `program/generate` extended to dispatch `race/markReady` (root-level) so the chain `Program lands → race FSM wakes` closes explicitly. Re-entry after a finished race also goes through this path (legal transition `finished → ready`).
- **Test coverage growth: 65 → 79 tests** (+13 = 12 race store + 1 program coupling). All 7 unit test files still green; lint:store STATE-03 guard still green; full project gate (type-check + lint + prettier + test:unit + lint:store + build) all green.

## Race FSM Transition Matrix (STATE-04)

| From → To | `idle` | `ready` | `running` | `paused` | `finished` |
|-----------|--------|---------|-----------|----------|------------|
| `idle`     |   —   |   ✓    |    ✗     |    ✗    |    ✗      |
| `ready`    |   ✓   |   —    |    ✓     |    ✗    |    ✗      |
| `running`  |   ✗   |   ✗    |    —     |    ✓    |    ✓      |
| `paused`   |   ✗   |   ✗    |    ✓     |    —    |    ✗      |
| `finished` |   ✓   |   ✓    |    ✗     |    ✗    |    —      |

**Triggers:**
- `idle → ready`: `program/generate` dispatches `race/markReady` (this plan wires it)
- `ready → running`: `race/start` (only fires from ready)
- `running → paused`: `race/pause`
- `paused → running`: `race/resume`
- `running → finished`: `race/finishRound` when `currentRoundIndex` was 5 before advance
- `finished → ready`: `program/generate` re-entry (also dispatches `race/markReady`)
- `finished → idle` / `ready → idle`: `race/reset` (mutation; called when a fresh program lands while finished)

✗ cells are silent no-ops: the mutation early-returns without throw, console, or commit (anti-pattern #19).

## Cross-Module Coupling Choice

Per UI-SPEC §Race FSM Transition Table, the planner offered two options:
- **(a)** Subscriber pattern in `main.ts` watches `program/setRounds` and dispatches `race/markReady`
- **(b)** `program/generate` action additionally dispatches `race/markReady` after `commit('setRounds', ...)`

**Chose option (b)** — coupling is visible in the action body, matches the pre-existing `dispatch('results/clear', null, { root: true })` convention, and avoids a global subscriber that future readers would need to discover separately. The dispatch lives next to the other root-level dispatches inside `generate`.

## Task Commits

Each task followed TDD with RED + GREEN commits (refactor not needed):

1. **Task 1 RED** — `67d36a7` (test): add failing race store spec + FSM transition helper
2. **Task 1 GREEN** — `7029ca0` (feat): populate race Vuex module with STATE-04 FSM + RACE-08
3. **Task 2 RED** — `e489416` (test): add failing program→race coupling assertion
4. **Task 2 GREEN** — `b2fa736` (feat): wire program/generate to dispatch race/markReady

**Plan metadata commit:** appended after this SUMMARY.md is written.

## Files Created/Modified

- `src/features/race/lib/fsm.ts` (NEW, 32 LOC) — pure FSM helper: `isValidTransition(from, to)` + frozen `RACE_TRANSITIONS` table
- `src/features/race/store/index.spec.ts` (NEW, ~220 LOC) — 25-cell transition matrix + 13 race-module behaviour tests
- `src/features/race/store/index.ts` (MODIFIED) — replaced empty Phase 1 skeleton with full mutations + actions; imports `isValidTransition`
- `src/features/program/store/index.ts` (MODIFIED) — `generate` action now dispatches `race/markReady` after `results/clear`; JSDoc extended
- `src/features/program/store/index.spec.ts` (MODIFIED) — appended one Phase 4 STATE-04 test (no existing tests touched)
- `src/features/results/store/index.ts` (MODIFIED — out of plan frontmatter) — added `append` action as a no-op stub (Phase 5 fills body); locks payload shape `{ roundIndex, order }` for `race/finishRound`'s stub dispatch

## Decisions Made

See `key-decisions` in the frontmatter above. Quick highlights:
- Cross-module coupling: option (b), explicit dispatch in `program/generate`
- Added `results/append` no-op stub in this plan (precedent: Plan 03-02 added `results/clear` ahead of Phase 5)
- Spec helper `driveTo()` dispatches `race/markReady` directly so Task 1 tests the race module in isolation

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Added `results/append` no-op stub action**
- **Found during:** Task 1 (race module population)
- **Issue:** `race/finishRound` action dispatches `results/append` per the plan's stub-dispatch contract, but the results module currently has no `append` action — only a commented Phase 5 stub. Without a target action, the dispatch logs a Vuex `[vuex] unknown action type: results/append` warning and the spec's beforeEach noise pollutes test output.
- **Fix:** Added a no-op `append({ commit }, payload)` action in `src/features/results/store/index.ts` with a JSDoc explaining Phase 5 fills the body. Locks the payload shape `{ roundIndex: number; order: ReadonlyArray<string> }` now.
- **Files modified:** `src/features/results/store/index.ts`
- **Verification:** `pnpm test:unit` runs without Vuex unknown-action warnings; the new action stays a no-op (results/finished array unchanged after dispatch).
- **Committed in:** `7029ca0` (Task 1 GREEN commit)

**2. [Plan-known-quirk] Files outside the plan's `files_modified` frontmatter**
- The plan's `files_modified` frontmatter is locked and does not include `src/features/results/store/index.ts`. Per the executor prompt's `<plan_known_quirks>` note, this was anticipated by the plan-checker as a non-blocking conditional dependency. The file is documented in `key-files.modified` above and was committed atomically with Task 1 GREEN.
- **No code change needed in plan frontmatter** — the executor prompt explicitly waived this as a frontmatter accuracy issue (point 1 of `<plan_known_quirks>`).

---

**Total deviations:** 1 auto-fixed (1 blocking — results/append stub)
**Impact on plan:** Necessary for race/finishRound's stub-dispatch contract to resolve cleanly. No scope creep — the stub is a no-op, Phase 5 implements the body.

## Issues Encountered

- **Initial RED on Task 1 spec used `program/generate` to drive the FSM into states beyond `idle`** — but at that commit, the program → race coupling didn't exist yet (it's Task 2). Spec failed on 9 tests because `driveTo('ready')` left status at `idle`. Fixed by changing the helper to dispatch `race/markReady` directly after `program/generate`, isolating Task 1's tests from the cross-module coupling. Task 2 then asserts the coupling separately. Resolved before Task 1 GREEN commit; no additional commit needed.

## User Setup Required

None — no external service configuration required.

## Next Phase Readiness

**Plan 04-02 ready to start** — engine composable will:
- Read `useRace().status` (this plan's getter contract)
- Dispatch `race/start`, `race/pause`, `race/resume`, `race/finishRound` (this plan's actions, all FSM-guarded)
- The composable can call `dispatch('race/start')` unconditionally; the action's own guard rejects if status isn't `ready`. No conditional logic needed in the composable.

**Plan 04-03 (RaceTrack component)** consumes `useRace()` reads (positions, currentRoundIndex, status). The full positions array (10 entries with lane 1..10, distance progressing) is committed once per frame by Plan 04-02's rAF loop.

**Plan 04-04 (AppHeader wiring)** computes `raceLabel`, `raceDisabled`, `generateDisabled` from `useRace().status` per UI-SPEC §Race FSM Display Contract. The FSM transition table is now the single source of truth.

**Phase 5 (Results panel)** inherits the `{ roundIndex, order }` payload shape locked by `results/append`'s no-op stub. Phase 5 implements the action body to push into `results.finished`.

## TDD Gate Compliance

Both tasks shipped with RED → GREEN gate sequence in git log:
- Task 1: `test(04-01)` (67d36a7) → `feat(04-01)` (7029ca0) ✓
- Task 2: `test(04-01)` (e489416) → `feat(04-01)` (b2fa736) ✓

REFACTOR not needed — both implementations were minimal-clean and passed tests + lint + prettier first try after the GREEN edit.

## Self-Check: PASSED

All 7 declared files exist on disk:
- `src/features/race/lib/fsm.ts` ✓
- `src/features/race/store/index.spec.ts` ✓
- `src/features/race/store/index.ts` ✓
- `src/features/program/store/index.ts` ✓
- `src/features/program/store/index.spec.ts` ✓
- `src/features/results/store/index.ts` ✓
- `.planning/phases/04-race-engine-track/04-01-SUMMARY.md` ✓

All 4 task commits present in git log:
- `67d36a7` (Task 1 RED) ✓
- `7029ca0` (Task 1 GREEN) ✓
- `e489416` (Task 2 RED) ✓
- `b2fa736` (Task 2 GREEN) ✓

Final project gate: type-check + lint + prettier + test:unit (79/79) + lint:store + build all green.

---
*Phase: 04-race-engine-track*
*Completed: 2026-04-24*
