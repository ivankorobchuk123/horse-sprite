---
phase: 01-foundation-store-architecture
plan: 04
subsystem: verification
tags: [smoke-test, verification, scss, state-03-guard, phase-1-close]

requires:
  - phase: 01-foundation-store-architecture/03
    provides: "Four feature-owned namespaced Vuex modules + feature composables (useHorses et al.); root store composes real imports, not placeholders"
provides:
  - src/App.vue rewritten as the Phase 1 smoke shell (reads store via useHorses, scoped SCSS uses tokens)
  - src/store/store.spec.ts — 8-executable-line Vitest smoke spec asserting all four modules wired on store.state
  - scripts/check-no-direct-store-mutation.sh — portable BSD/GNU bash guard for STATE-03 (exits non-zero on direct store.state assignments in src/)
  - package.json "lint:store" script — gate invocable as `pnpm lint:store`
affects: [phase-02-horse-roster, phase-03-program-generation, phase-04-race-engine, phase-05-results, phase-6-e2e, ci]

tech-stack:
  added: []
  patterns:
    - "Component ↔ store boundary — Vue SFC consumes the store only through a feature composable (useHorses); direct `store.state.*` reads or writes from a component are both discouraged (the first by convention, the second by the structural guard)."
    - "Scoped SCSS + global token injection — every `<style lang=\"scss\" scoped>` block in a .vue file gets `@use '@/assets/styles/tokens' as *;` prepended by Vite's `additionalData`. Components must NOT `@use` tokens again — that produces duplicate-definition errors (Pitfall 9)."
    - "POSIX-portable grep guard — two-step pipe (match all `= `, then filter out `==`, `===`, `=>`) instead of Perl lookahead so the script works on both macOS BSD grep and Linux GNU grep without -P."
    - "Test spec minimalism — store wiring smoke is 8 executable lines (excluding blank/comment/import per the VALIDATION.md gate). Larger store tests arrive in Phase 5 TEST-01."

key-files:
  created:
    - src/store/store.spec.ts
    - scripts/check-no-direct-store-mutation.sh
    - .planning/phases/01-foundation-store-architecture/01-04-SUMMARY.md
  modified:
    - src/App.vue
    - package.json
    - src/assets/styles/_tokens.scss
  deleted: []

key-decisions:
  - "Used two-step grep fallback (`grep -E '...= '` then `grep -Ev '={2,3}|=>'`) for the STATE-03 guard instead of `grep -P` Perl lookahead — macOS ships BSD grep which lacks -P. Two-step form is equally correct on GNU grep. Decision flagged in plan step 2 option list; two-step chosen for maximum portability (the project README targets pnpm/Node but contributors may be on either OS)."
  - "Prettier-fixed src/assets/styles/_tokens.scss as a Rule 3 blocking fix. Pre-existing plan 01-02 formatting issue surfaced when plan 01-04's final gate ran `pnpm exec prettier --check src/`. No token VALUES changed (hex codes intact) — only whitespace (`$color-bg:        #f7f8fa` → `$color-bg: #f7f8fa` and multi-line `$font-sans`). Dist CSS still contains `#f7f8fa` after rebuild."
  - "Added a soft warning (non-failing) to the STATE-03 script for .vue files that import `{ store }` directly from `@/store`. This codifies the convention that Vue SFCs go through useStore() / feature composables, without failing the build — the hard gate is mutation, the soft signal is import hygiene."

patterns-established:
  - "Phase completion = gate sequence commit-able as a single shell script. Every FOUND-* and STATE-* requirement now has a one-liner verify command; running them back-to-back takes ~30s and all exit 0. Future phases should close with the same pattern: every requirement → one grep/test/build/run command."
  - "Component smoke proof = store read + token consumption in one file. Future phase verification plans can borrow this shape: a .vue file that both imports a composable and styles itself with tokens proves the full pipeline (main.ts → store → composable → template binding → scoped SCSS → _tokens.scss via additionalData) without needing a full integration test."

requirements-completed:
  - STATE-02
  - STATE-03

duration: 3min
completed: 2026-04-24
---

# Phase 01 Plan 04: Phase 1 Verification Closeout Summary

**Wired src/App.vue into the store via useHorses and added the ≤10-line Vitest smoke spec + the STATE-03 structural guard (lint:store); all eight Phase 1 requirements (FOUND-01..05 + STATE-01..03) now verify end-to-end via a one-shell-script gate sequence.**

