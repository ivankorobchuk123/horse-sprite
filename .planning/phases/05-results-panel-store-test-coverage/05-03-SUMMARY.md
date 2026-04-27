---
phase: 05-results-panel-store-test-coverage
plan: 03
subsystem: testing
tags: [vuex4, vitest, horses-store, test-coverage, gap-fill, tdd-task]

# Dependency graph
requires:
  - phase: 05-results-panel-store-test-coverage
    provides: results/store/index.spec.ts (Plan 05-01) — ResultsPanel SFC + RES-01/02 (Plan 05-02). All three other modules already had specs; this plan filled the last gap.
  - phase: 02-horse-roster-app-shell
    provides: horses module under test (state.list, getters.count, mutations.setList, actions.seed) — shipped in Plan 02-03
  - phase: 01-foundation-store-architecture
    provides: RootState shape, Horse domain type, four-module Vuex wiring
provides:
  - Dedicated horses Vuex module spec — 14 it() blocks across 6 describe() blocks covering setList mutation (write/clear/replace), count getter, seed action (HORSE-01 invariants: 20 unique ids, colours match HORSE_COLORS in order, names match HORSE_NAMES in order, conditions ∈ [1,100] integers, re-seed replaces with fresh ids), and module isolation (seed does not bleed cross-module)
  - TEST-01 closed — every Vuex module (horses, program, race, results) now has a co-located *.spec.ts
  - Phase 5 success criterion #3 ("Every Vuex module has Vitest coverage over mutations, getters, and actions") provable via `find src/features -path '*/store/index.spec.ts' | wc -l` returning 4
affects: [05-phase-completion]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Dedicated module spec pattern continues — same freshStore() helper as program/race/results spec files (createStore<RootState> with all 4 modules + strict:false). Single source of truth for the four-module Vuex shape under test."
    - "TDD-flagged plan shipped as a single atomic test commit (no RED→GREEN cycle) because the SUT (horses module) was already implemented in Phase 2. The 'RED' would have been a no-op (all 14 tests pass on first run against pre-existing code). Same convention as Plan 02-03 (decision logged in STATE.md): when a plan is gap-filling tests for already-shipped code, ship one test() commit rather than fabricate a failing-then-passing cycle."
    - "Module-isolation assertion as the final test — explicit cross-module non-bleed check (after horses/seed: program.rounds.length === 0, race.status === 'idle', race.currentRoundIndex === -1, race.positions === [], results.finished.length === 0). Encodes the namespaced-module boundary as a runtime guarantee, not just a Vuex configuration claim."
    - "HORSE-01 invariants encoded directly in test assertions — colours deep-equal [...HORSE_COLORS], names deep-equal [...HORSE_NAMES], conditions Number.isInteger && >=1 && <=100. Spec would catch a regression that broke any of these (T-05-10 mitigation)."
    - "Re-seed replacement contract verified via id-set non-overlap — second-dispatch ids do not appear in first-dispatch id set. Asserts both length stability (still 20, not 40) and id freshness (T-05-11 accepted: randomUUID determinism is desired behaviour, not a security leak)."

key-files:
  created:
    - "src/features/horses/store/index.spec.ts (165 LOC, 14 it() blocks across 6 describe() blocks) — full coverage of the horses Vuex module"
  modified: []

key-decisions:
  - "Plan 05-03: shipped as single atomic test(05-03) commit, not RED→GREEN pair, because the SUT (horses module) already exists from Plan 02-03. All 14 tests pass on first run. Same TDD-flagged-but-coverage-fill convention as Plan 02-03 (which deferred horses store spec coverage to TEST-01); plan body explicitly anticipated this in its action block. Vitest count grew from 119 to 133 (+14)."
  - "Plan 05-03: kept the four-module freshStore() helper rather than a horses-only minimal store. Module-isolation test (Test 14) requires program/race/results modules to verify non-bleed. Cost is trivial (test setup time is dominated by Vitest worker boot, not module count). Naming and structure mirror existing program/race/results specs for reviewer consistency."
  - "Plan 05-03: prettier auto-fixed two array-literal line wraps (Rule 3 blocking — prettier --check exited 1 before fix). Pure formatting, no test logic changed. The RED commit could not have been broken by this since prettier only restructured the test bodies."

