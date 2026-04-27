---
phase: 03-program-generation-panel
plan: 01
subsystem: program-generation
tags: [program-generator, pure-function, vitest, tdd, seeded-random, fisher-yates, mulberry32]

# Dependency graph
requires:
  - phase: 01-foundation-store-architecture
    provides: "Domain types (Horse, Round, Program) in src/types/index.ts; @ alias resolves to ./src; Vitest + jsdom test runner; @vue/test-utils"
  - phase: 02-horse-roster-app-shell
    provides: "Twenty-horse roster system already in store (informs the >= 10 horses precondition; not directly imported)"
provides:
  - "Pure generateProgram(horses, rng?) → frozen Program of 6 frozen Rounds at locked distances"
  - "ROUND_DISTANCES exported tuple as canonical source of [1200,1400,1600,1800,2000,2200]"
  - "Fisher–Yates partial shuffle helper (file-private) for uniform 10-of-N sampling per round"
  - "11 contract tests covering shape, distance lock, runner uniqueness, pool membership, composition variance, purity, seeded determinism, error path, ROUND_DISTANCES export+freeze"
affects: [03-02-program-store-action, 03-03-program-panel, 04-race-fsm, 05-results, 06-e2e]

# Tech tracking
tech-stack:
  added: []  # No new runtime deps; mulberry32 lives in spec only
  patterns:
    - "Pure-function feature/lib subfolder pattern (src/features/{feature}/lib/) for testable logic separated from Vuex"
    - "Seeded PRNG injection (rng?: () => number = Math.random) for deterministic test runs without polluting production with seed plumbing"
    - "Belt-and-braces immutability — Object.freeze applied at every level (runners array, Round object, Program array)"

key-files:
  created:
    - "src/features/program/lib/generateProgram.ts (66 lines, 2 exports: generateProgram, ROUND_DISTANCES)"
    - "src/features/program/lib/generateProgram.spec.ts (108 lines, 11 tests across 2 describe blocks)"
  modified: []

key-decisions:
  - "Chose mulberry32 for seeded testing — tiny well-known PRNG (~10 LOC), zero external dep, satisfies CLAUDE.md 'No external runtime deps'; lives in spec only since production seeds with Math.random by default"
  - "Independent Fisher–Yates per round (not one shuffle re-used) — directly satisfies PROG-02 'composition varies across rounds' at the algorithm level rather than via a heuristic"
  - "Object.freeze at runners + Round + Program levels — Plan 02's Vuex mutation will store the result directly into state, so frozen-by-construction prevents accidental in-place mutations downstream"
  - "ROUND_DISTANCES typed as readonly [1200,1400,1600,1800,2000,2200] tuple — `.map((distance, index) => ...)` then narrows distance to the literal-union expected by Round.distance with no `as` cast"

patterns-established:
  - "TDD RED→GREEN with separate atomic commits — first commit ships the spec alone (fails at module resolution = RED state captured in history); second commit ships impl alone (test green)"
  - "Spec-side test fixtures (makeHorses, mulberry32, setsEqual) co-located in the .spec.ts file, not extracted to test-utils — keeps the contract self-contained and the implementation surface minimal"

requirements-completed: [PROG-01, PROG-02, TEST-03]

# Metrics
duration: 2min
completed: 2026-04-27
---

# Phase 3 Plan 01: Pure Program Generator Summary

**Pure `generateProgram(horses, rng?)` function with seeded Fisher–Yates per round, frozen Program output, and 11-test Vitest contract locking PROG-01 (6 rounds at fixed distances) and PROG-02 (10 unique horses per round, composition varies) at the algorithmic level.**

## Performance

- **Duration:** 2 min
- **Started:** 2026-04-27T11:28:18Z
- **Completed:** 2026-04-27T11:30:43Z
- **Tasks:** 2 (RED spec, GREEN impl)
- **Files modified:** 2 (both newly created)

## Accomplishments

- `generateProgram(horses, rng?)` returns a frozen `Program` of exactly 6 frozen `Round` objects at the locked `[1200, 1400, 1600, 1800, 2000, 2200]` distance sequence
- Each round samples 10 distinct horse ids independently from the input pool using a Fisher–Yates partial shuffle driven by the supplied PRNG (default `Math.random`)
- Throws a typed `Error` with descriptive message ("at least 10 horses (got N)") when the input pool is too small
- 11/11 spec assertions pass: shape (6 rounds, indices 0..5), locked distances, per-round runner count = 10, per-round uniqueness, pool membership, composition variance across rounds, purity (same seed → identical output), rng diversity (different seeds → different output), error path, ROUND_DISTANCES value, ROUND_DISTANCES frozen
- Total test count grew from 19 → 30 across 4 → 5 files; zero existing tests regressed
- Pure module: zero Vue imports, zero Vuex imports, zero side effects → safe to drop into Plan 02's Vuex action with no architectural risk

## Task Commits

Each task was committed atomically:

1. **Task 1: RED — write generateProgram contract spec** — `48f1ba0` (test)
   - Created `src/features/program/lib/generateProgram.spec.ts` with 11 tests
   - Spec failed RED with `Failed to resolve import "@/features/program/lib/generateProgram"` — verified
   - Includes mulberry32 PRNG helper for deterministic seeded tests
2. **Task 2: GREEN — implement generateProgram** — `1523f33` (feat)
   - Created `src/features/program/lib/generateProgram.ts` with `generateProgram` + `ROUND_DISTANCES` exports
   - Spec turned GREEN: 11/11 pass; full suite 30/30 across 5 files
   - All gates green: `pnpm type-check`, `pnpm lint`, `pnpm exec prettier --check src/features/program/lib/`, `pnpm test:unit`, `pnpm build`, `pnpm lint:store`