## Performance

- **Duration:** ~3 min
- **Started:** 2026-04-24T11:00:24Z
- **Completed:** 2026-04-24T11:03:21Z
- **Tasks:** 2 (both autonomous, no checkpoints)
- **Files created:** 3 (store.spec.ts, check-no-direct-store-mutation.sh, this SUMMARY)
- **Files modified:** 3 (App.vue, package.json, _tokens.scss)
- **Files deleted:** 0
- **Probe files touched:** 1 (src/__state03_probe.ts — created, used, deleted, all within Task 2)

## Accomplishments

- **STATE-02 verified at runtime** — `pnpm test:unit` now runs `src/store/store.spec.ts` and prints `Tests 1 passed`. The spec asserts `store.state` has `horses`, `program`, `race`, `results` as properties. 8 executable lines (excluding blanks/imports) — within the ≤10 gate from VALIDATION.md.
- **STATE-03 double-guarded** —
  - Runtime: Vuex `strict: import.meta.env.DEV` throws on direct mutations in dev (landed plan 01-02).
  - Structural: `pnpm lint:store` (new here) greps src/ for `(store|$store).state.<path> = <not ==/===/=>` and exits non-zero if any match. Portable across BSD/GNU grep via two-step pipe. Sanity-tested by planting `src/__state03_probe.ts` with a direct mutation (guard exited 1), deleting it (guard exited 0).
- **FOUND-03 reinforced at component level** — `src/App.vue`'s scoped `<style lang="scss">` consumes `$color-bg`, `$color-text`, `$space-4`, `$space-6`, `$font-sans`, `$font-size-lg` via Vite's additionalData injection (no manual `@use` — Pitfall 9). `pnpm build` emits `dist/assets/*.css` containing both the main.scss `body{background:#f7f8fa}` AND App.vue's `.shell[data-v-*]{background:#f7f8fa}` — two resolved token references in the built bundle.
- **FOUND-02 fully green** — `pnpm lint` clean; `pnpm exec prettier --check src/` now clean (pre-existing `_tokens.scss` formatting issue fixed as Rule 3 blocker).
- **`pnpm dev` shows human-visible smoke content** — title "Horse Racing" + "Horses in store: 0" rendered; empty-list read proves composable + store wiring without needing data.

## Task Commits

Each task committed atomically on branch `master`:

1. **Task 1: Wire App.vue via useHorses + add store smoke spec** — `832ccdb` (feat)
2. **Task 2: STATE-03 structural guard (lint:store) + Phase 1 gate green** — `b8b1ba6` (feat)

## Phase 1 Verification Matrix (final, exit-code-annotated)

| REQ      | Command                                                                                         | Exit |
| -------- | ----------------------------------------------------------------------------------------------- | ---- |
| FOUND-01 | `pnpm dev & sleep 4 && curl -fsS :5173 \| grep -q 'id="app"'` + `grep -q 'Horse Racing'`        | 0    |
| FOUND-02 | `pnpm lint && pnpm exec prettier --check src/`                                                  | 0    |
| FOUND-03 | `pnpm build && grep -q '#f7f8fa' dist/assets/*.css`                                             | 0    |
| FOUND-04 | `for d in src/features/{horses,program,race,results}/store src/{components,composables,store,types}; do test -d "$d" \|\| exit 1; done` | 0 |
| FOUND-05 | `pnpm type-check && grep -q 'export interface Horse' src/types/index.ts`                        | 0    |
| STATE-01 | `grep -q '"vuex":' package.json && grep -q 'createStore' src/store/index.ts`                    | 0    |
| STATE-02 | `pnpm test:unit` → `Test Files 1 passed (1); Tests 1 passed (1)`                                | 0    |
| STATE-03 | `pnpm lint:store && grep -q 'strict: import.meta.env.DEV' src/store/index.ts`                   | 0    |

All eight rows green → Phase 1 success criteria from ROADMAP.md fully satisfied.

## Committed `src/App.vue`

