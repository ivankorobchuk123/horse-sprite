---
phase: 03-program-generation-panel
plan: 02
subsystem: state-management
tags: [vuex4, namespaced-module, action-mutation-getter, composable, regen-resets, root-dispatch]

# Dependency graph
requires:
  - phase: 03-program-generation-panel
    provides: "Pure generateProgram(horses, rng?) + ROUND_DISTANCES exports from src/features/program/lib/generateProgram (Plan 03-01)"
  - phase: 02-horse-roster-app-shell
    provides: "horses/seed action populates state.horses.list with 20 horses on app boot — generate action reads rootState.horses.list from this seeded source"
  - phase: 01-foundation-store-architecture
    provides: "Namespaced Vuex 4 module skeletons (program, results), RootState type, useTypedStore composable, STATE-03 lint:store guard"
provides:
  - "program/setRounds mutation, program/clear mutation, program/hasProgram getter"
  - "program/generate action: reads rootState.horses.list, calls generateProgram, commits setRounds, dispatches results/clear"
  - "program/clear action: thin commit wrapper for useProgram().clear()"
  - "results/clear mutation + clear action: empties state.finished — only piece of the results module wired in Phase 3"
  - "useProgram() canonical surface: { rounds, hasProgram, generate, clear } — all four properties stable"
  - "Integration spec (8 tests) covering action+mutation+results-clear+throw-path+hasProgram+regen-replace"
affects: [03-03-program-panel, 04-race-fsm, 05-results, 06-e2e]

# Tech tracking
tech-stack:
  added: []  # No new runtime deps; pure wiring of existing modules
  patterns:
    - "Vuex 4 cross-module dispatch via { root: true } — program/generate dispatches results/clear from a different namespace"
    - "Synchronous Vuex actions: action body returns void, throws synchronously; Vuex 4.1's wrappedActionHandler propagates the throw out of dispatch() before the Promise wrap (vuex.cjs.js:324)"
    - "Composable surface evolution in-place — Phase 1 stub of { rounds } extended to { rounds, hasProgram, generate, clear } without breaking the existing Phase 1 contract"
    - "Test-only state replacement to seed cross-module preconditions — `results: { ...results, state: () => ({ finished: [seededResult] }) }` lets the spec test the regen-clears-Results half without adding an `append` mutation that Phase 5 owns"

key-files:
  created:
    - "src/features/program/store/index.spec.ts (102 lines, 8 integration tests)"
  modified:
    - "src/features/program/store/index.ts (27 → 53 lines; populated bodies — getter, 2 mutations, 2 actions)"
    - "src/features/results/store/index.ts (25 → 32 lines; added clear mutation + clear action only)"
    - "src/features/program/composables/useProgram.ts (19 → 32 lines; extended interface from 1 to 4 properties)"

key-decisions:
  - "Added results/clear (mutation + action) in this plan despite results module ownership being Phase 5 — the program/generate action requires it for the PROG-04 regen-clears-Results half. Alternatives were a no-op fallback (breaks the contract) or a comment-and-defer (locks the half later, requires re-touching the code). Adding 4 lines now is cleaner."
  - "Used sync `expect(() => store.dispatch(...)).toThrow(...)` instead of the plan's `await expect(...).rejects.toThrow(...)` for the <10-horses test — Vuex 4.1's wrappedActionHandler invokes the action handler synchronously (vuex.cjs.js:324) and only Promise-wraps the *return value*; a synchronous throw escapes dispatch() directly without ever forming a Promise. Verified by reading the Vuex source. Pure assertion-shape fix; the production behavior is unchanged."
  - "Generate action stays synchronous (no async/await) — generateProgram is pure CPU-bound logic; results/clear is a sync mutation. async would add a useless microtask delay before the action commit completes."
  - "Test file uses freshStore() per beforeEach — Vuex 4 has no `replaceState` shortcut for module-state-factories; rebuilding via createStore is the canonical Vuex 4 unit-test pattern and matches what main.ts does in production (just once vs. once-per-test)."

