# Roadmap: Horse Racing Game

## Overview

From an empty directory to a reviewer-ready Vue 3 submission: first lay down a strict TypeScript + Vuex foundation that reads like a large-scale codebase, then ship the product as vertical slices — horse roster with the app shell, program generation, race engine with the track, and the results panel — each slice bringing its own unit tests. Close with an E2E suite and CI scripts so the reviewer can run `pnpm test:unit` and `pnpm test:e2e` and watch the happy path prove itself.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [x] **Phase 1: Foundation & Store Architecture** - Vue 3 + Vite + TS + Vuex scaffolding with strict typing, feature folders, and the four namespaced store modules wired as empty-but-typed skeletons (completed 2026-04-24)
- [x] **Phase 2: Horse Roster & App Shell** - 20 uniquely-coloured horses rendered in the left-hand list, inside the three-column desktop layout with sticky top bar (completed 2026-04-27)
- [x] **Phase 3: Program Generation & Panel** - "Generate Program" produces a 6-round schedule (1200m→2200m, 10 unique horses per round) and the right-hand Program panel populates (completed 2026-04-27)
- [x] **Phase 4: Race Engine & Track** - requestAnimationFrame race loop with weighted-random speed, Start/Pause/Resume state machine, and a 10-lane animated track that runs all six rounds sequentially (completed 2026-04-27)
- [x] **Phase 5: Results Panel & Store Test Coverage** - Results panel appends one table per completed round, and every store module has full Vitest coverage (completed 2026-04-27)
- [x] **Phase 6: E2E Validation & CI Scripts** - Playwright happy-path and pause/resume tests, with `pnpm test:unit` and `pnpm test:e2e` scripts in place (completed 2026-04-28)

## Phase Details

### Phase 1: Foundation & Store Architecture
**Goal**: Establish a project that looks like production Vue from the first commit — strict TypeScript, linting, SCSS tokens, feature-based folders, and a Vuex store split into four namespaced modules with typed state, so every later phase only has to populate logic, not architecture.
**Depends on**: Nothing (first phase)
**Requirements**: FOUND-01, FOUND-02, FOUND-03, FOUND-04, FOUND-05, STATE-01, STATE-02, STATE-03
**Success Criteria** (what must be TRUE):
  1. `pnpm dev` boots a blank Vue 3 app at localhost with no runtime or type errors
  2. `pnpm lint` and `pnpm format` run cleanly across the repo with ESLint (Vue + TS) and Prettier configured
  3. `src/` follows the feature-based layout (`features/{horses,program,race,results}` plus shared `components/`, `composables/`, `store/`, `types/`) and a global SCSS tokens file is imported by at least one component style
  4. A shared types module exports `Horse`, `Round`, `Program`, `RaceResult`, `RunnerPosition` and `tsc --noEmit` passes under strict TS settings
  5. The Vuex 4 store is installed with four empty namespaced modules (`horses`, `program`, `race`, `results`), each exposing typed state, and no component can (or does) mutate state outside actions
**Plans**: 4 plans
- [x] 01-01-PLAN.md — Wave 0: Scaffold Vue 3 + Vite + TS + pnpm project with ESLint flat config, Prettier, vite/vitest/tsconfig wiring; FOUND-01, FOUND-02
- [x] 01-02-PLAN.md — Wave 1: Feature folder tree, shared domain types, SCSS tokens, and root Vuex store with typed placeholders; FOUND-03, FOUND-04, FOUND-05, STATE-01
- [x] 01-03-PLAN.md — Wave 2: Four feature-owned namespaced modules (horses, program, race, results) with typed state and composable stubs; STATE-02
- [x] 01-04-PLAN.md — Wave 3: App.vue scoped-SCSS smoke, store.spec.ts wiring test, and STATE-03 structural guard script; STATE-02, STATE-03

### Phase 2: Horse Roster & App Shell
**Goal**: Give the reviewer something to look at the moment the app loads — the finished desktop layout with 20 uniquely-coloured horses visible in the left-hand list — so every later phase drops into a home that already looks right.
**Depends on**: Phase 1
**Requirements**: HORSE-01, HORSE-02, HORSE-03, UI-01, UI-02, UI-03, UI-04
**Success Criteria** (what must be TRUE):
  1. On app load, the reviewer sees 20 horses in the Horse List with distinct colour swatches, human names, and condition scores 1–100
  2. The page layout is a three-column desktop grid — Horse List (left), Track area (centre), Program+Results stack (right) — with a sticky top bar showing the title and two buttons (Generate Program, Start/Pause/Resume placeholder)
  3. The Horse List scrolls vertically when content overflows and keeps its header row pinned
  4. Visual direction reads as modern-minimal — neutral surfaces, one accent colour for CTAs, horse swatches as the only heavy-colour UI elements — and nothing horizontally scrolls at ≥1280px viewport
