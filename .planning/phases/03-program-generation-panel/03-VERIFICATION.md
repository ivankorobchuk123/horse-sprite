---
phase: 03-program-generation-panel
verified: 2026-04-24T13:18:00Z
status: passed
score: 9/9 must-haves verified (ROADMAP SC + plan truths consolidated)
overrides_applied: 0
re_verification:
  initial: true
requirements_completed: [PROG-01, PROG-02, PROG-03, TEST-03]
requirements_split: [PROG-04]   # half-delivered Phase 3, half deferred Phase 4
---

# Phase 3: Program Generation & Panel Verification Report

**Phase Goal:** Hook up the first interactive feature end-to-end — "Generate Program" produces a correct 6-round schedule in the store and the Program panel populates — so half the brief's happy path is demonstrably working before the race engine exists.

**Verified:** 2026-04-24T13:18:00Z
**Status:** passed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths (consolidated from ROADMAP SC + 3 plan must_haves)

| #  | Truth | Status | Evidence |
|----|-------|--------|----------|
| 1  | Clicking "Generate Program" populates the right-hand Program panel with six labelled tables ("1st Lap — 1200m" through "6th Lap — 2200m"), each listing 10 horses by position and name (ROADMAP SC-1) | VERIFIED | Wiring chain confirmed: `App.vue` `<AppHeader @generate="generate" />` (line 19) → `useProgram().generate` → `store.dispatch('program/generate')` → action calls `generateProgram(rootState.horses.list)` + `commit('setRounds', program)` (store/index.ts:46-49). `ProgramPanel.vue` reads `useProgram().rounds` + `useHorses().list`, renders `ProgramRoundTable` v-for on rounds. `ProgramRoundTable.vue:31-34` builds the heading `${ord} Lap — ${distance}m` with em-dash U+2014 verified. Playwright human-verify (per 03-03 SUMMARY) saw the actual headings rendered. |
| 2  | Each round contains exactly 10 distinct horses drawn from the 20; round composition differs across rounds (ROADMAP SC-2) | VERIFIED | `generateProgram.spec.ts` 11/11 tests pass — covering: per-round runner count = 10, per-round uniqueness (`new Set(r.runners).size === 10`), pool membership, composition variance across rounds, purity, seeded determinism. Independent Fisher-Yates per round implemented in `generateProgram.ts:25-65`. |
| 3  | Re-generating while idle resets the prior Program AND clears any Results (ROADMAP SC-3, regen-resets half) | VERIFIED | `program/generate` action commits `setRounds` (replaces, not appends — `state.rounds = rounds`) AND dispatches `results/clear` via `{ root: true }` (store/index.ts:47-49). `results/clear` mutation wipes `state.finished = []` (results/store/index.ts:23-25). Integration spec test "PROG-04: regen wipes captured Results before populating the new Program" passes. |
| 4  | Generate button is disabled while a race is running (ROADMAP SC-3, disabled-while-running half) | COVERED (split with Phase 4) | **Orchestrator-approved phase split.** Click pathway wired in Phase 3 (App.vue listens to `@generate`); the actual `:disabled="raceState === 'running'"` gate cannot be implemented because the race FSM does not exist until Phase 4. Documented in 03-01-PLAN verification, 03-02-PLAN objective, 03-03-SUMMARY REQ matrix, REQUIREMENTS.md PROG-04 entry. **Not a gap** — Phase 4 will add a `generateDisabled?: boolean` prop on `AppHeader` (binding `:disabled` on the first AppButton) and pass it from App.vue. |
| 5  | Vitest covers the program generator — 20 horses in → 6 rounds out, distances match the fixed sequence, no duplicates within a round (ROADMAP SC-4) | VERIFIED | `generateProgram.spec.ts` 11 tests across 2 describe blocks: shape (6 rounds, indices 0..5), locked distances `[1200, 1400, 1600, 1800, 2000, 2200]`, per-round runner count = 10, per-round uniqueness, pool membership, composition variance, purity (same seed → identical), seed diversity (different seeds → different), throw on n<10, ROUND_DISTANCES value match, ROUND_DISTANCES frozen. Plus 8-test store integration spec covering action+mutation+results-clear+throw-path+hasProgram+regen-replace. |
| 6  | useProgram() exposes `{ rounds, hasProgram, generate, clear }` as canonical surface (Plan 02 truth) | VERIFIED | `awk '/interface UseProgram/,/^}/' useProgram.ts \| grep -cE '^\s*(rounds\|hasProgram\|generate\|clear):'` returns **4**. All 4 properties wired (composables/useProgram.ts:14-19). |
| 7  | ProgramPanel scrolls vertically; round-table column-header rows are sticky inside the scroll container (Plan 03 truth) | VERIFIED | `ProgramPanel.vue:70-74` `.program-panel__scroll { flex: 1 1 auto; overflow-y: auto; overscroll-behavior: contain; }`. `ProgramRoundTable.vue:103-106` `.program-round-table__header-row { position: sticky; top: 0; z-index: $z-sticky-row; }`. **Fix-up commit `5a73b1e`** added `max-height: calc(100vh - $header-height - 2 * $space-4)` + `min-block-size: 0` on `.side-panels-placeholder` so grid children can constrain ProgramPanel and the inner scroll engages (caught by Playwright visual smoke during human-verify). |
| 8  | Em-dash format locked: "Nth Lap — Xm" with U+2014, lowercase ordinals, no space before m (Plan 03 truth, UI-SPEC) | VERIFIED | `python3 -c "src=open('ProgramRoundTable.vue').read(); print('—' in src)"` returns True; `'Lap -'` (hyphen impostor) NOT present. ORDINAL_SUFFIXES `['1st','2nd','3rd','4th','5th','6th']` literal at line 22-29. Heading template at line 33: `\`${ord} Lap — ${props.round.distance}m\``. |
| 9  | Empty state copy verbatim: "No program generated yet. Click Generate Program to start." (Plan 03 truth) | VERIFIED | `grep -q "No program generated yet. Click Generate Program to start." ProgramPanel.vue` exit 0; ProgramPanel.vue:30 contains the literal string. |

