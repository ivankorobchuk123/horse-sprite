---
phase: 01-foundation-store-architecture
plan: 03
subsystem: store
tags: [vuex4, typescript, namespaced-modules, feature-folders, composables, strict-typing]

requires:
  - phase: 01-foundation-store-architecture/02
    provides: "Root Vuex store with InjectionKey + placeholder modules, shared domain types, SCSS tokens, feature folder tree"
provides:
  - Four feature-owned namespaced Vuex modules: src/features/{horses,program,race,results}/store/{types,index}.ts
  - HorsesState, ProgramState, RaceState (with `status: RaceStatus`), ResultsState interfaces in their feature folders
  - Four feature composables (useHorses/useProgram/useRace/useResults) returning read-only ComputedRef slices
  - Root store (src/store/index.ts) importing the four modules; root types (src/store/types.ts) importing the four State interfaces — placeholder blocks gone
affects: [01-04-app-vue-smoke-check, phase-02-horse-roster, phase-03-program-generation, phase-04-race-engine, phase-05-results]

tech-stack:
  added: []
  patterns:
    - "Typed Module<State, RootState> per feature — each `store/index.ts` exports a const named after the feature, with namespaced: true, state factory, and empty getters/mutations/actions containers ready for phase-specific population."
    - "Feature composable wraps useStore() — every composable imports useStore from @/composables/useTypedStore (not vuex directly), giving one place to tighten typing or add instrumentation later."
    - "Type-only cross-file imports — every `import type` uses `import type` keyword to satisfy verbatimModuleSyntax. The cycle (src/store/types ↔ src/features/*/store/index) is pure type-level and compiles without runtime recursion."
    - "State factories, not plain objects — `state: (): HorsesState => ({ list: [] })` so module instances don't share state if ever re-registered."

key-files:
  created:
    - src/features/horses/store/types.ts
    - src/features/horses/store/index.ts
    - src/features/horses/composables/useHorses.ts
    - src/features/program/store/types.ts
    - src/features/program/store/index.ts
    - src/features/program/composables/useProgram.ts
    - src/features/race/store/types.ts
    - src/features/race/store/index.ts
    - src/features/race/composables/useRace.ts
    - src/features/results/store/types.ts
    - src/features/results/store/index.ts
    - src/features/results/composables/useResults.ts
  modified:
    - src/store/types.ts
    - src/store/index.ts
  deleted:
    - src/features/horses/store/.gitkeep
    - src/features/horses/composables/.gitkeep
    - src/features/program/store/.gitkeep
    - src/features/program/composables/.gitkeep
    - src/features/race/store/.gitkeep
    - src/features/race/composables/.gitkeep
    - src/features/results/store/.gitkeep
    - src/features/results/composables/.gitkeep

key-decisions:
  - "Kept the Task-1 → Task-2 split atomic: Task 1 adds eight new files while the root store still compiles against placeholders; Task 2 is the switch-over. Result is two reviewer-friendly commits (`feat(01-03): skeletons` + `feat(01-03): wire + composables`), not one monolithic change."
  - "Every State interface stays minimal — only the field(s) Phase 1 needs to compile. HorsesState.list, ProgramState.rounds, RaceState.{status,currentRoundIndex,positions}, ResultsState.finished. Phase 2/3/4/5 grow these without reshaping."
  - "Composables return ComputedRef<ReadonlyArray<T>> (never a plain ref mapped from store.state). Callers see a read-only reactive slice; mutations must go through dispatch in later phases."
  - "Deleted all 8 .gitkeep markers inside features/*/store and features/*/composables now that real files populate those dirs. Left .gitkeep alone in features/*/components (still empty until Phase 2)."

patterns-established:
  - "Feature modules always pair with a feature composable — the composable is the public API; the Module<State, RootState> is the implementation. Components in Phase 2+ import useHorses, never store.state.horses directly."
  - "State interface imports flow feature→root: `src/store/types.ts` imports the four State interfaces from feature folders. Feature modules import RootState from `@/store/types`. Only `import type` — no runtime cycle possible."
  - "JSDoc comments on every state field carry the invariant and the phase that populates it, so reviewers reading the phase-1 skeleton know exactly which future phase owns the mutation."

requirements-completed:
  - STATE-02

duration: 2min
completed: 2026-04-24
---

# Phase 01 Plan 03: Four Namespaced Feature Modules Summary

**Replaced plan-02's placeholder fences with four feature-owned `Module<State, RootState>` skeletons and their typed composables — STATE-02 complete, root store now composes modules via imports from `@/features/*/store`, all gates green.**