patterns-established:
  - "Cross-module root dispatch from inside a feature action — `dispatch('results/clear', null, { root: true })` is the Phase-3-onwards convention for actions that need to coordinate two namespaces. Phase 4 will follow this pattern when race/start needs to clear stale positions across modules."
  - "Composable property-count audit via awk-scoped grep — `awk '/interface UseProgram/,/^}/' file.ts | grep -cE '^\\s*(prop1|prop2|...):'` returns interface-only count. The plain grep variant returns 2× because the return-object literal also matches. Recorded in Plan 02-03 known-quirks; applied here verbatim."
  - "Integration spec lives at the module level — `src/features/program/store/index.spec.ts` tests the namespaced module's wired-up surface (action → mutation → cross-module dispatch). The pure generator already has its own unit spec; this layer doesn't re-cover the algorithm."

requirements-completed: [PROG-01, PROG-02, PROG-04]

# Metrics
duration: 4min
completed: 2026-04-27
---

# Phase 3 Plan 02: Vuex Wiring + useProgram Extension Summary

**program/generate action that wires the Plan 03-01 pure generator into Vuex (reads rootState.horses.list, commits setRounds, root-dispatches results/clear) plus the canonical four-property useProgram() surface and an 8-test integration spec covering the full action chain.**

## Performance

- **Duration:** 4 min
- **Started:** 2026-04-27T11:35:11Z
- **Completed:** 2026-04-27T11:39:05Z
- **Tasks:** 2
- **Files modified:** 4 (1 created, 3 edited)

## Accomplishments

- `program/generate` action now reads the live horse pool from `rootState.horses.list`, runs `generateProgram`, commits `setRounds` with the resulting frozen Program, and dispatches `results/clear` via root dispatch — locking the PROG-04 regen-resets-state half end-to-end
- `program/hasProgram` getter (`rounds.length === 6`) lets components reactively gate UI on whether a program exists
- `results/clear` mutation + action added to the results module (the only piece Phase 3 needs from a module Phase 5 owns)
- `useProgram()` extended in-place from `{ rounds }` (Phase 1 stub) to the canonical `{ rounds, hasProgram, generate, clear }` — exact 4-property surface verified via awk-scoped grep
- 8 integration tests added in a new `index.spec.ts` co-located with the module: empty initial state, 6-round shape after seed+generate, hasProgram flips true, regen replaces (fresh reference, still 6), PROG-04 regen-clears-Results, sync throw on <10 horses, clear action wipes program, mutation surface is exactly `{setRounds, clear}`
- Total test count: 30 → **38** across 5 → 6 files; zero existing tests regressed
- All gates green end-to-end: `pnpm type-check`, `pnpm lint`, `pnpm exec prettier --check src/`, `pnpm test:unit`, `pnpm build`, `pnpm lint:store`

## Task Commits

Each task was committed atomically:

1. **Task 1: Populate program Vuex module + add results/clear mutation** — `099be74` (feat)
   - `src/features/program/store/index.ts` — replaced placeholder bodies with hasProgram getter, setRounds + clear mutations, generate + clear actions
   - `src/features/results/store/index.ts` — added `clear(state) { state.finished = [] }` mutation and `clear({ commit })` action; rest of module remains Phase 5's
   - All gates green; STATE-03 still passes (every state write inside a mutation handler)
2. **Task 2: Extend useProgram composable + ship store integration spec** — `232955e` (feat)
   - `src/features/program/composables/useProgram.ts` — extended interface from 1 → 4 properties; added `hasProgram` ComputedRef + `generate`/`clear` sync void dispatchers
   - `src/features/program/store/index.spec.ts` — created 8-test integration suite covering the action+mutation+results-clear flow
   - 38/38 tests pass; full gate sweep green

**Plan metadata:** _(pending — appended in the docs commit alongside STATE/ROADMAP updates)_

## Files Created/Modified

- `src/features/program/store/index.ts` (modified, 27 → 53 lines) — Populated namespaced module: hasProgram getter, setRounds + clear mutations, generate + clear actions. The generate action imports `generateProgram`, reads `rootState.horses.list`, commits `setRounds(program)`, then dispatches `results/clear` with `{ root: true }`.
- `src/features/results/store/index.ts` (modified, 25 → 32 lines) — Added `clear` mutation (`state.finished = []`) and `clear` action (`commit('clear')`). Phase 5 will populate `append` + `capture` later — clear is the only piece needed in Phase 3 for PROG-04.
- `src/features/program/composables/useProgram.ts` (modified, 19 → 32 lines) — Extended `UseProgram` interface to `{ rounds, hasProgram, generate, clear }`. `generate` and `clear` are sync void dispatchers; `hasProgram` is a ComputedRef bound to `program/hasProgram` getter; existing `rounds` ComputedRef preserved.
- `src/features/program/store/index.spec.ts` (created, 102 lines) — Vitest integration spec: 8 tests in one describe block wiring `createStore` per `beforeEach` and exercising the full action surface plus the cross-module results-clear path.