**Score:** 9/9 truths verified (1 covered-with-split documented as orchestrator-approved phase deferral)

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `src/features/program/lib/generateProgram.ts` | Pure generateProgram + ROUND_DISTANCES | VERIFIED | 66 lines; exports `generateProgram` (line 46) and `ROUND_DISTANCES` (line 16, frozen tuple). Imports `Horse, Round, Program` from `@/types`. Zero Vue/Vuex coupling. |
| `src/features/program/lib/generateProgram.spec.ts` | Vitest contract spec for TEST-03 | VERIFIED | 108 lines; 11 tests, all pass (verified via isolated `pnpm test:unit src/features/program/lib/generateProgram.spec.ts`). Includes mulberry32 seeded-PRNG helper. |
| `src/features/program/store/index.ts` | Populated namespaced module — getter, mutations, action | VERIFIED | 56 lines; `namespaced: true`, getter `hasProgram`, mutations `setRounds + clear`, actions `generate + clear`. `generate` imports + invokes `generateProgram(rootState.horses.list)`, commits `setRounds`, dispatches `results/clear` root. |
| `src/features/program/store/index.spec.ts` | Integration spec for action+mutation+regen-clears | VERIFIED | 104 lines; 8 tests, all pass. Covers initial state, post-generate state, hasProgram getter, regen replace, PROG-04 regen-clears-Results, throw-on-<10, clear action, mutation surface invariant. |
| `src/features/program/composables/useProgram.ts` | Extended to `{ rounds, hasProgram, generate, clear }` | VERIFIED | 33 lines; UseProgram interface has exactly 4 properties (awk-scoped grep returns 4). `generate` and `clear` dispatch via `store.dispatch('program/...')`. |
| `src/features/results/store/index.ts` | clear mutation + clear action added (rest deferred to Phase 5) | VERIFIED | 35 lines; `namespaced: true`, `clear(state) { state.finished = [] }` mutation, `clear({ commit })` action. `append` and `capture` left as commented placeholders for Phase 5. |
| `src/features/program/components/ProgramPanel.vue` | Scroll container + empty state + 6 stacked round tables | VERIFIED | 92 lines; `<script setup>` with `useProgram` + `useHorses` + horsesById Map; `<template>` v-if hasProgram empty/v-else round tables; `<style scoped>` with `overflow-y: auto`, `overscroll-behavior: contain`. |
| `src/features/program/components/ProgramRoundTable.vue` | Per-round table — heading, sticky header row, 10 rows | VERIFIED | 155 lines; em-dash heading template (verified U+2014), POSITION/NAME column header with `position: sticky; top: 0; z-index: $z-sticky-row`, 10 v-for'd rows from `runners`, `@extend %tabular-nums` on Position cell. |
| `src/components/SidePanelsPlaceholder.vue` | Top half = ProgramPanel, bottom half = Results placeholder | VERIFIED | 50 lines; imports + mounts `<ProgramPanel />` (line 12), retains `<section ... aria-label="Results panel placeholder">` (line 13-19). Includes fix-up `max-height: calc(...)` + `min-block-size: 0` (line 31, 33). |
| `src/App.vue` | Listens to AppHeader's @generate, dispatches via useProgram | VERIFIED | 34 lines; imports `useProgram`, destructures `generate`, binds `<AppHeader @generate="generate" />` (line 19). |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|----|--------|---------|
| `App.vue` | `useProgram` composable | `useProgram()` import + destructure + `@generate` binding | VERIFIED | App.vue:12,14,19 — full chain. |
| `useProgram` | `program` Vuex module | `store.dispatch('program/generate' \| 'program/clear')` + `store.getters['program/hasProgram']` | VERIFIED | useProgram.ts:25,27,30 — all three Vuex bindings present. |
| `program/generate` action | `generateProgram` pure function | `import { generateProgram } from '@/features/program/lib/generateProgram'` + invocation in action body | VERIFIED | store/index.ts:11,47 — only call site of generator (excluding spec). |
| `program/generate` action | `results/clear` mutation | `dispatch('results/clear', null, { root: true })` | VERIFIED | store/index.ts:49 — root dispatch confirmed; results/store/index.ts:23-25,30 — handler exists. |
| `SidePanelsPlaceholder` | `ProgramPanel` | `import ProgramPanel + <ProgramPanel />` | VERIFIED | SidePanelsPlaceholder.vue:7,12. |
| `ProgramPanel` | `useProgram` composable | `useProgram()` — reads `rounds + hasProgram` | VERIFIED | ProgramPanel.vue:10,14. |
| `ProgramPanel` | `useHorses` composable | `useHorses()` — reads `list` for id→name lookup map | VERIFIED | ProgramPanel.vue:11,15,21. |
| `ProgramPanel` | `ProgramRoundTable` | v-for over rounds, passes round + horsesById props | VERIFIED | ProgramPanel.vue:12,32-39. |
| `AppHeader` | `App.vue` | `(e: 'generate'): void` emit + `<AppButton @click="$emit('generate')">Generate Program</AppButton>` | VERIFIED | AppHeader.vue:10,19 (read for confirmation). |
| `main.ts` | `horses/seed` action | `store.dispatch('horses/seed')` at boot | VERIFIED | main.ts:13 — guarantees the 20 horses are seeded before the user can click Generate, satisfying the action's `horses.length >= 10` precondition. |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|--------------|--------|--------------------|--------|
| `ProgramPanel.vue` | `rounds` (computed) | `useProgram().rounds` → `store.state.program.rounds` populated by `setRounds` mutation in `program/generate` action | YES — generated by pure `generateProgram(rootState.horses.list)` from 20 seeded horses | FLOWING |
| `ProgramPanel.vue` | `horsesById` (computed map) | `useHorses().list` → `store.state.horses.list` populated by `horses/seed` (dispatched in main.ts) with 20 horses | YES — 20 horse Map at boot | FLOWING |
| `ProgramRoundTable.vue` | `heading` (computed) | `props.round.distance + props.round.index` from parent v-for | YES — Round.distance is locked literal-union 1200..2200 | FLOWING |
| `ProgramRoundTable.vue` | `runners` (computed) | `props.round.runners` (10 ids) + `props.horsesById.get(id)?.name` | YES — verified by Playwright human-verify which observed actual horse names by position | FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| Generator spec: 11/11 tests pass | `pnpm test:unit src/features/program/lib/generateProgram.spec.ts` | "Tests 11 passed (11)" | PASS |
| Store integration spec: 8/8 tests pass | `pnpm test:unit src/features/program/store/index.spec.ts` | "Tests 8 passed (8)" | PASS |
| Full unit suite: 38/38 across 6 files | `pnpm test:unit` | "Test Files 6 passed (6) / Tests 38 passed (38)" | PASS |
| Lint: zero errors/warnings | `pnpm lint` | exit 0 (no output) | PASS |
| Type-check: vue-tsc clean | `pnpm type-check` | exit 0 (no output) | PASS |
| Prettier: all src/ formatted | `pnpm exec prettier --check src/` | "All matched files use Prettier code style!" | PASS |
| Production build: 68 modules + dist | `pnpm build` | "✓ 68 modules transformed" + dist/index.html + dist/assets/index-*.css (6.63 kB) + dist/assets/index-*.js (83.20 kB) | PASS |
| STATE-03 guard: no direct state writes | `pnpm lint:store` | "STATE-03 OK — no direct store.state mutations detected" | PASS |
| FOUND-03 regression: dist CSS contains `#f7f8fa` | `grep -q '#f7f8fa' dist/assets/*.css` | exit 0 | PASS |
| Accent colour `#0f766e` in dist CSS | `grep -q '#0f766e' dist/assets/*.css` | exit 0 | PASS |
| Em-dash U+2014 in heading template | `python3 -c "import sys; print('—' in open('src/features/program/components/ProgramRoundTable.vue').read())"` | True | PASS |
| Hyphen-impostor `Lap -` NOT in template | grep | not found | PASS |
| useProgram has exactly 4 surface properties | `awk '/interface UseProgram/,/^}/' useProgram.ts \| grep -cE '^\s*(rounds\|hasProgram\|generate\|clear):'` | 4 | PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|-------------|-------------|--------|----------|
| PROG-01 | 03-01, 03-02 | Generate Program creates a schedule of exactly 6 rounds with fixed distances 1200m → 2200m | SATISFIED | `ROUND_DISTANCES = [1200,1400,1600,1800,2000,2200]` (frozen), 6-round contract test "uses the locked distance sequence" passes; integration spec "after seeding horses + generate, populates exactly 6 rounds" passes |
| PROG-02 | 03-01, 03-02 | Each round selects 10 distinct horses; composition differs across rounds | SATISFIED | Independent Fisher-Yates per round (generateProgram.ts:25-36, 56-63); spec tests "every round has 10 unique horses", "round composition varies", "every runner id originates from the input horse pool" all pass |
| PROG-03 | 03-03 | Program panel displays each round as labelled table with Position + Name | SATISFIED | ProgramPanel.vue + ProgramRoundTable.vue render 6 stacked tables; em-dash + lowercase ordinal verified by code inspection AND by Playwright human-verify which captured `uniqueHeadings = ["1st Lap — 1200m", "2nd Lap — 1400m", ..., "6th Lap — 2200m"]` |
| PROG-04 | 03-02, 03-03 | Generating new Program resets prior Program, clears Results; Generate disabled while race running | SPLIT (orchestrator-approved) | **Regen-resets-state half:** SATISFIED. `program/generate` commits replacement `setRounds` AND dispatches `results/clear` (verified in store + integration spec). **Disabled-while-running half:** DEFERRED to Phase 4 because the race FSM does not exist yet. Phase 3 wired the click pathway (App.vue listens to `@generate`); Phase 4 must add `generateDisabled?: boolean` prop to AppHeader and bind `:disabled="raceState === 'running'"`. Documented in REQUIREMENTS.md, all 3 plans, and 03-03-SUMMARY. |
| TEST-03 | 03-01 | Vitest covers program generator — shape, distances, uniqueness | SATISFIED | 11 tests in generateProgram.spec.ts: 6-round shape, indices 0..5, locked distances, per-round count = 10, per-round uniqueness, pool membership, composition variance, purity, seed diversity, throw-on-<10, ROUND_DISTANCES frozen. All pass. |

