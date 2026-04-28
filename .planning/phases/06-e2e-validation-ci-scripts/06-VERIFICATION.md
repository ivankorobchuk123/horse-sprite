---
phase: 06-e2e-validation-ci-scripts
verified: 2026-04-27T11:25:00Z
status: passed
score: 11/11 must-haves verified
overrides_applied: 0
---

# Phase 6: E2E Validation & CI Scripts Verification Report

**Phase Goal:** Hand the reviewer a submission they can verify in two commands — a Playwright happy path proves the full Generate → Start → Results flow, a second E2E test proves Pause/Resume does not cheat, and `pnpm test:unit` / `pnpm test:e2e` are ready to run on a clean checkout.
**Verified:** 2026-04-27T11:25:00Z
**Status:** passed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| #   | Truth | Status     | Evidence       |
| --- | ----- | ---------- | -------------- |
| 1   | ROADMAP SC1 — Playwright test loads app, clicks Generate, clicks Start, waits for 6 rounds, asserts Results shows exactly 6 tables | ✓ VERIFIED | `e2e/happy-path.spec.ts:30` — `await expect(page.locator(sel.resultsRoundAll)).toHaveCount(6, { timeout: 60_000 })`. Test execution: `1 passed (36.6s)` in full suite run |
| 2   | ROADMAP SC2 — Second Playwright test pauses round mid-flight, captures positions, resumes, asserts no horse snapped position | ✓ VERIFIED | `e2e/pause-resume.spec.ts` — uses `MAX_DELTA_X_PX = 60` (line 16), `getBoundingClientRect().x` (line 32), `expect(snapB).toEqual(snapA)` after 200ms (line 66), `0 ≤ Δx ≤ 60` per runner (lines 81-88). Test passes |
| 3   | ROADMAP SC3 — `pnpm test:unit` and `pnpm test:e2e` defined in package.json and both green on a clean checkout | ✓ VERIFIED | `package.json:15-17` — both scripts defined. `pnpm test:unit` → 133 passed (1.53s). `pnpm test:e2e` → 2 passed (36.6s) |
| 4   | `e2e/happy-path.spec.ts` exists with `toHaveCount(6, { timeout: 60_000 })` for `[data-testid^=results-round-]` (TEST-04) | ✓ VERIFIED | File exists; line 30 contains exact assertion via `sel.resultsRoundAll = '[data-testid^=results-round-]'` (selectors.ts:25) |
| 5   | `e2e/pause-resume.spec.ts` exists with `MAX_DELTA_X_PX = 60`, `getBoundingClientRect`, 200ms paused stillness, `expect.poll` predicate (TEST-05) | ✓ VERIFIED | All 4 markers found in file: `MAX_DELTA_X_PX = 60` (L16), `getBoundingClientRect().x` (multiple), `waitForTimeout(200)` (L62), `expect.poll` (L37-47) |
| 6   | `e2e/selectors.ts` exports kebab-cased testid constants | ✓ VERIFIED | All 9 keys present (`sel as const`): `headerGenerate`, `headerRace`, `raceTrack`, `raceRunner` (fn), `raceRunnerAll`, `programRound` (fn), `programRoundAll`, `resultsRound` (fn), `resultsRoundAll`. All kebab-case |
| 7   | `data-testid` attributes present on header buttons, race-track, race-runner-{horse.id}, program-round-{i}, results-round-{i} | ✓ VERIFIED | AppHeader.vue:41,48 (header-generate-button, header-race-button); RaceTrack.vue:131 (race-track); RaceLane.vue:35 (race-runner-${horse.id}); ProgramRoundTable.vue:56 (program-round-${index}); ResultsRoundTable.vue:57 (results-round-${roundIndex}) |
| 8   | `?speed=N` parsed in main.ts with `Math.min(100, Math.max(0.1, ...))` clamp | ✓ VERIFIED | `src/main.ts:21` — `return Math.min(100, Math.max(0.1, parsed))`. Default 1, NaN/missing → 1 |
| 9   | Engine.tick uses `dt * speedMultiplier` at the dt consumption point | ✓ VERIFIED | `useRaceEngine.ts:125` — `const dtSec = ((timestamp - lastTimestamp) / 1000) * speedMultiplier`. Closure-captured at L68, never re-read per-frame |
| 10  | `e2e/vue.spec.ts` does NOT exist (D-04) | ✓ VERIFIED | `test -f e2e/vue.spec.ts` → `DOES NOT EXIST`. e2e/ contents: happy-path.spec.ts, pause-resume.spec.ts, selectors.ts, tsconfig.json |
| 11  | `playwright.config.ts` has chromium project active, firefox/webkit commented | ✓ VERIFIED | Line 52: `name: 'chromium'` (active). Lines 58, 64: `// name: 'firefox'`, `// name: 'webkit'` (commented within `// {` blocks) |