```vue
<script setup lang="ts">
import { useHorses } from '@/features/horses/composables/useHorses'

const { list } = useHorses()
</script>

<template>
  <main class="shell">
    <h1 class="shell__title">Horse Racing</h1>
    <p class="shell__status">Horses in store: {{ list.length }}</p>
  </main>
</template>

<style lang="scss" scoped>
// $color-bg, $color-text, $space-*, $font-sans, $font-size-lg come from
// _tokens.scss via vite.config.ts additionalData. Do NOT @use them again here
// (Pitfall 9 — duplicates break compilation).

.shell {
  min-height: 100vh;
  padding: $space-6;
  background: $color-bg;
  color: $color-text;
  font-family: $font-sans;

  &__title {
    margin: 0 0 $space-4;
    font-size: 24px;
  }

  &__status {
    margin: 0;
    color: $color-text-dim;
    font-size: $font-size-lg;
  }
}
</style>
```

## Committed `src/store/store.spec.ts`

```ts
import { describe, it, expect } from 'vitest'
import { store } from '@/store'

describe('root store wiring', () => {
  it('registers the four namespaced modules', () => {
    expect(store.state).toHaveProperty('horses')
    expect(store.state).toHaveProperty('program')
    expect(store.state).toHaveProperty('race')
    expect(store.state).toHaveProperty('results')
  })
})
```

Executable line count check: `grep -cvE '^\s*(//|$|import )' src/store/store.spec.ts` → **8** (≤10 gate passes).

Vitest output:

```
 Test Files  1 passed (1)
      Tests  1 passed (1)
   Start at  12:02:22
   Duration  818ms
```

## Committed `scripts/check-no-direct-store-mutation.sh` (behavior)

- Matches `(store|$store).state.<identifier-or-[idx]>+ = <non-equality>` in `*.ts`, `*.vue`, `*.tsx` under `src/` (excluding `node_modules`, `dist`, `coverage`).
- Two-step grep filter — match all `=`, then filter out `==`, `===`, `=>` — for BSD/GNU portability (no `grep -P` dependency).
- Prints violations with file:line:match; exits 1 on any match.
- Soft warning (non-failing) for `.vue` files that `import { store } from '@/store'` directly — encourages useStore() / feature composables.
- Exits 0 with `STATE-03 OK — no direct store.state mutations detected` when clean.

## STATE-03 Probe Verification (planned, executed, cleaned up)

1. Created throwaway `src/__state03_probe.ts`:
   ```ts
   import { store } from '@/store'
   store.state.horses.list = [] as never
   export {}
   ```
2. Ran `pnpm lint:store` → **exit 1** with `STATE-03 VIOLATION: direct store.state mutation found — src/__state03_probe.ts:2:store.state.horses.list = [] as never`. Guard fired as intended.
3. Deleted the probe (`rm src/__state03_probe.ts`); verified `test ! -f src/__state03_probe.ts` → OK.
4. Ran `pnpm lint:store` again → **exit 0** with `STATE-03 OK — no direct store.state mutations detected`.
5. No probe file in any commit — `git status` clean, commit hashes verified.

## Committed `package.json` scripts block

```json
"scripts": {
  "dev": "vite",
  "build": "run-p type-check \"build-only {@}\" --",
  "preview": "vite preview",
  "build-only": "vite build",
  "type-check": "vue-tsc --build",
  "lint": "eslint . --fix",
  "lint:store": "bash scripts/check-no-direct-store-mutation.sh",
  "format": "prettier --write src/",
  "test:unit": "vitest run --passWithNoTests",
  "test:unit:watch": "vitest",
  "test:e2e": "playwright test"
}
```

`lint:store` sits between `lint` and `format` per the plan. All other scripts preserved verbatim from plan 01-01.

## Decisions Made

| Decision | Rationale |
| -------- | --------- |
| Two-step grep for STATE-03 guard (not Perl lookahead) | macOS BSD grep lacks `-P`; two-step `grep -E '= '` then `grep -Ev '={2,3}|=>'` is equally correct on GNU grep and portable across both. |
| Soft warning (non-failing) for `.vue` import-store pattern | Convention-level guidance (prefer useStore()/composables) is stylistic; hardening to a build failure would punish valid edge cases in later phases. |
| Keep the spec to 8 lines, not 10 | The gate is ≤10; shipping at 8 gives headroom if a line gets slightly reformatted by prettier in future. Asserting 4 `toHaveProperty` calls is exactly enough — larger integration tests land in Phase 5 (TEST-01). |

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 — Blocking] Reformatted `src/assets/styles/_tokens.scss` via prettier**