**Plans**: 4 plans
- [x] 02-01-PLAN.md — Wave 1: Expand _tokens.scss with full Phase 2 design-token surface; HORSE_COLORS + HORSE_NAMES TS constants with Vitest palette guard; UI-03, UI-04
- [x] 02-02-PLAN.md — Wave 2: Shared AppButton + AppHeader (sticky top bar with title + two inert primary CTAs); UI-01
- [x] 02-03-PLAN.md — Wave 2: Horses store seeding (setList + seed action) + HorseSwatch + HorseListRow + HorseList components; HORSE-01, HORSE-02, HORSE-03
- [x] 02-04-PLAN.md — Wave 3: TrackPlaceholder + SidePanelsPlaceholder + AppLayout three-column grid; rewrite App.vue; dispatch horses/seed in main.ts; human-verify checkpoint; UI-02, UI-04
**UI hint**: yes

### Phase 3: Program Generation & Panel
**Goal**: Hook up the first interactive feature end-to-end — "Generate Program" produces a correct 6-round schedule in the store and the Program panel populates — so half the brief's happy path is demonstrably working before the race engine exists.
**Depends on**: Phase 2
**Requirements**: PROG-01, PROG-02, PROG-03, PROG-04, TEST-03
**Success Criteria** (what must be TRUE):
  1. Clicking "Generate Program" populates the right-hand Program panel with six labelled tables ("1st Lap — 1200m" through "6th Lap — 2200m"), each listing 10 horses by position and name
  2. Each round contains exactly 10 distinct horses drawn from the 20, and round composition differs across rounds (verified by test and visible in the panel)
  3. Re-generating while idle resets the prior Program and clears any Results; the Generate button is disabled while a race is running
  4. Vitest covers the program generator — 20 horses in → 6 rounds out, distances match the fixed sequence, no duplicates within a round
**Plans**: 3 plans
- [x] 03-01-PLAN.md — Wave 1: Pure generateProgram(horses, rng?) function in src/features/program/lib/ + Vitest spec covering TEST-03 contract (TDD plan); PROG-01, PROG-02, TEST-03
- [x] 03-02-PLAN.md — Wave 2: Populate program Vuex module (setRounds + clear mutations, generate action) + extend useProgram composable + add results/clear mutation + integration spec; PROG-01, PROG-02, PROG-04 (regen-resets-state half)
- [x] 03-03-PLAN.md — Wave 3: ProgramPanel + ProgramRoundTable feature components + wire SidePanelsPlaceholder + listen to @generate in App.vue + human-verify checkpoint; PROG-03, PROG-04 (click-pathway half)

### Phase 4: Race Engine & Track
**Goal**: Deliver the centrepiece of the submission — horses visibly moving and overtaking on a 10-lane track across all six rounds, driven by a clean requestAnimationFrame loop and a finite-state Start/Pause/Resume machine that never snaps position on resume.
**Depends on**: Phase 3
**Requirements**: RACE-01, RACE-02, RACE-03, RACE-04, RACE-05, RACE-06, RACE-07, RACE-08, STATE-04, TEST-02
**Success Criteria** (what must be TRUE):
  1. Clicking "Start" runs round 1, and rounds 2–6 auto-advance on finish until the sixth round completes with a captured finishing order per round
  2. The Start/Pause/Resume button reflects race state correctly (`idle` → Start, `running` → Pause, `paused` → Resume, disabled with no Program) and the race module enforces an explicit FSM (`idle | ready | running | paused | finished`)
  3. Mid-round Pause freezes horses within one animation frame and Resume continues motion smoothly (no visual snap, verified by eye and by test in Phase 6)
  4. The active round renders a 10-lane track with lane numbers on the left, a FINISH line on the right, and a distance label (e.g. "1st Lap 1200m"); horses move lane-bound from start to finish with weighted-random speeds that produce visible overtakes
  5. Vitest covers the race simulation — speed function, tick advancement, finish detection — using seeded randomness for determinism in tests