**Score:** 11/11 truths verified

### Required Artifacts

| Artifact | Expected    | Status | Details |
| -------- | ----------- | ------ | ------- |
| `e2e/happy-path.spec.ts` | TEST-04 happy-path coverage | ✓ VERIFIED | Exists (32 lines), passes 1/1, contains `toHaveCount(6` |
| `e2e/pause-resume.spec.ts` | TEST-05 Pause/Resume continuity | ✓ VERIFIED | Exists (90 lines), passes 1/1, contains `MAX_DELTA_X_PX = 60` |
| `e2e/selectors.ts` | Centralised testid constants | ✓ VERIFIED | Exists, exports `sel as const` with 9 keys |
| `playwright.config.ts` | Chromium-only project list | ✓ VERIFIED | Modified, only chromium active |
| `README.md` | TEST-06 clean-checkout reviewer instructions | ✓ VERIFIED | "Running tests" section documents `pnpm exec playwright install` + 4-command sequence |
| `package.json` | `test:unit` + `test:e2e` scripts | ✓ VERIFIED | Both present (lines 15-17) |
| `src/main.ts` | `?speed=N` parsing | ✓ VERIFIED | `readSpeedMultiplier()` at L16-22, root prop at L28 |
| `src/features/race/composables/useRaceEngine.ts` | speedMultiplier option + dt scaling | ✓ VERIFIED | Option at L33-40, closure capture at L68, dt scale at L125 |

### Key Link Verification

| From | To  | Via | Status | Details |
| ---- | --- | --- | ------ | ------- |
| `e2e/happy-path.spec.ts` | `e2e/selectors.ts` | `import { sel } from './selectors'` | ✓ WIRED | Line 6 imports; uses `sel.headerGenerate`, `sel.headerRace`, `sel.programRoundAll`, `sel.resultsRoundAll` |
| `e2e/pause-resume.spec.ts` | `e2e/selectors.ts` | `import { sel } from './selectors'` | ✓ WIRED | Line 7 imports; uses `sel.headerGenerate`, `sel.headerRace`, `sel.raceRunnerAll` |
| `e2e/happy-path.spec.ts` | `?speed=10` fast-path | `page.goto('/?speed=10')` | ✓ WIRED | Line 15: `await page.goto('/?speed=10')` |
| `e2e/pause-resume.spec.ts` | `?speed=10` fast-path | `page.goto('/?speed=10')` | ✓ WIRED | Line 20: `await page.goto('/?speed=10')` |
| `e2e/pause-resume.spec.ts` | engine.ts BASE_SPEED_MPS derivation | `MAX_DELTA_X_PX = 60` comment block | ✓ WIRED | Lines 9-15 comment block traces 75 m/s × 0.5s × 1.15 px/m ≈ 43px + 40% margin = 60 |
| `src/main.ts` | `src/App.vue` | `createApp(App, { speedMultiplier })` | ✓ WIRED | `src/main.ts:28` |
| `src/App.vue` | `src/components/AppLayout.vue` | `:speed-multiplier` prop | ✓ WIRED | `src/App.vue:112` |
| `src/components/AppLayout.vue` | `src/features/race/components/RaceTrack.vue` | `:speed-multiplier` prop | ✓ WIRED | `src/components/AppLayout.vue:38` |
| `src/features/race/components/RaceTrack.vue` | `useRaceEngine` | `useRaceEngine({ speedMultiplier })` | ✓ WIRED | `src/features/race/components/RaceTrack.vue:44` |
| `useRaceEngine.tick()` | rAF loop dt | `* speedMultiplier` | ✓ WIRED | `src/features/race/composables/useRaceEngine.ts:125` |
| `README.md` | `package.json` scripts | Documented `pnpm test:unit` / `pnpm test:e2e` | ✓ WIRED | README L57-58 reference the package.json scripts; L56 documents `pnpm exec playwright install` |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| Unit tests pass | `pnpm test:unit` | 133 passed (1.53s) | ✓ PASS |
| E2E tests pass | `pnpm test:e2e` | 2 passed (36.6s) | ✓ PASS |
| E2E suite contains exactly 2 tests | `pnpm test:e2e --list` | "Total: 2 tests in 2 files" (happy-path + pause-resume) | ✓ PASS |
| Type-check passes | `pnpm type-check` | exits 0, vue-tsc clean | ✓ PASS |
| Lint passes | `pnpm lint` | exits 0, ESLint + Prettier + playwright plugin clean | ✓ PASS |
| `e2e/vue.spec.ts` deleted | `test -f e2e/vue.spec.ts` | DOES NOT EXIST | ✓ PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| ----------- | ----------- | ----------- | ------ | -------- |
| TEST-04 | 06-01, 06-02 | At least one E2E test (Playwright) covers the happy path: app loads → Generate Program → Start → all 6 rounds complete → Results shows 6 tables | ✓ SATISFIED | `e2e/happy-path.spec.ts` passes; `toHaveCount(6, { timeout: 60_000 })` assertion on `[data-testid^=results-round-]` |
| TEST-05 | 06-01, 06-03 | At least one E2E test covers Pause/Resume mid-round and verifies horses do not snap position on resume | ✓ SATISFIED | `e2e/pause-resume.spec.ts` passes; asserts `MAX_DELTA_X_PX = 60` upper bound + 200ms paused stillness contract |
| TEST-06 | 06-03 | CI-ready scripts in package.json: `pnpm test:unit`, `pnpm test:e2e` | ✓ SATISFIED | `package.json:15-17` defines both scripts; README documents clean-checkout sequence with `pnpm exec playwright install`; both scripts exit 0 |