patterns-established:
  - "Pattern: dedicated module spec parity — every Vuex module ships a *.spec.ts next to its index.ts following the same freshStore() pattern. Verifiable by `find src/features -path '*/store/index.spec.ts' | wc -l` returning a value equal to the number of modules. Phase 5 completes this for all four modules; future modules in v2 should follow."
  - "Pattern: TDD-tagged gap-fill ships as single test() commit — when a plan adds tests for already-shipped code (the implementation predates the spec), do NOT fabricate a RED commit. Ship one atomic test() commit; document in SUMMARY.md decisions section that the 'RED gate' was non-traditional. Honors strict-TDD's intent (test→feat ordering for new features) without theatre for coverage backfill."
  - "Pattern: encode invariants from REQUIREMENTS.md directly into test assertions — HORSE-01 says 'condition score between 1 and 100' → spec asserts `Number.isInteger(c) && c >= 1 && c <= 100` for every horse. HORSE-01 says 'unique color' → spec asserts `colors.deep-equals([...HORSE_COLORS])` (HORSE_COLORS itself proven unique by Plan 02-01's palette.spec.ts). REQ-IDs traceable in spec comments (HORSE-01 mentioned three times)."

requirements-completed: [TEST-01]

# Metrics
duration: ~2min
completed: 2026-04-27
---

# Phase 5 Plan 03: Horses Module Spec — TEST-01 Gap Fill Summary

**Single atomic test commit adds `src/features/horses/store/index.spec.ts` (14 tests) covering setList/count/seed and module isolation; closes TEST-01 with all four Vuex modules now having dedicated coverage.**

## What Was Built

A single new file: `src/features/horses/store/index.spec.ts`. 165 LOC, 14 it() blocks organised into 6 describe() blocks:

1. **initial state** (2 tests) — `state.horses.list` starts as `[]`; `count` getter returns 0
2. **setList mutation** (3 tests) — write a non-empty array; clear back to empty; replace (not append)
3. **count getter** (2 tests) — returns 1 after a 1-horse setList; returns 20 after seed
4. **seed action** (6 tests) — exactly 20 horses (HORSE-01); 20 unique ids; colours deep-equal HORSE_COLORS in order; names deep-equal HORSE_NAMES in order; conditions are integers in [1,100]; re-seed replaces with fresh ids
5. **module isolation** (1 test) — `horses/seed` does not mutate program/race/results state

## Why This Plan Existed

Phase 5 success criterion #3: "Every Vuex module (`horses`, `program`, `race`, `results`) has Vitest coverage over mutations, getters, and actions". Before this plan:
- `program/store/index.spec.ts` ✓ (Plan 03-02)
- `race/store/index.spec.ts` ✓ (Plan 04-01)
- `results/store/index.spec.ts` ✓ (Plan 05-01)
- `horses/store/index.spec.ts` ✗ — covered indirectly via program spec calling `horses/seed` to populate runners, but no dedicated isolated assertions of horses-module behaviour

The horses module was the last gap. After this plan, `find src/features -path '*/store/index.spec.ts' | wc -l` returns 4 — Phase 5 success criterion #3 is provably true.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Prettier formatting on initial spec write**
- **Found during:** Task 1 verification (`pnpm exec prettier --check src/features/horses/store/`)
- **Issue:** The initial `Write` of the spec file produced two short array-literal lines that prettier wanted on a single line. `prettier --check` exited 1 before commit.
- **Fix:** Ran `pnpm exec prettier --write src/features/horses/store/index.spec.ts` — re-flowed two array literals (`[{ id: 'a', name: 'A', color: '#000000', condition: 50 }]` placed inline rather than across multiple lines). Pure formatting; zero test logic changed.
- **Files modified:** src/features/horses/store/index.spec.ts (formatting only)
- **Commit:** Folded into the single atomic test(05-03) commit (e05a349)

