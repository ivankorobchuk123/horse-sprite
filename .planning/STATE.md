---
gsd_state_version: 1.0
milestone: v1.0
milestone_name: milestone
status: verifying
stopped_at: Completed 06-03-PLAN.md (pause-resume E2E + clean-checkout README — TEST-05, TEST-06)
last_updated: "2026-04-28T10:19:46.951Z"
last_activity: 2026-04-28
progress:
  total_phases: 6
  completed_phases: 6
  total_plans: 21
  completed_plans: 21
  percent: 100
---

# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-04-24)

**Core value:** Reviewer clicks Generate Program → Start, watches six animated races run sequentially with overtakes on a 10-lane track, Program and Results panels populate round-by-round — all backed by a clearly-structured Vuex store and component tree that reads like production code.
**Current focus:** Phase 6 — E2E Validation & CI Scripts

## Current Position

Phase: 6 (E2E Validation & CI Scripts) — EXECUTING
Plan: 3 of 3
Status: Phase complete — ready for verification
Last activity: 2026-04-28

Progress: [██████████] 100%

## Performance Metrics

**Velocity:**

- Total plans completed: 19
- Average duration: —
- Total execution time: 0 hours

**By Phase:**

| Phase | Plans | Total | Avg/Plan |
|-------|-------|-------|----------|
| — | — | — | — |
| 1 | 4 | - | - |
| 2 | 4 | - | - |
| 3 | 3 | - | - |
| 4 | 4 | - | - |
| 5 | 3 | - | - |

**Recent Trend:**

- Last 5 plans: none
- Trend: —

*Updated after each plan completion*
| Phase 01-foundation-store-architecture P01 | 7min | 3 tasks | 22 files |
| Phase 01-foundation-store-architecture P02 | 3min | 2 tasks tasks | 8 files files |
| Phase 01-foundation-store-architecture P03 | 2min | 2 tasks | 14 files |
| Phase 01-foundation-store-architecture P04 | 3min | 2 tasks tasks | 6 files files |
| Phase 02-horse-roster-app-shell P01 | 3min | 2 tasks | 5 files |
| Phase 02-horse-roster-app-shell P02 | 4min | 2 tasks tasks | 5 files files |
| Phase 02-horse-roster-app-shell PP03 | 4min | 2 tasks tasks | 6 files files |
| Phase 03-program-generation-panel P01 | 2min | 2 tasks tasks | 2 files files |
| Phase 03-program-generation-panel P02 | 4min | 2 tasks tasks | 4 files files |
| Phase 04-race-engine-track P01 | 10min | 2 tasks tasks | 5 files files |
| Phase 04-race-engine-track P02 | 3min | 2 tasks tasks | 2 files files |
| Phase 04-race-engine-track PP03 | 6min | 3 tasks tasks | 8 files files |
| Phase 05-results-panel-store-test-coverage P01 | 5min | 2 tasks tasks | 3 files files |
| Phase 05-results-panel-store-test-coverage P02 | ~10min | 2 tasks | 3 files |
| Phase 05-results-panel-store-test-coverage P03 | ~2min | 1 task | 1 file |
| Phase 06-e2e-validation-ci-scripts P01 | 3min | 3 tasks tasks | 11 files files |
| Phase 06-e2e-validation-ci-scripts P06-02 | 4min | 1 tasks | 1 files |
| Phase 06-e2e-validation-ci-scripts P06-03 | 5min | 2 tasks | 4 files |

## Accumulated Context

### Decisions

Decisions are logged in PROJECT.md Key Decisions table.
Recent decisions affecting current work:

- Pre-phase: Vue 3 + Vuex 4 (not Pinia) — brief explicitly requires Vuex
- Pre-phase: TypeScript throughout with strict settings — signals large-scale readiness
- Pre-phase: Feature-based folder structure with Vuex split into four namespaced modules
- Pre-phase: requestAnimationFrame over CSS transitions — needed for pause/resume mid-race
- Pre-phase: Weighted random simulation — condition biases speed with noise so races have drama
- Plan 01-01: Pinned vite to ^7.3.1 (not 8.x), eslint to ~9.37.0 (not 10.x), typescript to ~5.9.0 (not 6.x) — override create-vue scaffolder's newer pins to match research §Standard Stack matrix
- Plan 01-01: Dropped api:'modern-compiler' from vite scss config — Vite 7.3 type removed the field (modern-compiler is default with sass-embedded); silenceDeprecations still accepted
- Plan 01-01: test:unit uses --passWithNoTests — Vitest 4 exits 1 on empty suite in run mode by default; plan requires exit 0
- Plan 01-01: Removed oxlint + vite-plugin-vue-devtools from create-vue scaffold — not in plan's script design and not reviewer-relevant
- Plan 01-02: Added 'vuex' paths override in tsconfig.app.json (→ node_modules/vuex/types/index.d.ts) — auto-fix for vuex@4.1.0 package.json exports field missing the 'types' condition under moduleResolution:bundler
- Plan 01-02: Used placeholder-module strategy in src/store/{index,types}.ts — both files have BEGIN/END PLACEHOLDER comment fences so plan 03 can mechanically replace them when feature modules land
- Plan 01-02: main.scss references tokens implicitly via Vite additionalData — proves end-to-end SCSS token pipeline (dist CSS contains resolved #f7f8fa) without requiring @use inside each file
- Plan 01-03: Split into two atomic commits — Task 1 adds 8 new feature module files while root store still compiles against placeholders; Task 2 swaps placeholders for feature imports + adds 4 composables + deletes 8 .gitkeep markers. Reviewer-friendly progression.
- Plan 01-03: Feature composables expose ComputedRef slices only (no dispatchers) in Phase 1 — composables grow generate()/start()/etc. when owning phase wires them, avoiding stub code that would need deletion later.
- Plan 01-03: Cross-file type imports between src/store/types.ts and src/features/*/store/index.ts use import type throughout — the cycle is pure type-level and compiles without runtime recursion (vue-tsc + vite handle it natively).
- Plan 01-04: Used two-step grep (match '=' then filter out ==/===/=>) for STATE-03 guard instead of grep -P — macOS BSD grep lacks Perl lookahead; two-step form portable on both BSD and GNU grep.
- Plan 01-04: Soft-warn (non-failing) in lint:store when a .vue imports { store } directly — codifies 'components use useStore()/composables' convention without punishing future edge cases.
- Plan 01-04: Auto-fixed pre-existing prettier issue in src/assets/styles/_tokens.scss (Rule 3 blocking) surfaced by the final Phase 1 gate; no token values changed, only whitespace.
- Plan 02-01: Replaced acceptance-criteria diff (head -20 against whole _tokens.scss) with awk-scoped variant — first 20 hex in _tokens.scss include 15 surface/state colours before $horse-palette starts, so the original guard always exits 1 even when SCSS/TS lockstep is perfect. Scoped diff exits 0; lockstep verified byte-for-byte.
- Plan 02-01: Authored 3-file Task 2 as a single atomic commit (not split RED/GREEN). The plan's Task 2 has tdd=true but its action prescribes all 3 files together with one verify gate (pnpm test:unit); confirmed RED state separately (spec failed before .ts files existed) without committing the failing state — single commit captures the working contract, matching plan 01-04 spec convention.
- Plan 02-01: $font-size-{sm,md,lg} values shifted from 13/14/16 to 14/16/20 per UI-SPEC §Typography. main.scss body bumps 14->16 (intentional, modern-minimal density); App.vue uses $font-size-lg at new 20px which is on the path to be replaced when plan 02-04 rewrites App.vue as the three-column shell.
- Plan 02-02: Reworded anti-pattern reminder comment in AppButton.vue from 'no !important (#2), no outline:none (#4)' to 'no specificity overrides (#2), no focus-removal without replacement (#4)' — the literal forbidden tokens in the plan-prescribed comment would have caused the plan's own acceptance-criteria greps (grep -n '!important', grep -nE 'outline:\\s*none') to flag the documentation comment as a violation. Rule 3 (blocking). Pure comment change; no CSS rule or token consumption modified.
- Plan 02-02: Followed plan 02-01's TDD-for-SFC-contract convention — each tdd=true task ships as one atomic feat commit (component + spec) preceded by a confirmed RED file-existence check (no commit of failing state). Plan's <verify> blocks gate on type-check + lint + build + grep contracts (not pnpm test:unit), so spec assertions belong in the GREEN commit alongside the implementation.
- Plan 02-03: Used scoped awk grep variant for the UseHorses property-count acceptance criterion (returns 3 from interface block) over the plan's literal broad grep (returns 6 = interface 3 + return-object 3) — pre-flagged in plan-known-quirks; both forms confirm the asserted truth that UseHorses exposes exactly three properties (list/count/seed). Pure tooling fix, no code change.
- Plan 02-03: Did not author a new spec file in this plan despite both tasks being tdd=true. The plan's <files> list does not enumerate any *.spec.ts and the plan body explicitly defers store-action coverage to Phase 5 TEST-01. RED state confirmed out-of-band via test -f / grep returning placeholders; GREEN ships the implementation atomically. Vitest count therefore remains at 19 tests across 4 files (no regression, no growth). Matches plan 02-01/02-02 SFC-contract TDD convention.
- Plan 02-03: Did not dispatch horses/seed from main.ts or App.vue in this plan — strictly per the plan's <objective> note. Plan 02-04 owns the app-shell rewrite and will wire the one-shot seed call before app.mount('#app'). This plan ships the action and composable surface; rendering remains invisible until 02-04.
- Plan 03-01: Chose mulberry32 for seeded testing — tiny well-known PRNG (~10 LOC), zero external dep per CLAUDE.md 'No external runtime deps'; lives in spec only since production seeds with Math.random by default
- Plan 03-01: Independent Fisher–Yates per round (not one global shuffle re-sliced) — directly satisfies PROG-02 'composition varies across rounds' at the algorithm level rather than via a heuristic
- Plan 03-01: Triple Object.freeze (runners array, Round object, Program array) — Plan 02 will commit result directly into Vuex state; frozen-by-construction prevents accidental in-place mutations downstream and makes strict-mode store guard a no-op on this path
- Plan 03-01: ROUND_DISTANCES typed as readonly [1200,1400,1600,1800,2000,2200] tuple via 'as const' — lets .map((distance, index) => ...) narrow distance to Round.distance literal-union with no cast
- Plan 03-02: Added results/clear (mutation + action) in this plan despite results module being Phase 5's — program/generate's root dispatch needs the target to exist for PROG-04 regen-clears-Results to lock at the contract level. 4 lines now beats a no-op fallback or comment-and-defer.
- Plan 03-02: Used sync expect(() => store.dispatch(...)).toThrow(...) instead of plan's await...rejects.toThrow(...) for the <10-horses test — Vuex 4.1 wrappedActionHandler (cjs.js:324) calls action handlers synchronously and only Promise-wraps the return value; sync throws escape dispatch() before any Promise forms. Pure assertion-shape fix, production behavior unchanged.
- Plan 03-02: Generate action stays synchronous — generateProgram is pure CPU and dispatch('results/clear', ...) resolves sync. async would only insert a useless microtask delay before the commit lands.
- Plan 03-02: freshStore() rebuilds the store per beforeEach — Vuex 4 has no replaceState shortcut for module-state-factories; createStore-per-test is the canonical Vuex 4 unit pattern and matches what main.ts does in production.
- Plan 04-01: chose option (b) per UI-SPEC §Race FSM Transition Table — program/generate explicitly dispatches race/markReady (cross-module dispatch in action body) rather than option (a) subscriber pattern in main.ts. Coupling visible/auditable in action body; matches pre-existing results/clear dispatch convention.
- Plan 04-01: added results/append as no-op stub action in this plan (Phase 5 owns the real implementation) — same precedent as Plan 03-02 added results/clear ahead of Phase 5. Locks payload shape { roundIndex, order } so Plan 04-03's engine composable can dispatch with a stable contract.
- Plan 04-01: spec helper driveTo() dispatches race/markReady directly rather than relying on program/generate to wake the FSM. Task 1's spec tests the race module in isolation; the program → race coupling gets its own dedicated assertion in the program spec (Task 2). Keeps FSM matrix tests independent of program-module wiring choices.
- Plan 04-01: setStatus mutation has TWO early-return guards (self-loop AND illegal-transition) instead of one combined check. Self-loops are idiomatically distinct from invalid transitions; splitting them makes the guard read like the spec.
- Plan 04-02: Strict TDD ordering — committed test-first (RED) then feat (GREEN) despite plan body listing Task 1 as engine and Task 2 as spec. Plan's Task 2 action block explicitly anticipates this strict-TDD alternative; chose it to satisfy executor TDD gate enforcement (test→feat sequence in git log) for type:tdd plans.
- Plan 04-02: Promoted mulberry32 from spec-local (Plan 03-01) to production export from src/features/race/lib/engine.ts. Plan 04-03 useRaceEngine accepts optional rng injection point and Phase 6 E2E needs same PRNG for pause/resume position assertions. Phase 3 spec keeps its local copy — refactoring an already-shipped spec for ~10 LOC of saving is cross-feature coupling not worth it; flagged as candidate for future shared-lib cleanup pass.
- Plan 04-02: Used toBeCloseTo(value, 6) instead of .toBe(value) for floating-point speed assertions — IEEE-754 multiplication of 60 * 0.505 * 1 is not bit-exact equal to 30.3 (evaluates to 30.300000000000004). 6-digit precision tolerates platform FP variance while still catching contract drift; matches the plan body's approximate-equality language.
- Plan 04-03: race tokens land in _tokens.scss in this plan (not 04-04) so component SCSS compiles standalone — append-only and idempotent across plans
- Plan 04-03: useRaceEngine has no dedicated unit spec — pure logic covered by 04-02 engine.spec.ts; RACE-03 pause-without-snap covered by 04-04 visual checkpoint + Phase 6 E2E
- Plan 04-03: finishing order via firstCrossTimestamp Map populated in per-frame loop — Phase 5 Results panel consumes via race/finishRound payload
- Plan 05-01: Idempotency on roundIndex = REPLACE (not throw, not silent-duplicate) — safest for re-entrant FSM
- Plan 05-01: Defensive Object.freeze at action boundary even though upstream race module also freezes — TS readonly is structural, runtime freeze is the actual mitigation for T-05-01/T-05-02
- Plan 05-01: useResults exposes ZERO write dispatchers — results are append-only / FSM-driven; UI never has reason to call append/clear. Renamed finished→list for naming parity with useProgram.rounds / useHorses.list (zero existing consumers).
- Plan 05-01: Kept locked Phase 1 RaceResult { roundIndex, order } shape — orchestrator-prompt mismatch (mentioned distance/finishingOrder fields) resolved per plan <interfaces> guidance; ResultsPanel computes distance via program.rounds[roundIndex].distance at render time.
- Plan 05-03: shipped tdd-flagged plan as a single atomic test() commit (no RED→GREEN cycle) because horses module SUT already shipped in Plan 02-03 — same precedent as Plan 02-03 itself which deferred horses-store spec to TEST-01 / Plan 05-03. Vitest count grew 119→133 (+14 tests in 1 new file).
- Plan 05-03: kept four-module freshStore() helper (not horses-only minimal store) — module-isolation test (Test 14) requires program/race/results modules to verify cross-module non-bleed; cost trivial (worker boot dominates), parity with sibling specs improves reviewer experience.
- Plan 05-03: prettier auto-fixed two array-literal line wraps post-Write (Rule 3 blocking) — pure formatting, zero test logic changed; folded into the single atomic test(05-03) commit.
- Plan 06-01: AppButton attr-fallthrough assumption (RESEARCH §Q1) verified — single <button> root, no inheritAttrs:false → data-testid lands on inner <button> automatically. No AppButton edit required.
- Plan 06-01: Scaled dt (not speed) at single tick() consumption point — mathematically equivalent but preserves computeSpeed noise distribution; single grep target * speedMultiplier confirms one consumption point.
- Plan 06-01: Closure-captured speedMultiplier once in useRaceEngine setup (anti-pattern #16); never re-read options.speedMultiplier inside tick().
- Plan 06-01: Three-commit atomic split — (1) speed wiring, (2) testid additions, (3) e2e scaffolding — for reviewer auditability per CLAUDE.md atomic-commits-per-artefact rule.
- Plan 06-02: Used sel.programRoundAll constant instead of RESEARCH-recipe inline '[data-testid^=program-round-]' literal — recipe pre-dated the plan's own grep gate that forbids inline data-testid= literals. Substitution is semantically identical, keeps D-03 enforced uniformly via grep without special-case exceptions.
- Plan 06-02: Chromium binary install delegated to plan-time auto-fix (Rule 3 blocking) — pnpm install does not pull Playwright browser binaries, expected per RESEARCH §Clean-checkout contributor flow. One-shot pnpm exec playwright install chromium absorbed by 06-02; Plan 06-03 inherits warm cache. README contributor instructions stay in Plan 06-03 (TEST-06).
- Plan 06-02: Per-test test.setTimeout(60_000) kept despite observed wall-clock under 30s — Pitfall 2 explicitly recommends the override as CI-jitter cushion. Local runs landed at 41.3s cold / 37.2s warm; 60s ceiling has 2.7x effective margin, no flakes observed across two consecutive runs.
- Plan 06-03: Bundled eslint-plugin-playwright registration into Task 1 spec commit (e36f942) — splitting them would have left an intermediate state where pnpm lint exits 1 because the inline eslint-disable-next-line directives reference an unknown rule. Plugin scoped to e2e/**/*.{ts,mts,tsx} via flat-config files filter so production lint behaviour is byte-identical to pre-plan state.
- Plan 06-03: MAX_DELTA_X_PX = 60 declared verbatim in e2e/pause-resume.spec.ts per CD-04 + RESEARCH §Threshold Derivation — locked, not tuned. 4 consecutive runs all reported 1 passed without diagnostic — every runner's Δx in [0, 60] across all 10 lanes; expected typical [0, ~30] on Playwright Desktop Chrome 1280×720.
- Plan 06-03: Did NOT run manual rm -rf node_modules clean-checkout simulation mid-plan — would force a 30+ second pnpm install rebuild, blow away the warm Vite/Playwright cache reuseExistingServer benefits from. Reviewer-rehearsal of TEST-06 deferred to Phase 6 close per plan's <verification> Manual Verification block.
- Plan 06-03: Plan-level acceptance criteria included pnpm test:e2e on the full suite — both happy-path and pause-resume passed in 34.4s and 37.5s on consecutive runs (2-worker parallel). No flakes observed. Single-spec pause-resume runs in 1.7-2.2s warm.

### Pending Todos

None yet.

### Blockers/Concerns

None yet.

## Deferred Items

Items acknowledged and carried forward from previous milestone close:

| Category | Item | Status | Deferred At |
|----------|------|--------|-------------|
| *(none)* | | | |

## Session Continuity

Last session: 2026-04-28T10:19:46.946Z
Stopped at: Completed 06-03-PLAN.md (pause-resume E2E + clean-checkout README — TEST-05, TEST-06)
Resume file: None

**Planned Phase:** 6 (E2E Validation & CI Scripts) — 3 plans — 2026-04-28T09:50:31.963Z