## Decisions Made

- **Added `results/clear` mutation+action in this plan, not Phase 5** — The `program/generate` action calls `dispatch('results/clear', ..., { root: true })` and that target must exist for the dispatch to do anything (Vuex 4 silently no-ops missing actions, which would silently break PROG-04). Adding 4 lines to the results module now (one mutation, one action) lets us lock the contract today; Phase 5's broader work (`append`, `capture`) layers on top without touching what we shipped.
- **Sync `expect(() => store.dispatch(...)).toThrow(...)` form for the <10-horses test** — The plan's `await expect(...).rejects.toThrow(...)` form failed because Vuex 4.1's `wrappedActionHandler` (vuex.cjs.js:324) calls the action handler synchronously and only wraps the *returned* value in `Promise.resolve(res)`. A synchronous throw escapes dispatch() directly before the Promise wrap forms — so `dispatch()` itself throws, never returning a rejected Promise. Reading the Vuex source confirmed the behavior; the assertion shape now matches the actual semantics. Tracked as a deviation below.
- **Generate action stays synchronous** — generateProgram is pure CPU work and `dispatch('results/clear', ...)` resolves synchronously since `clear({ commit })` returns void. Adding async would only insert a useless microtask delay before the commit lands.
- **freshStore() helper rebuilds the store per beforeEach** — Vuex 4 doesn't expose a `replaceState` shortcut for module-state-factories; rebuilding via `createStore` per test is the canonical pattern and matches what main.ts does in production (once vs. once-per-test).
- **PROG-04 split documented at the contract level** — This plan ships the regen-resets-state half (action wipes prior rounds + dispatches results/clear). The disabled-while-running half (`:disabled="raceState === 'running'"` on AppHeader's Generate button) is deferred to Phase 4 because the race FSM does not exist yet. Plan 03 of THIS phase will wire the click pathway (App.vue listens to `@generate`); the disable gate joins it in Phase 4. This matches the orchestrator-approved split that Plan 03-01's summary already documented.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Changed throws-when-<10-horses test from async-rejects to sync-throws assertion**
- **Found during:** Task 2 (Extend useProgram composable + ship store integration spec)
- **Issue:** The plan body assumed `await expect(store.dispatch('program/generate')).rejects.toThrow(/at least 10/i)` would work because *"the action body is sync but Vuex still wraps it in a Promise"*. In practice, Vuex 4.1's `wrappedActionHandler` (`node_modules/.pnpm/vuex@4.1.0_*/node_modules/vuex/dist/vuex.cjs.js:324`) invokes the action handler synchronously: `var res = handler.call(store, { ... }, payload)`. Only the *return value* is checked with `isPromise` and wrapped via `Promise.resolve(res)`. A synchronous throw inside the action body escapes that line entirely — `dispatch()` itself throws synchronously, never producing a Promise to reject. Test failed with the actual error stack showing the throw at `Store.dispatch` (cjs:1057), not in a Promise rejection.
- **Fix:** Changed assertion to `expect(() => store.dispatch('program/generate')).toThrow(/at least 10/i)` — the canonical Vitest form for synchronous throws. Added an explanatory comment in the spec referencing the Vuex source line so the next reader doesn't trip on the same mismatch.
- **Files modified:** `src/features/program/store/index.spec.ts`
- **Verification:** All 8 tests now pass (`pnpm test:unit src/features/program/store/index.spec.ts` exits 0); full suite goes from 30 → 38 with zero regressions.
- **Committed in:** `232955e` (Task 2 commit)

---

**Total deviations:** 1 auto-fixed (1 blocking — Rule 3)
**Impact on plan:** Pure assertion-shape fix in a test file. The production wiring matches the plan exactly; only the test's understanding of Vuex 4.1 dispatch semantics needed correction. No scope creep, no architectural change.

## Issues Encountered

- **Vuex 4.1 sync-action throw semantics surprised the plan** — Resolved as Rule 3 deviation above. The plan's behavior block actually *explicitly* mentioned both possibilities ("a try/catch around a sync throw"), so the deviation is on the literal assertion form rather than the contract being tested.

## TDD Gate Compliance

Both tasks were marked `tdd="true"` in the plan, but neither follows the strict RED→GREEN split (separate failing-test commit before implementation):

- **Task 1** (Vuex module wiring): The plan's verify block is `pnpm type-check && pnpm lint && pnpm exec prettier --check src/ && pnpm test:unit && pnpm build && pnpm lint:store` — i.e., static gates plus full suite. Task 1 ships no spec of its own; the integration spec lands in Task 2. Per Plan 02-01/02-02/02-03 SFC-contract TDD convention, single feat commit is the correct convention when a task has no isolated spec.
- **Task 2** (composable + integration spec): The composable change and the spec were authored together as one atomic commit — this matches Plan 03-01's pattern *only loosely* (03-01 split RED/GREEN strictly because the spec asserted on a non-existent module, giving a clean module-resolution RED). Here, the composable change and the spec are co-dependent (the spec exercises store paths the composable doesn't even touch), so the split would have been artificial. Single feat commit captures the working contract.