## Performance

- **Duration:** ~2 min
- **Started:** 2026-04-24T10:54:40Z
- **Completed:** 2026-04-24T10:57:00Z
- **Tasks:** 2 (both autonomous, no checkpoints)
- **Files created:** 12 (4 types.ts + 4 module index.ts + 4 composables)
- **Files modified:** 2 (src/store/types.ts, src/store/index.ts)
- **Files deleted:** 8 (.gitkeep markers, intentional per plan step 4)

## Accomplishments

- **STATE-02 satisfied** — four namespaced modules (`horses`, `program`, `race`, `results`) each live in `src/features/<name>/store/index.ts` as `Module<State, RootState>` with `namespaced: true`, a state factory, and typed getters/mutations/actions containers (bodies empty for Phase 1).
- **Placeholder anchor removed** — `grep -r 'BEGIN PLACEHOLDER' src/` returns zero matches. Root store composes via real imports from feature folders.
- **Typed composable surface** — one composable per feature (`useHorses`, `useProgram`, `useRace`, `useResults`) each returning `ComputedRef` slices via `useStore()` from `@/composables/useTypedStore`. Components in later phases never import `store.state.*` directly.
- **Race status typed at the type level** — `RaceState.status: RaceStatus`, populated with `'idle'` by the state factory. STATE-04's FSM enforcement comes in Phase 4; this plan lays the type-level foundation.
- **Tooling gates all green** — `pnpm lint` (0 warnings), `pnpm type-check` (vue-tsc clean), `pnpm build` (30 modules, `#f7f8fa` still in dist CSS → FOUND-03 regression guard), `pnpm test:unit` (empty suite, exit 0 via `--passWithNoTests`).

## Task Commits

Each task was committed atomically on branch `master`:

1. **Task 1: Feature module skeletons (types + Module per feature)** — `f04287b` (feat)
2. **Task 2: Wire root store + feature composables; delete .gitkeep markers** — `e273e8d` (feat)

## Files Created/Modified

### Feature modules (created — 8 files)

```
src/features/horses/store/types.ts        export interface HorsesState
src/features/horses/store/index.ts        export const horses: Module<HorsesState, RootState>
src/features/program/store/types.ts       export interface ProgramState
src/features/program/store/index.ts       export const program: Module<ProgramState, RootState>
src/features/race/store/types.ts          export interface RaceState   (status: RaceStatus)
src/features/race/store/index.ts          export const race: Module<RaceState, RootState>
src/features/results/store/types.ts       export interface ResultsState
src/features/results/store/index.ts       export const results: Module<ResultsState, RootState>
```

### Feature composables (created — 4 files)

```
src/features/horses/composables/useHorses.ts     list: ComputedRef<ReadonlyArray<Horse>>
src/features/program/composables/useProgram.ts   rounds: ComputedRef<Program>
src/features/race/composables/useRace.ts         status, currentRoundIndex, positions (ComputedRef each)
src/features/results/composables/useResults.ts   finished: ComputedRef<ReadonlyArray<RaceResult>>
```

### Root store (modified — 2 files)

- `src/store/types.ts` — placeholder block (lines 6–21) replaced with 4 `import type` lines from feature folders; `RootState` unchanged.
- `src/store/index.ts` — placeholder module block (lines 17–53) replaced with 4 `import { horses } from '@/features/horses/store'` style imports; `createStore`, `key`, `useStore` wrapper all unchanged.

### Deleted — 8 .gitkeep markers

All `.gitkeep` files inside `src/features/*/store/` and `src/features/*/composables/` — no longer needed once real files exist. `.gitkeep` in `src/features/*/components/` deliberately left (those directories stay empty until Phase 2).

## Feature State shapes (from `export interface` lines)

```typescript
// src/features/horses/store/types.ts
export interface HorsesState {
  list: ReadonlyArray<Horse>
}

// src/features/program/store/types.ts
export interface ProgramState {
  rounds: Program
}

// src/features/race/store/types.ts
export interface RaceState {
  status: RaceStatus
  currentRoundIndex: number
  positions: ReadonlyArray<RunnerPosition>
}

// src/features/results/store/types.ts
export interface ResultsState {
  finished: ReadonlyArray<RaceResult>
}
```

## Feature store tree (final)

```
src/features/horses/
  composables/useHorses.ts
  store/{types,index}.ts
src/features/program/
  composables/useProgram.ts
  store/{types,index}.ts
src/features/race/
  composables/useRace.ts
  store/{types,index}.ts
src/features/results/
  composables/useResults.ts
  store/{types,index}.ts
```