**Plans**: 4 plans
- [x] 02-01-PLAN.md — Wave 1: Expand _tokens.scss with full Phase 2 design-token surface; HORSE_COLORS + HORSE_NAMES TS constants with Vitest palette guard; UI-03, UI-04
- [ ] 02-02-PLAN.md — Wave 2: Shared AppButton + AppHeader (sticky top bar with title + two inert primary CTAs); UI-01
- [ ] 02-03-PLAN.md — Wave 2: Horses store seeding (setList + seed action) + HorseSwatch + HorseListRow + HorseList components; HORSE-01, HORSE-02, HORSE-03
- [ ] 02-04-PLAN.md — Wave 3: TrackPlaceholder + SidePanelsPlaceholder + AppLayout three-column grid; rewrite App.vue; dispatch horses/seed in main.ts; human-verify checkpoint; UI-02, UI-04
**UI hint**: yes

### Phase 5: Results Panel & Store Test Coverage
**Goal**: Close the user-facing loop with a Results panel that appends one table per finished round, and lift all four store modules to full Vitest coverage so the "large-scale" claim is backed by tests.
**Depends on**: Phase 4
**Requirements**: RES-01, RES-02, TEST-01
**Success Criteria** (what must be TRUE):
  1. After each round finishes, a new "Nth Lap — Xm" table appears in the Results panel with Positions 1–10 and horse names in finishing order
  2. Results tables render strictly in the order rounds finish — round N's table only appears after round N finishes — and the panel scrolls when content overflows
  3. Every Vuex module (`horses`, `program`, `race`, `results`) has Vitest coverage over mutations, getters, and actions, including edge cases (pause while idle, generate while running, transitions between all FSM states)
**Plans**: 3 plans
- [x] 05-01-PLAN.md — Wave 1: Replace results/append no-op stub with real action + appendResult mutation; ship index.spec.ts; extend useResults composable to list/count/hasResults; RES-01 (store half), TEST-01 (results module)
- [x] 05-02-PLAN.md — Wave 2: ResultsPanel + ResultsRoundTable SFCs mirroring Program counterparts; mount in SidePanelsPlaceholder bottom half; human-verify checkpoint; RES-01 (UI half), RES-02
- [x] 05-03-PLAN.md — Wave 3: Add horses/store/index.spec.ts to close TEST-01 (every Vuex module has dedicated coverage of mutations, getters, actions); TEST-01
**UI hint**: yes

### Phase 6: E2E Validation & CI Scripts
**Goal**: Hand the reviewer a submission they can verify in two commands — a Playwright happy path proves the full Generate → Start → Results flow, a second E2E test proves Pause/Resume does not cheat, and `pnpm test:unit` / `pnpm test:e2e` are ready to run.
**Depends on**: Phase 5
**Requirements**: TEST-04, TEST-05, TEST-06
**Success Criteria** (what must be TRUE):
  1. A Playwright test loads the app, clicks Generate Program, clicks Start, waits for all 6 rounds to finish, and asserts that Results shows exactly 6 tables
  2. A second Playwright test pauses a round mid-flight, captures horse positions, resumes, and asserts no horse snapped position on resume (positions progress continuously)
  3. `pnpm test:unit` and `pnpm test:e2e` are defined in `package.json` and both green on a clean checkout
**Plans**: 3 plans
- [x] 06-01-PLAN.md — Wave 1: Wire ?speed=N through main.ts → App → AppLayout → RaceTrack → useRaceEngine; add 6 data-testid attrs; create e2e/selectors.ts; comment firefox/webkit projects; delete e2e/vue.spec.ts; TEST-04 + TEST-05 (production-side wiring)
- [x] 06-02-PLAN.md — Wave 2: e2e/happy-path.spec.ts — Generate → Start → toHaveCount(6) for results-round-*; TEST-04
- [x] 06-03-PLAN.md — Wave 2: e2e/pause-resume.spec.ts (MAX_DELTA_X_PX = 60, predicate-poll, paused stillness, no-snap on resume) + README.md clean-checkout instructions; TEST-05, TEST-06

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3 → 4 → 5 → 6

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundation & Store Architecture | 4/4 | Complete    | 2026-04-24 |
| 2. Horse Roster & App Shell | 4/4 | Complete    | 2026-04-27 |
| 3. Program Generation & Panel | 3/3 | Complete    | 2026-04-27 |
| 4. Race Engine & Track | 4/4 | Complete    | 2026-04-27 |
| 5. Results Panel & Store Test Coverage | 3/3 | Complete    | 2026-04-27 |
| 6. E2E Validation & CI Scripts | 3/3 | Complete    | 2026-04-28 |

---
*Roadmap created: 2026-04-24*
*Granularity: standard (6 phases) · Parallelization: enabled · Mode: yolo*
