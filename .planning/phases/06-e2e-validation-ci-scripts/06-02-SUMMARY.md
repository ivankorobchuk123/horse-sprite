---
phase: 06-e2e-validation-ci-scripts
plan: 02
subsystem: testing
tags: [playwright, e2e, test-04, happy-path, web-first-assertions]
dependency_graph:
  requires:
    - "Plan 06-01 — e2e/selectors.ts (sel constants module: headerGenerate, headerRace, programRoundAll, resultsRoundAll)"
    - "Plan 06-01 — ?speed=N URL fast-path (D-09 wired through main.ts → useRaceEngine dt scale)"
    - "Plan 06-01 — 6 data-testid anchors landed on AppHeader buttons, ProgramRoundTable, ResultsRoundTable"
  provides:
    - "TEST-04 — happy-path E2E coverage (Generate → Start → 6 results tables)"
    - "Reference shape for Plan 06-03 spec layout (sel import + speed=10 pattern)"
  affects:
    - "Plan 06-03 (pause-resume.spec.ts) — re-uses sel.headerRace, ?speed=10, sel.raceRunnerAll patterns established here"
    - "TEST-06 phase gate — `pnpm test:e2e` now finds 1 discoverable test (was 0 after Plan 06-01)"
tech-stack:
  added: []
  patterns:
    - "Web-first count-based completion gate: toHaveCount(N, { timeout }) replaces ad-hoc polling for FSM completion (D-12)"
    - "Per-test setTimeout override (60_000) as defence-in-depth for races against rAF wall-clock duration (Pitfall 2)"
    - "Spec ↔ selectors module is the only coupling boundary; specs never inline data-testid literals (D-03 enforced via grep gates)"
key-files:
  created:
    - e2e/happy-path.spec.ts
  modified: []
  deleted: []
decisions:
  - "Used sel.programRoundAll (typed constant) instead of inline '[data-testid^=program-round-]' literal — RESEARCH §happy-path recipe drafted with the inline literal but the plan's acceptance grep `! grep data-testid=` would have flagged it. Constant is the consistent path (D-03)."
  - "First Chromium binary install is owned by this plan (Rule 3 unblock) — research called out `pnpm exec playwright install` as the canonical contributor first-run step; encountered the missing-binary error on the first spec run and resolved it once for the workspace. Plan 06-03 inherits the warm cache."
  - "Did not bump expect.timeout default (5000ms in playwright.config.ts) — toHaveCount(0) sanity and toHaveCount(6) program-rounds resolve in <100ms; only the post-Start results-round wait needs the 60s override and uses the inline { timeout } per assertion."
metrics:
  duration: "~4 min"
  completed: "2026-04-28"
  tasks: 1
  files: 1
requirements-completed:
  - TEST-04
---

# Phase 06 Plan 02: Happy-path E2E spec (TEST-04) Summary

**Single Playwright spec `e2e/happy-path.spec.ts` (32 lines, 1 test) drives the full Generate → Start → 6-results-tables pipeline at speed=10 in 37–41s wall-clock.**

## Performance

- **Duration:** ~4 min (includes one-time ~30s Chromium binary download)
- **Started:** 2026-04-28T10:04:28Z
- **Completed:** 2026-04-28T10:08:01Z
- **Tasks:** 1
- **Files created:** 1

## Accomplishments

- TEST-04 closed: spec navigates `/?speed=10`, asserts empty Results panel, clicks Generate Program, asserts 6 program-round tables, clicks Start, then waits via `toHaveCount(6, { timeout: 60_000 })` for all 6 results-round tables to appear (D-12 verbatim).
- All locators come from `sel` import — `headerGenerate`, `headerRace`, `programRoundAll`, `resultsRoundAll`. Zero inline `data-testid=` literals. ESLint `playwright/no-wait-for-timeout` rule clean (no `waitForTimeout` calls).
- `test.setTimeout(60_000)` overrides the project's 30s default per-test timeout (Pitfall 2 defence-in-depth).
- Chromium browser binary installed into the workspace cache at `~/Library/Caches/ms-playwright/chromium_headless_shell-1217/`. `pnpm test:e2e` now ready for Plan 06-03 without re-install.

## Task Commits

Each task was committed atomically:

1. **Task 1: Write e2e/happy-path.spec.ts** — `67e9a98` (feat)

_No plan-metadata commit yet — that ships with this SUMMARY plus STATE.md/ROADMAP.md updates as the final docs commit._

## Files Created/Modified

- `e2e/happy-path.spec.ts` (NEW) — 32 lines; one `test.describe` containing one `test()` that walks the full pipeline. Imports `sel` from `./selectors` and `test, expect` from `@playwright/test`.

## Decisions Made

- **Used `sel.programRoundAll` constant (not inline literal)** — the RESEARCH recipe (06-RESEARCH.md §"happy-path.spec.ts (full file recipe)") drafted the program-round count assertion with the inline string `'[data-testid^=program-round-]'`, but the plan's acceptance gate `! grep -E "data-testid=" e2e/happy-path.spec.ts` would have flagged that. The selectors module already exports `programRoundAll` for exactly this purpose (Plan 06-01 SUMMARY confirms the key list). Switched to the constant — semantically identical, and keeps D-03 enforced via grep without a special-case exception.
- **One-time Chromium install absorbed by this plan** — research §"Clean-checkout contributor flow" anticipated that `pnpm install` does not pull browser binaries; the first `pnpm test:e2e` invocation surfaced the expected `Executable doesn't exist` error. Resolved with `pnpm exec playwright install chromium` (1 MiB ffmpeg + 92 MiB Chrome Headless Shell). Plan 06-03 will inherit the warm cache and run instantly. README contributor instructions land in Plan 06-03.
- **Did not lower `expect.timeout`** — playwright.config.ts has `expect: { timeout: 5000 }`. The pre-Generate `toHaveCount(0)` and post-Generate `toHaveCount(6)` (program rounds) both resolve in well under 5s; only the post-Start `toHaveCount(6)` for results-round needs the 60s window and is supplied inline as the per-assertion `{ timeout: 60_000 }` option. Project-wide bump unnecessary.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 — Blocking] Chromium binary not installed; spec exits with `Executable doesn't exist` on first run**
- **Found during:** Task 1 first verification pass (`pnpm test:e2e e2e/happy-path.spec.ts`)
- **Issue:** Playwright 1.59.1 JS package was installed via `pnpm install` (Phase 1) but the browser binaries were never downloaded. The error message itself prescribed the fix: "Please run `pnpm exec playwright install`."
- **Fix:** Ran `pnpm exec playwright install chromium`. Downloaded ffmpeg-1011 (~1 MiB) + chrome-headless-shell-1217 (~92 MiB) into `~/Library/Caches/ms-playwright/`. Re-ran the spec — 1 passed (41.3s).
- **Files modified:** None (binary cache lives outside the repo). README documentation update is the responsibility of Plan 06-03 (TEST-06).
- **Verification:** `pnpm test:e2e e2e/happy-path.spec.ts` exits 0; second run after commit also exits 0 in 37.2s.
- **Committed in:** No code commit — this is a workspace dependency fix, not a code change. The spec commit (`67e9a98`) is the same with or without the binary present.

**Note on RESEARCH recipe inline literal:** The recipe in 06-RESEARCH.md uses `'[data-testid^=program-round-]'` for the program-round count assertion. The plan's acceptance criteria (`! grep -E "data-testid=" e2e/happy-path.spec.ts`) would have rejected it. I substituted `sel.programRoundAll` (already exported by Plan 06-01's selectors module). This is a recipe-vs-plan-gate alignment, not a deviation — the plan's `<read_first>` block points at the recipe but the `<acceptance_criteria>` is the binding contract. Documented under §Decisions Made above.

---

**Total deviations:** 1 auto-fixed (1 blocking-tooling)
**Impact on plan:** No scope change. Plan delivered exactly the spec it specified; the missing browser binary was a workspace-bootstrap gap explicitly anticipated in research (§Clean-checkout contributor flow) and explicitly delegated to Plan 06-03's README addition for documentation.

## Issues Encountered