**Phase requirement coverage:** 4/5 fully satisfied; 1/5 split per orchestrator-approved phase deferral (PROG-04 disabled-while-running half → Phase 4). No orphaned requirements: REQUIREMENTS.md maps PROG-01..04 + TEST-03 to Phase 3, and all are claimed by the plans' `requirements:` frontmatter.

### Anti-Patterns Found

None.

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| (none) | — | — | — | — |

Anti-pattern scans run against `src/features/program/components/*.vue`:
- Raw hex in `<style>` blocks: NONE FOUND
- `!important`: NONE FOUND
- Ad-hoc `z-index:` (numeric, non-token): NONE FOUND (only `$z-sticky-row` token used)
- `outline: none`: NONE FOUND
- Hardcoded empty data flowing to render: NONE — all data flows from store.

### Human Verification Required

None — Plan 03-03 included a blocking human-verify checkpoint (Task 3) which was completed via Playwright visual smoke at viewport 1440×900. The Playwright run caught a viewport-overflow defect (ProgramPanel expanded to 3203px instead of being constrained, breaking internal scroll); fix-up commit `5a73b1e` corrected it. All 7 acceptance criteria re-verified after the fix:

| # | Check | Evidence (from 03-03-SUMMARY) |
|---|-------|-------------------------------|
| 1 | Initial load shows empty-state copy verbatim | textContent includes "No program generated yet. Click Generate Program to start." |
| 2 | First Generate populates 6 round tables, em-dash format, locked distances | uniqueHeadings = ["1st Lap — 1200m", ..., "6th Lap — 2200m"]; hasEmDash:true; hasHyphenImpostor:false |
| 3 | Internal scroll + sticky chain | `.program-panel__scroll` sH:3144 cH:339 canScroll:true; 6 sticky `.program-round-table__header-row` pin during scroll |
| 4 | Regen produces different content | After 2nd click: round 1 pos 2 changed Cedar→Mercury (composition variance) |
| 5 | Other regions unchanged | Horse List 20 rows preserved; Track placeholder centre present; Results placeholder bottom right preserved |
| 6 | Layout integrity | appShellHeight:916 ≈ viewport 900; no horizontal scroll at ≥1280px |
| 7 | Production build | exit 0, 68 modules; dist CSS contains `#f7f8fa` (FOUND-03) + `#0f766e` (accent) |