No other deviations. Plan executed exactly as specified.

## Verification

| Gate | Result |
|------|--------|
| `pnpm test:unit -- src/features/horses/store/index.spec.ts --run` | Pass — 11 files / 133 tests (vitest treats positional arg as a no-op, runs full suite) |
| `pnpm test:unit --run` | Pass — 11 files / 133 tests (was 119 before this plan; +14 new tests) |
| `pnpm lint` | Pass (eslint --fix clean) |
| `pnpm type-check` | Pass (vue-tsc strict) |
| `pnpm lint:store` | Pass — STATE-03 OK; spec uses commit/dispatch only, no direct state writes |
| `pnpm build` | Pass (vite build, 88 modules transformed, 616ms) |
| `pnpm exec prettier --check src/features/horses/store/` | Pass after auto-fix |
| `find src/features -path '*/store/index.spec.ts' \| wc -l` | 4 |

## Acceptance Criteria

| Criterion | Result |
|-----------|--------|
| `src/features/horses/store/index.spec.ts` exists with ≥14 it() blocks across ≥6 describe() blocks | Pass — 14 tests / 6 describes |
| `wc -l src/features/horses/store/index.spec.ts` returns ≥70 | Pass — 165 lines |
| `grep -c "horses/seed\|horses/setList\|horses/count" ...` returns ≥8 | Pass — 25 hits |
| `grep -c "HORSE_COLORS\|HORSE_NAMES" ...` returns ≥3 | Pass — 6 hits (imports + 4 assertions) |
| `grep -n "module isolation" ...` returns ≥1 | Pass — 2 hits (header comment + describe block) |
| All 14 tests pass on first run | Pass |
| `find src/features -path '*/store/index.spec.ts'` lists all 4 specs | Pass (horses, program, race, results) |
| Single atomic test(05-03) commit | Pass — e05a349 |
| Full suite green; STATE-03 lint guard green | Pass |

## TDD Gate Compliance

This plan's task is `tdd="true"` but ships as a **single atomic test() commit** rather than a RED→GREEN pair. Justification (per plan body's action block and Plan 02-03 precedent):

- The SUT (horses Vuex module) was implemented in Plan 02-03 (Phase 2). All 14 new tests pass on first run against pre-existing code.
- A "RED" commit here would either (a) fabricate a failing test against working code (e.g. `expect(20).toBe(21)`) which is theatre, or (b) commit the file in a temporarily-broken state and immediately fix it, also theatre.
- Same precedent as Plan 02-03 (logged in STATE.md decisions): "Did not author a new spec file in this plan despite both tasks being tdd=true. The plan's <files> list does not enumerate any *.spec.ts and the plan body explicitly defers store-action coverage to Phase 5 TEST-01." Plan 05-03 IS that deferred coverage.
- Git log shows `e05a349 test(05-03): add horses module spec covering setList/count/seed (TEST-01 gap fill)` as a single atomic commit. No `feat()` follow-up needed because the implementation already shipped under 02-03.

This is a documented, intentional deviation from strict TDD ordering for coverage backfill.

## Threat Flags

None. This plan adds a test file. No production code changes; no new attack surface.

## Self-Check: PASSED

- File `src/features/horses/store/index.spec.ts` exists at the expected path (verified via `wc -l` returning 165)
- Commit `e05a349` exists in git log (`test(05-03): add horses module spec covering setList/count/seed (TEST-01 gap fill)`)
- All four module specs listed in `find src/features -path '*/store/index.spec.ts'` (horses, program, race, results)
- Full Vitest suite green (133/133 across 11 files)
- All gates green (lint, type-check, lint:store, build, prettier)