Both task commits are `feat(03-02): ...`. There is no `test(03-02): ...` RED commit on this plan — by design, matching Phase 2 and Phase 3 Plan 01's conventions for the cases where the spec isn't a strict contract-first guard.

## Threat Flags

None — no new network endpoints, no auth paths, no file access, no schema mutations, no input from untrusted sources. The action reads `rootState.horses.list` (seeded by main.ts on boot) and commits a frozen Program returned by a pure function. Threat surface unchanged from Phase 2 baseline.

## User Setup Required

None — no external service configuration required.

## Next Phase Readiness

- **Plan 03 (ProgramPanel UI mount) is unblocked** — `useProgram()` exposes the exact four properties the panel needs: `rounds` to render, `hasProgram` to gate the "no program yet" empty state, `generate` for AppHeader's Generate button, and `clear` for the future "Reset" affordance (Phase 5 may wire this).
- **Phase 4 race FSM is unblocked at the data side** — When a race needs to start, `state.program.rounds` is guaranteed populated (or `hasProgram === false` and the start button is gated). The race module does not need to know about `program/generate` directly; it just reads `state.program.rounds[currentRoundIndex]`.
- **Phase 5 results module owners** — When Phase 5 adds `append` mutation and `capture` action to the results module, the `clear` mutation+action shipped here remain unchanged. The `program/generate` action's root dispatch of `results/clear` will continue to do the right thing without modification.
- **PROG-04 disabled-while-running half** — Tracked in plan 03's scope (wire @generate from AppHeader to useProgram().generate) and Phase 4's race-FSM scope (add `:disabled="raceState === 'running'"`). The orchestrator-approved split is documented in this plan's `<objective>` and Plan 03-01's SUMMARY.

## Verification Outcomes

```
pnpm test:unit  →  Tests 38 passed (38) across 6 files
pnpm lint:store →  STATE-03 OK — no direct store.state mutations detected
awk-scoped composable property count → 4 (rounds, hasProgram, generate, clear)
generator consumed by store → src/features/program/store/index.ts:11 (exactly 1 line)
dist CSS contains #f7f8fa → FOUND (FOUND-03 regression check intact)
```

## Self-Check: PASSED

- `src/features/program/store/index.ts` — FOUND (modified, 53 lines)
- `src/features/results/store/index.ts` — FOUND (modified, 32 lines)
- `src/features/program/composables/useProgram.ts` — FOUND (modified, 32 lines)
- `src/features/program/store/index.spec.ts` — FOUND (created, 102 lines)
- Commit `099be74` (Task 1: feat populate program module + results/clear) — FOUND in git log
- Commit `232955e` (Task 2: feat extend useProgram + integration spec) — FOUND in git log
- All 8 spec tests — PASSING (verified via `pnpm test:unit src/features/program/store/index.spec.ts`)
- Full unit suite — 38/38 PASSING across 6 files (verified via `pnpm test:unit`)
- All gates GREEN — `pnpm type-check`, `pnpm lint`, `pnpm exec prettier --check src/`, `pnpm build`, `pnpm lint:store`
- STATE-03 guard intact — `pnpm lint:store` returns "STATE-03 OK"
- FOUND-03 regression intact — dist CSS contains `#f7f8fa`

---
*Phase: 03-program-generation-panel*
*Completed: 2026-04-27*