All 3 phase requirements (TEST-04, TEST-05, TEST-06) accounted for. No orphaned requirements. ROADMAP maps Phase 6 to exactly TEST-04, TEST-05, TEST-06 — every ID covered by a plan.

### Anti-Patterns Found

None. Specifically verified absences:

| File | Anti-Pattern | Status |
| ---- | ------------ | ------ |
| `e2e/happy-path.spec.ts` | Inline `data-testid=` literals | ABSENT (uses `sel.*` only) |
| `e2e/happy-path.spec.ts` | `waitForTimeout` synchronisation primitive | ABSENT (web-first assertions) |
| `e2e/pause-resume.spec.ts` | Inline `data-testid=` literals | ABSENT (uses `sel.*` only) |
| `e2e/pause-resume.spec.ts` | `window.__store` introspection | ABSENT (D-05: DOM measurement only) |
| `e2e/pause-resume.spec.ts` | `waitForTimeout` for sync | Used only as contract (200ms paused stillness, 50ms resume window) with `eslint-disable-next-line` + justifying comment per D-08/D-06 |
| `playwright.config.ts` | Active firefox/webkit projects | ABSENT (commented per CD-01) |
| `e2e/vue.spec.ts` | Create-vue scaffold | DELETED per D-04 |
| `README.md` | `npx playwright install` (npm-style) | REPLACED with `pnpm exec playwright install` |
| `README.md` | Misleading `pnpm build` precondition | REMOVED |

### Human Verification Required

None. All success criteria are programmatically verifiable and verified.

### Gaps Summary

No gaps. All 11 must-haves verified. All 3 requirements (TEST-04, TEST-05, TEST-06) satisfied. ROADMAP success criteria fully met:

1. **SC1 (happy path 6 tables)** — `e2e/happy-path.spec.ts` passes with `toHaveCount(6)` web-first assertion against `[data-testid^=results-round-]`
2. **SC2 (no snap on resume)** — `e2e/pause-resume.spec.ts` passes with DOM-only measurement, asserting `0 ≤ Δx ≤ 60` per runner and 200ms paused stillness
3. **SC3 (test:unit / test:e2e green)** — Both scripts exit 0; README documents clean-checkout sequence; `pnpm test:unit` → 133 passed, `pnpm test:e2e` → 2 passed

Phase 6 is the project's terminal phase. All 36 v1 requirements now have implementation evidence, with TEST-04/05/06 closed in this phase.

---

_Verified: 2026-04-27T11:25:00Z_
_Verifier: Claude (gsd-verifier)_