### Phase 3 Final Status Notes

**PROG-04 split documentation (orchestrator-approved):**
- **Regen-resets-state half:** COMPLETE — Plan 03-02 store wiring + Plan 03-03 visible in UI via re-click. Verified by integration spec and Playwright.
- **Disabled-while-running half:** DEFERRED to Phase 4. The race FSM (`STATE-04`) does not exist until Phase 4, so `:disabled="raceState === 'running'"` cannot be bound. Phase 3 wired the click pathway (App.vue listens to `@generate`). Phase 4 plan must add a `generateDisabled?: boolean` prop on AppHeader, bind it to the first AppButton's `:disabled`, and pass `raceState === 'running'` from App.vue. This is **not a gap** — it's an orchestrator-approved phase split documented in: REQUIREMENTS.md (PROG-04 entry), 03-01-PLAN verification, 03-02-PLAN objective, 03-03-SUMMARY REQ matrix.

**Fix-up commit `5a73b1e`:**
- Caught by Playwright visual smoke during 03-03 Task 3 human-verify.
- Issue: `SidePanelsPlaceholder` had `height: 100%`, allowing the right column to expand to the content height (3203px ProgramPanel) instead of viewport, breaking the internal scroll and sticky chain.
- Fix: Changed to `max-height: calc(100vh - $header-height - 2 * $space-4)` + added `min-block-size: 0` so grid children can collapse for `overflow:auto` to engage.
- Result: ProgramPanel height 3203px → 398px; AppShell height 6526px → 916px; `.program-panel__scroll` `canScroll:true` (sH:3144 cH:339).
- Pattern recorded in 03-03-SUMMARY tech-stack patterns.

### Gaps Summary

No gaps. All 9 must-haves verified, all required artifacts present and substantive, all key links wired, all data flows traced, behavioral spot-checks all PASS, anti-pattern scans all clean. Phase 3 goal achieved end-to-end: clicking Generate Program populates 6 labelled tables with the locked em-dash format, regen replaces the program AND clears Results, the panel scrolls internally with sticky column-headers per round.

The PROG-04 disabled-while-running half is correctly deferred to Phase 4 per the orchestrator-approved split — this is documented at every level (REQUIREMENTS.md, all 3 plans, 03-03-SUMMARY) and is **not** counted as a gap.

---

_Verified: 2026-04-24T13:18:00Z_
_Verifier: Claude (gsd-verifier)_