- **Found during:** Task 2, final Phase 1 gate sequence
- **Issue:** `pnpm exec prettier --check src/` warned on `src/assets/styles/_tokens.scss` (`$color-bg:        #f7f8fa` → `$color-bg: #f7f8fa`; multi-line `$font-sans` tuple). This was a pre-existing formatting quirk from plan 01-02 that prettier flagged under the full `src/` check invoked by plan 01-04's acceptance criteria.
- **Fix:** Ran `pnpm exec prettier --write src/assets/styles/_tokens.scss`. Only whitespace changed; no token VALUES modified.
- **Impact:** Zero functional change — `pnpm build` still emits `#f7f8fa` in `dist/assets/*.css` (FOUND-03 unaffected). Unblocks FOUND-02 gate (prettier --check now clean).
- **Files modified:** `src/assets/styles/_tokens.scss`
- **Commit:** `b8b1ba6` (Task 2 commit, alongside the primary STATE-03 guard work)

### Notes

- No Rule 1 (bug) fixes needed — all new code worked first-pass.
- No Rule 2 (missing critical functionality) fixes needed — plan spec was complete.
- No Rule 4 (architectural) escalations — no structural changes proposed.
- No authentication gates — pure local build/test work.

## Issues Encountered

None beyond the one auto-fixed prettier issue above. Type-check, lint, unit test, build, and dev smoke all passed on first attempt after each file was written.

## User Setup Required

None — entirely code, shell script, and config.

## Next Phase Readiness

- **Phase 1 is complete.** All 8 requirements (FOUND-01..05 + STATE-01..03) verify green via the matrix above. `/gsd-verify-work 1` → `/gsd-close-phase 1` should pass cleanly.
- **CI-ready regression set:** `pnpm lint && pnpm exec prettier --check src/ && pnpm lint:store && pnpm type-check && pnpm test:unit && pnpm build` is the Phase 1 regression suite. Every subsequent phase should keep this suite green; Phase 6 will wrap it in CI/Playwright.
- **Phase 2 entry point:** `HorsesState.list` population via `setList` mutation + `generate` action + `useHorses().generate()` dispatcher. `App.vue`'s current `list.length` binding will start showing non-zero as soon as Phase 2 dispatches `generate` — a useful built-in smoke of the roster work.
- **No blockers** for Phase 2 planning or execution.

## Gate Evidence

```
$ pnpm lint                                           → exit 0
$ pnpm exec prettier --check src/                     → exit 0 (after _tokens.scss fix)
$ pnpm type-check                                     → exit 0 (vue-tsc --build)
$ pnpm test:unit                                      → exit 0 (Tests 1 passed)
$ pnpm build                                          → exit 0 (34 modules; CSS 0.49 kB)
$ grep -q '#f7f8fa' dist/assets/*.css                 → exit 0 (resolved twice: body + .shell)
$ pnpm lint:store                                     → exit 0 (STATE-03 OK)
$ grep -q 'strict: import.meta.env.DEV' src/store/index.ts → exit 0
$ [ $(grep -cvE '^\s*(//|$|import )' src/store/store.spec.ts) -le 10 ] → exit 0 (8 ≤ 10)
$ test -x scripts/check-no-direct-store-mutation.sh   → exit 0
$ grep -q 'lint:store' package.json                   → exit 0
$ curl -fsS :5173 | grep -q 'id="app"'                → exit 0
$ curl -fsS :5173 | grep -q 'Horse Racing'            → exit 0
```

## Self-Check

Files created (spot check):

- FOUND: src/store/store.spec.ts
- FOUND: scripts/check-no-direct-store-mutation.sh (executable)
- FOUND: .planning/phases/01-foundation-store-architecture/01-04-SUMMARY.md

Files modified:

- FOUND: src/App.vue (contains `useHorses`, `$color-bg`, `scoped`)
- FOUND: package.json (contains `lint:store`)
- FOUND: src/assets/styles/_tokens.scss (prettier-clean)

Commits (verified via git log):

- FOUND: 832ccdb (Task 1)
- FOUND: b8b1ba6 (Task 2)

Absent:

- FOUND: no `src/__state03_probe.ts` on disk (probe deleted)
- FOUND: no probe file in any commit

## Self-Check: PASSED

---

_Phase: 01-foundation-store-architecture_
_Completed: 2026-04-24_