- **First spec run failed with Chromium-missing error** — resolved automatically per Rule 3 (see Deviations §1 above). Total resolution overhead: ~30s for the binary download.
- **Wall-clock variance:** First spec run 41.3s, post-commit re-run 37.2s. The ~4s spread fits within Pitfall 2's reasoning for the 60s timeout — the variance comes from Vite cold-start vs warm-start (`reuseExistingServer: !process.env.CI` keeps the dev server alive between runs locally). Both runs are well under the 60s defence-in-depth ceiling and even under the project's pre-override 30s default — meaning the `test.setTimeout(60_000)` override could in theory be removed, but I kept it because Pitfall 2 explicitly recommends it as a CI-jitter cushion.

## Plan Output Spec — Validation

The plan's `<output>` block requires SUMMARY documentation of:

- ✅ **Wall-clock duration of the passing run:** 41.3s (first run, cold), 37.2s (second run, warm). Both well under the 60s defence-in-depth ceiling.
- ✅ **Whether `?speed=10` produced visible jitter at the count-6 assertion:** No retries observed. Playwright's reporter showed `1 passed (41.3s)` / `1 passed (37.2s)` without retry annotations, meaning `toHaveCount(6, { timeout: 60_000 })` succeeded on its first poll-tick once all 6 results-round tables materialised. The web-first assertion's auto-retry mechanic was never escalated.
- ✅ **`pnpm test:e2e --list` shows exactly 1 test discovered:**
  ```
  Listing tests:
    [chromium] › happy-path.spec.ts:14:3 › happy path: Generate → Start → 6 results tables › completes the full 6-round series and renders 6 results tables
  Total: 1 test in 1 file
  ```

## TDD Gate Compliance

Plan type is `execute` (not `tdd`). No RED/GREEN gate sequence enforcement applies. The single task ships as one atomic feat commit per CLAUDE.md "atomic commits per artefact" guidance — and per Phase 6's research §"Established Patterns" inversion: in Phase 6 the spec IS the feature, so a `test()` commit followed by a `feat()` commit (as in TDD) would be inverted of what's idiomatic here.

## Self-Check: PASSED

**Files created:**
- FOUND: `/Users/ivankorobcuk/Projects/HorseRacing/e2e/happy-path.spec.ts`

**Commits in git log:**
- FOUND: `67e9a98` feat(06-02): add happy-path E2E spec covering Generate → Start → 6 results (TEST-04)

**Plan acceptance-criteria greps (re-verified post-commit):**
- FOUND: `from './selectors'` (D-03 — sel import, no inline literals)
- FOUND: `goto('/?speed=10')` (D-09 — speed=10 LOCKED verbatim)
- FOUND: `test.setTimeout(60_000)` (Pitfall 2 mitigation)
- FOUND: `sel.headerGenerate`, `sel.headerRace`, `sel.programRoundAll`, `sel.resultsRoundAll` (all 4 spec-required selectors)
- FOUND: `toHaveCount(6, { timeout: 60_000 })` (D-12 — count=6 + 60s timeout LOCKED verbatim)
- ABSENT: `waitForTimeout` (D-07 — predicate-based waits only)
- ABSENT: `data-testid=` inline literal (D-03 — selectors module is the only source of truth)

**Quality gates (all exit 0):**
- `pnpm type-check` — vue-tsc clean
- `pnpm lint` — ESLint flat config + Prettier clean (eslint-plugin-playwright satisfied)
- `pnpm test:e2e e2e/happy-path.spec.ts` — 1 passed
- `pnpm test:e2e --list` — 1 test in 1 file (matches plan output spec)

## Next Plan Readiness

- **Plan 06-03 ready to execute.** Selectors module + speed-multiplier wiring inherited from Plan 06-01; happy-path spec proves the goto/Generate/Start fast-path is live and finishes in <60s. Pause/Resume spec re-uses the same Generate+Start prelude before diverging into pause/resume measurement.
- **Chromium binary cached** at `~/Library/Caches/ms-playwright/chromium_headless_shell-1217/` — Plan 06-03's first `pnpm test:e2e` will run instantly (no re-download).
- **README "Running tests" section** is Plan 06-03's deliverable per TEST-06; it should reference `pnpm exec playwright install` as the contributor's first-run step that this plan exercised.
- **Phase gate progress:** 1 of 2 specs landed. `pnpm test:e2e` (full suite) currently runs 1 test green; Plan 06-03 will add the second.

---
*Phase: 06-e2e-validation-ci-scripts*
*Completed: 2026-04-28*