**Plan metadata:** _(pending — final commit at end of state-update step)_

## Files Created/Modified

- `src/features/program/lib/generateProgram.ts` (created, 66 lines) — Pure program generator. Exports `ROUND_DISTANCES: readonly [1200,1400,1600,1800,2000,2200]` (frozen) and `generateProgram(horses, rng?): Program` (returns frozen Program of frozen Rounds with frozen runner arrays).
- `src/features/program/lib/generateProgram.spec.ts` (created, 108 lines) — Vitest contract spec covering TEST-03 acceptance. 11 assertions across two `describe` blocks ('generateProgram contract — PROG-01 + PROG-02' and 'ROUND_DISTANCES constant').

## Decisions Made

- **mulberry32 in spec only, Math.random in production** — Production code stays simple (`rng = Math.random` default); seeded determinism lives where it's needed (the test). Avoids leaking a seed-plumbing knob into the Vuex action surface in Plan 02.
- **Independent shuffle per round (not one global shuffle re-sliced)** — Reading the algorithm out loud, "for each round, draw 10 from the pool" maps 1:1 to "PROG-02: composition varies across rounds." A single global shuffle re-sliced would either repeat the same 10 horses every round or require an arbitrary cycling scheme; independent draws satisfy the contract by construction.
- **Triple `Object.freeze` (runners array → Round object → Program array)** — Plan 02 will commit the result directly into Vuex state. Frozen-by-construction means the strict-mode store guard never has anything to catch on this path; a developer who later adds `program[0].runners.push(...)` gets a TypeError at the boundary instead of a silent state drift.
- **`ROUND_DISTANCES` typed as `readonly [1200, 1400, 1600, 1800, 2000, 2200]` tuple, asserted via `as const`** — Lets `.map((distance, index) => ...)` narrow `distance` to the literal-union `Round['distance']` automatically. No `as 1200 | 1400 | ...` cast in the body, no runtime type tag, no `// @ts-ignore`.

## Deviations from Plan

None — plan executed exactly as written.

The plan ships as a textbook two-task TDD sequence (RED spec, GREEN impl). Spec content matched the plan's `<action>` skeleton verbatim; implementation matched the plan's `<action>` body verbatim aside from prettier formatting (which was already compliant). All 11 acceptance criteria for Task 1 and all 13 acceptance criteria for Task 2 were verified directly with the same commands the plan specifies.

## Issues Encountered

None.

## TDD Gate Compliance

- **RED gate:** `48f1ba0 test(03-01): RED — add generateProgram contract spec for PROG-01 + PROG-02 (TEST-03)` — verified failing with module-resolution error before commit
- **GREEN gate:** `1523f33 feat(03-01): GREEN — implement generateProgram (PROG-01, PROG-02, TEST-03)` — verified 11/11 pass on the spec file, 30/30 pass on the full suite
- **REFACTOR gate:** Not needed — implementation written cleanly first time, no follow-up cleanup commit required (per plan: "REFACTOR (if needed)")

Both required gates present in git history in correct order.

## Threat Flags

None — pure function over in-memory arrays. No network endpoints, no auth paths, no file access, no schema mutations, no input from untrusted sources (callers in this codebase all originate from the store which seeds the horse pool deterministically). Threat surface unchanged from Phase 2 baseline.

## User Setup Required

None — no external service configuration required.

## Next Phase Readiness

- **Plan 02 (Vuex action wiring) is unblocked** — `generateProgram` is callable via `import { generateProgram } from '@/features/program/lib/generateProgram'`. The `generate` action only needs to read horses from `rootState.horses.list`, call `generateProgram(horses)`, and commit the result via a `setProgram(program)` mutation. Zero algorithm risk remains.
- **Plan 03 (ProgramPanel) is unblocked at the data-shape level** — Component will read `program: Program` from the store; `Round.runners` (10 ids), `Round.distance` (literal-union), `Round.index` (0..5) are all locked by the contract this plan ships.
- **PROG-04 deferral is intact** — `regen resets prior Program and clears Results` is Plan 02's responsibility (`generate` action behavior); `Generate disabled while running` is Plan 03 wiring + Phase 4 race-FSM gating, per the orchestrator-approved split documented in the plan's `<verification>` section.
- **No new dependencies installed.** No package.json or pnpm-lock.yaml changes. Bundle size unchanged because `generateProgram` has zero call sites yet (verified: `grep -rn "from '@/features/program/lib/generateProgram'" src/ | grep -v generateProgram.spec.ts | wc -l` = 0).

## Self-Check: PASSED

- `src/features/program/lib/generateProgram.ts` — FOUND
- `src/features/program/lib/generateProgram.spec.ts` — FOUND
- Commit `48f1ba0` (RED) — FOUND in git log
- Commit `1523f33` (GREEN) — FOUND in git log
- All 11 tests in spec — PASSING (verified via `pnpm test:unit src/features/program/lib/generateProgram.spec.ts`)
- Full unit suite — 30/30 PASSING across 5 files (verified via `pnpm test:unit`)
- All gates GREEN — `pnpm type-check`, `pnpm lint`, `pnpm exec prettier --check src/features/program/lib/`, `pnpm build`, `pnpm lint:store`

---
*Phase: 03-program-generation-panel*
*Completed: 2026-04-27*