## Decisions Made

| Decision | Rationale |
|----------|-----------|
| Task 1 creates files without touching root store | Keeps Task 1 commit self-contained (new files only); root still compiles against placeholders. Task 2 then does one clean swap — two reviewer-friendly commits instead of one monolithic change. |
| State interfaces contain only Phase-1 necessary fields | HorsesState.list, ProgramState.rounds, etc. Empty-but-typed. Phase 2/3/4/5 grow these organically without reshape. |
| Composables expose ComputedRef slices only, no dispatchers | Phase 1 doesn't have actions to dispatch yet. Composables grow `generate()`, `start()`, etc. when the owning phase wires them. Keeping the surface minimal now avoids stub code that would need deletion later. |
| Deleted 8 .gitkeep files | They existed in plan 02 to track the empty directories. Once real files populate the dirs, .gitkeep becomes committed noise. Plan step 4 explicitly instructs this. |
| Left .gitkeep in features/*/components | Those dirs stay empty until Phase 2; removing would make git lose track of them. |

## Deviations from Plan

None — plan executed exactly as written. No deviation rules triggered.

- No bugs found (Rule 1)
- No missing critical functionality detected (Rule 2)
- No blocking issues encountered (Rule 3): the type-only cycle between `src/store/types.ts` and `src/features/*/store/index.ts` compiled cleanly first time (all cross-file imports use `import type`, so no runtime cycle possible)
- No architectural changes needed (Rule 4)

## Issues Encountered

- **Potential type cycle risk** called out in the plan (`src/store/types.ts` imports feature state; feature index.ts imports `RootState`). Mitigated up-front by using `import type` on every cross-file type reference, so the cycle is purely at the type level — vue-tsc, vite build, and vite dev all handle it without runtime recursion. No fix needed; the plan's pre-emptive guidance was correct.

## User Setup Required

None — entirely code and config.

## Next Phase Readiness

- Plan 01-04 can start immediately. Its `App.vue` smoke test and `store.spec.ts` wiring test will land on a stable store — `store.state.horses`, `store.state.program`, `store.state.race`, `store.state.results` are all defined objects at runtime.
- The feature composable surface (useHorses/useProgram/useRace/useResults) is the public contract for Phase 2+ components; they should import from `@/features/<name>/composables/use<Name>` rather than touching `store.state` directly.
- Phase 2's horse generator will add: `HorsesState.list` population via a `setList` mutation + `generate` action + a `useHorses().generate()` dispatcher on the composable surface. Nothing about the module shape will need to change — bodies only.
- No blockers for plan 04 or phase 2.

## Gate Evidence

```
$ pnpm lint         → exit 0 (no warnings)
$ pnpm type-check   → exit 0 (vue-tsc --build)
$ pnpm build        → exit 0 (30 modules; dist/assets/index-D87Y8T3T.css 0.20 kB)
$ pnpm test:unit    → exit 0 (--passWithNoTests)
$ grep -q '#f7f8fa' dist/assets/*.css → exit 0 (FOUND-03 regression guard green)
$ grep -rn 'BEGIN PLACEHOLDER' src/ → no matches (placeholders eradicated)
$ grep -c 'namespaced: true' src/features/*/store/index.ts
  src/features/horses/store/index.ts:1
  src/features/program/store/index.ts:1
  src/features/race/store/index.ts:1
  src/features/results/store/index.ts:1
```

## Self-Check

Files created (spot check):
- FOUND: src/features/horses/store/types.ts
- FOUND: src/features/horses/store/index.ts
- FOUND: src/features/horses/composables/useHorses.ts
- FOUND: src/features/program/store/types.ts
- FOUND: src/features/program/store/index.ts
- FOUND: src/features/program/composables/useProgram.ts
- FOUND: src/features/race/store/types.ts
- FOUND: src/features/race/store/index.ts
- FOUND: src/features/race/composables/useRace.ts
- FOUND: src/features/results/store/types.ts
- FOUND: src/features/results/store/index.ts
- FOUND: src/features/results/composables/useResults.ts

Files modified:
- FOUND: src/store/types.ts (no BEGIN PLACEHOLDER)
- FOUND: src/store/index.ts (no BEGIN PLACEHOLDER)

Commits (verified via git log):
- FOUND: f04287b (Task 1)
- FOUND: e273e8d (Task 2)

## Self-Check: PASSED

---
*Phase: 01-foundation-store-architecture*
*Completed: 2026-04-24*
