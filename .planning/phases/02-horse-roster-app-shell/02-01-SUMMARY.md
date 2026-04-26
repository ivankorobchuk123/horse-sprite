---
phase: 02-horse-roster-app-shell
plan: 01
subsystem: design-system
tags: [scss-tokens, design-system, palette, typography, typescript, vitest, phase-2-foundation]

requires:
  - phase: 01-foundation-store-architecture/04
    provides: "src/assets/styles/_tokens.scss starter, useHorses composable, lint:store guard, vitest jsdom env"
provides:
  - src/assets/styles/_tokens.scss expanded from 13 to 55 SCSS variables (+ %tabular-nums placeholder + @mixin respect-reduced-motion + 20-entry $horse-palette list)
  - src/features/horses/constants/palette.ts — HORSE_COLORS readonly tuple of 20 hex strings, mirror of $horse-palette
  - src/features/horses/constants/names.ts — HORSE_NAMES readonly tuple of 20 unique human-readable names
  - src/features/horses/constants/palette.spec.ts — 6 vitest assertions guarding palette + names contracts
affects: [phase-02-app-shell, phase-02-horse-list, phase-02-app-header, phase-03-program-panel, phase-04-race-track, phase-05-results-panel]

tech-stack:
  added: []
  patterns:
    - "SCSS / TS dual-source palette in lockstep — $horse-palette in _tokens.scss and HORSE_COLORS in palette.ts hold the identical 20 hex values in identical order. Lockstep is enforced by code review + a properly-scoped diff (awk-bracketed against the $horse-palette block, NOT the whole file head -20 — earlier hex values in _tokens.scss belong to surface/state colours and would false-positive)."
    - "Tuple-typed constants via `as const` — HORSE_COLORS / HORSE_NAMES use `as const` to preserve precise tuple types (`readonly ['#c0392b', '#e55934', ...]`) instead of widening to `string[]`. Phase 2 store-seeder code in plan 02-03 will rely on this tuple shape for index-based pairing."
    - "Vitest spec with @/ alias — palette.spec.ts uses `@/features/horses/constants/...` aliasing; works because the alias is configured in vite.config.ts + tsconfig + vitest's mergeConfig inherits from vite."

key-files:
  created:
    - src/features/horses/constants/palette.ts
    - src/features/horses/constants/names.ts
    - src/features/horses/constants/palette.spec.ts
    - .planning/phases/02-horse-roster-app-shell/02-01-SUMMARY.md
  modified:
    - src/assets/styles/_tokens.scss
  deleted: []

key-decisions:
  - "Replaced acceptance-criteria diff command with a properly-scoped variant (awk against $horse-palette block) — the original `head -20` form picks up the 15 surface/state hex values declared earlier in _tokens.scss. Documented in plan-known-quirks; applied as Rule 3 (blocking issue: false-positive guard would fail an objectively-correct lockstep). Lockstep verified: scoped diff exits 0."
  - "Authored 3-file Task 2 as a single atomic commit (not split RED/GREEN). The plan's Task 2 specifies `tdd=\"true\"` but its action prescribes all 3 files together with a single verify gate (`pnpm test:unit`). I confirmed RED state separately (spec failed before the .ts files existed) without committing the failing state — the single commit captures the working contract, matching how Phase 1 plan 01-04's spec was committed."
  - "Kept the suggested HORSE_NAMES exactly as proposed in UI-SPEC §Component Inventory → Store integration (Thunder, Silverstream, Dune, ...) — neutral, English-language, no trademark issues, fits 280px column at $font-size-sm without truncation."

requirements-completed:
  - UI-03
  - UI-04

duration: 3min 9s
completed: 2026-04-26
---

# Phase 02 Plan 01: Design Tokens & Horse Palette Summary

**Expanded `_tokens.scss` from a 13-variable Phase 1 stub to the full Phase 2 design-token surface (55 vars + 20-entry `$horse-palette` + `%tabular-nums` placeholder + `@mixin respect-reduced-motion`), and authored the parallel TypeScript constants `HORSE_COLORS` (20 unique hex tuple) and `HORSE_NAMES` (20 unique names) with a vitest guard that proves both contracts.**

## Performance

- **Duration:** ~3 min 9 s
- **Started:** 2026-04-26T19:15:04Z
- **Completed:** 2026-04-26T19:18:13Z
- **Tasks:** 2 (both autonomous, no checkpoints)
- **Files created:** 4 (palette.ts, names.ts, palette.spec.ts, this SUMMARY)
- **Files modified:** 1 (_tokens.scss — 13→55 SCSS vars + palette list + mixin)
- **Files deleted:** 0
- **Vitest count:** 7 tests passing (1 store smoke + 6 palette/names contract); was 1 before this plan

## Accomplishments

### Token expansion (Task 1)

The Phase 1 stub had 13 SCSS variables. Phase 2 plan 01 expands to **55 variables + 1 SCSS list + 1 placeholder + 1 mixin**, all values copied verbatim from `02-UI-SPEC.md`. Diff vs. Phase 1 stub:

| Category | Phase 1 stub | Phase 2 surface | New |
|----------|--------------|------------------|-----|
| Colour — surfaces/text | 6 vars | 14 vars + 1 SCSS list (palette) | `$color-surface-alt`, `$color-accent-hover`, `$color-accent-active`, `$color-accent-ring`, `$color-text-inverse`, `$color-border-strong`, `$color-disabled-bg`, `$color-disabled-text`, `$color-hover-overlay`, `$color-destructive`, `$color-success`, `$color-swatch-ring`, `$horse-palette` (list of 20) |
| Spacing + layout | `$space-1..4,6,8` (6 vars) | `$space-1..6,8,10,12,16` + 6 layout constants | `$space-5`, `$space-10`, `$space-12`, `$space-16`, `$header-height`, `$col-left-width`, `$col-right-width`, `$col-min-center`, `$app-min-width`, `$row-height`, `$button-height-md` |
| Typography | `$font-sans` + sm/md/lg | xs/sm/md/lg + 2 weights + tabular-nums placeholder | `$font-size-xs`, `$font-weight-regular`, `$font-weight-semibold`, `%tabular-nums` |
| Radii | sm, md | sm, md, full | `$radius-full` |
| Shadows | none | sm, md | `$shadow-sm`, `$shadow-md` |
| Transitions | none | fast, base | `$transition-fast`, `$transition-base` |
| Z-index | none | base, sticky-row, header, overlay, modal | `$z-base`, `$z-sticky-row`, `$z-header`, `$z-overlay`, `$z-modal` |
| Mixins | none | respect-reduced-motion | `@mixin respect-reduced-motion` |

**Backward compatibility:** Every Phase 1 token name survives — `$color-bg`, `$color-surface`, `$color-text`, `$color-text-dim`, `$color-accent`, `$color-border`, `$space-1..4,6,8`, `$font-sans`, `$font-size-sm/md/lg`, `$radius-sm/md`. `App.vue` (consumes `$color-bg`, `$color-text`, `$color-text-dim`, `$space-4`, `$space-6`, `$font-sans`, `$font-size-lg`) and `main.scss` (consumes `$font-sans`, `$font-size-md`, `$color-text`, `$color-bg`) both compile without modification. Confirmed by `pnpm build` exiting 0 with `dist/assets/index-DE7W3j99.css` containing `#f7f8fa` (FOUND-03 regression intact).

**Value shifts (intentional, per UI-SPEC §Typography):**
- `$font-size-sm` 13 → 14 px
- `$font-size-md` 14 → 16 px
- `$font-size-lg` 16 → 20 px

These are body-pixel bumps that read correctly at modern-minimal density and aligns the type scale to the 4-role contract (label/body/emphasis/heading). `App.vue` will be rewritten in plan 02-04 (the three-column shell), so its current consumption of `$font-size-lg` at the new 20px size is on the path to being replaced — no orphan typography. `main.scss` body text shifts from 14 → 16 px which is the documented intentional upgrade.

**Hygiene:**
- Zero `@use`/`@import` statements in `_tokens.scss` (the file IS the additionalData prelude — recursion-safe per Phase 1 Pitfall 9).
- All hex values lowercase (matches UI-SPEC table verbatim).
- Comments organise the file into 8 banner sections for navigability.
- `prettier --check src/assets/styles/_tokens.scss` clean on first write (no auto-fix needed).

### Horse palette + names (Task 2)

Three new files under `src/features/horses/constants/` (a new directory; no existing files there):

**`palette.ts`** — `HORSE_COLORS as const` of 20 lowercase 6-digit hex strings. Order is load-bearing (index i = horse i+1). Each entry is comment-tagged with its hue family for code-review legibility (`'#c0392b', // 1 crimson` ... `'#5d2e5f', // 20 plum`). Also exports `HorseColor = (typeof HORSE_COLORS)[number]` for downstream type narrowing.

**`names.ts`** — `HORSE_NAMES as const` of 20 unique non-empty trimmed strings. Order matches `HORSE_COLORS` by index so `(NAMES[i], COLORS[i])` is the pair for horse i+1. Names taken verbatim from UI-SPEC §Component Inventory → Store integration (Thunder, Silverstream, ..., Cascade). Also exports `HorseName = (typeof HORSE_NAMES)[number]`.

**`palette.spec.ts`** — 6 vitest assertions in 2 describe blocks:

| # | Block | Assertion |
|---|-------|-----------|
| 1 | horse palette contract | `HORSE_COLORS.length === 20` |
| 2 | horse palette contract | every entry matches `/^#[0-9a-f]{6}$/` |
| 3 | horse palette contract | `new Set(HORSE_COLORS).size === HORSE_COLORS.length` |
| 4 | horse names contract   | `HORSE_NAMES.length === 20` |
| 5 | horse names contract   | every name is `typeof === 'string'`, length > 0, `n.trim() === n` |
| 6 | horse names contract   | `new Set(HORSE_NAMES).size === HORSE_NAMES.length` |

Runs alongside the existing Phase 1 store smoke spec → vitest now reports 7 tests across 2 files, all passing.

### SCSS / TS lockstep verified

The 20 `$horse-palette` hex values and the 20 `HORSE_COLORS` entries are byte-for-byte identical in identical order. Verified via the corrected scoped diff:

```bash
diff <(awk '/\$horse-palette:/,/\);/' src/assets/styles/_tokens.scss | grep -oE '#[0-9a-f]{6}') \
     <(grep -oE '#[0-9a-f]{6}' src/features/horses/constants/palette.ts)
# exits 0 — no diff
```

(See **Deviations from Plan** below for why the plan's original `head -20` diff variant doesn't work.)

## Task Commits

Each task committed atomically on branch `master`:

1. **Task 1: Expand _tokens.scss with full Phase 2 design-token surface** — `6b89b5d` (feat)
2. **Task 2: Add HORSE_COLORS + HORSE_NAMES constants with vitest guard** — `024cd5d` (feat)

## Phase 2 plan-01 Verification Matrix (final, exit-code-annotated)

| Gate | Command | Exit |
|------|---------|------|
| Token surface size | `grep -c '^\$' src/assets/styles/_tokens.scss` → **55** (≥40) | 0 |
| Token presence (sample) | `grep -q '\$horse-palette: (' && grep -q '\$header-height: 56px' && grep -q '\$button-height-md: 40px' && grep -q '\$z-header: 10' && grep -q '\$transition-fast: 120ms ease-out' && grep -q '@mixin respect-reduced-motion' && grep -q '#c0392b' && grep -q '#5d2e5f'` (all on `_tokens.scss`) | 0 |
| No `@use`/`@import` recursion | `! grep -q '@use\|@import' src/assets/styles/_tokens.scss` | 0 |
| Palette files exist | `test -f src/features/horses/constants/{palette,names,palette.spec}.ts` | 0 |
| 20 hex entries in palette.ts | `grep -c "^  '#" src/features/horses/constants/palette.ts` → **20** | 0 |
| 20 name entries in names.ts | `grep -c "^  '" src/features/horses/constants/names.ts` → **20** | 0 |
| `as const` tuples | `grep -q 'as const'` on both palette.ts and names.ts | 0 |
| SCSS / TS lockstep (scoped) | `diff <(awk '/\$horse-palette:/,/\);/' src/assets/styles/_tokens.scss \| grep -oE '#[0-9a-f]{6}') <(grep -oE '#[0-9a-f]{6}' src/features/horses/constants/palette.ts)` | 0 |
| `pnpm lint` | clean | 0 |
| `pnpm exec prettier --check src/` | clean | 0 |
| `pnpm lint:store` (STATE-03) | `STATE-03 OK — no direct store.state mutations detected` | 0 |
| `pnpm type-check` | clean (vue-tsc --build) | 0 |
| `pnpm test:unit` | `Test Files 2 passed (2); Tests 7 passed (7)` | 0 |
| `pnpm build` | builds 34 modules; CSS 0.53 kB | 0 |
| FOUND-03 regression | `grep -q '#' dist/assets/*.css` (background hex still in compiled CSS) | 0 |

All 15 rows green → plan 02-01 success criteria from the plan + the orchestrator success criteria fully satisfied.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 — Blocking] Replaced Task 2 acceptance-criteria diff with a properly-scoped variant**

- **Found during:** Task 2 verification, when about to run the plan's literal acceptance-criteria one-liner.
- **Issue:** Plan acceptance criteria for Task 2 specifies:
  ```bash
  diff <(grep -oE '#[0-9a-f]{6}' src/assets/styles/_tokens.scss | head -20) \
       <(grep -oE '#[0-9a-f]{6}' src/features/horses/constants/palette.ts | head -20)
  ```
  This **incorrectly** compares the first 20 hex values in `_tokens.scss` (which include the 15 surface/state colours declared earlier — `#f7f8fa`, `#ffffff`, `#fbfbfd`, `#0f766e`, `#0d6e66`, `#0b5f58`, `#1a1d23`, `#5e6472`, `#ffffff`, `#e4e7ec`, `#cbd1da`, `#eceff3`, `#9097a3`, `#b42318`, `#067647` — then the first 5 horse-palette entries) against the 20 horse-palette entries in `palette.ts`. The comparison **always** exits 1 even when SCSS and TS are in perfect lockstep — the guard is structurally broken.
- **Fix:** Used the corrected `awk`-scoped variant flagged in the plan-known-quirks section:
  ```bash
  diff <(awk '/\$horse-palette:/,/\);/' src/assets/styles/_tokens.scss | grep -oE '#[0-9a-f]{6}') \
       <(grep -oE '#[0-9a-f]{6}' src/features/horses/constants/palette.ts)
  ```
  This bracket-extracts only the `$horse-palette: ( ... );` block from `_tokens.scss` before the `grep -oE` pass, so we compare 20 hex against 20 hex (apples-to-apples). Exits 0 → lockstep proven byte-for-byte.
- **Impact:** Zero functional change to the codebase. Documented here so the plan-checker / verifier in subsequent plans uses the corrected check.
- **Files modified:** None (this is a tooling correction, not a code change).
- **Commit:** N/A (no code change).

### Notes

- No Rule 1 (bug) fixes — both files compiled and tested green on first write.
- No Rule 2 (missing critical functionality) fixes — UI-SPEC + plan together specified everything.
- No Rule 4 (architectural) escalations — purely additive token + constant work.
- No authentication gates — local SCSS/TS only.
- The plan's narrative wobble around `$font-size-md` (calling 14→16 a "one-pixel bump") is cosmetic; the value written matches UI-SPEC verbatim (16px). Not flagged as a deviation since the action / verify / acceptance criteria all use the correct value.

## Issues Encountered

None beyond the pre-flagged plan-known-quirk above. Each task wrote, type-checked, lint-checked, prettier-checked, tested, built, and committed on first attempt.

## User Setup Required

None — entirely SCSS, TypeScript, and vitest spec files. No new dependencies (Phase 2 stays at 2 runtime deps: `vue` + `vuex`).

## Next Plan Readiness

- **Plan 02-02** can consume `$header-height`, `$col-*-width`, `$col-min-center`, `$app-min-width`, `$row-height`, `$button-height-md`, the colour state palette, and the `@mixin respect-reduced-motion` to build `<AppShell>`, `<AppHeader>`, `<AppButton>`, `<TrackPlaceholder>`, `<SidePanelsPlaceholder>` without inventing any new tokens.
- **Plan 02-03** (horse store seeding) can `import { HORSE_COLORS, HORSE_NAMES } from '@/features/horses/constants/...'` and pair them by index — both tuples are length-locked to 20 by the vitest guard.
- **Plan 02-04** (HorseList components) can `import { HORSE_COLORS }` for the swatch palette and reuse `$horse-palette` SCSS for any non-component CSS.
- **No blockers** for the rest of Phase 2. STATE-03 guard remains green; FOUND-03 regression remains green; Phase 1 verification matrix remains green.

## Gate Evidence

```
$ pnpm lint                                              → exit 0
$ pnpm exec prettier --check src/                        → exit 0
$ pnpm lint:store                                        → exit 0 (STATE-03 OK)
$ pnpm type-check                                        → exit 0 (vue-tsc --build)
$ pnpm test:unit                                         → exit 0 (Tests 7 passed in 2 files)
$ pnpm build                                             → exit 0 (34 modules; CSS 0.53 kB)
$ grep -q '#f7f8fa' dist/assets/*.css                    → exit 0 (FOUND-03 still holds)
$ grep -c '^\$' src/assets/styles/_tokens.scss           → 55  (≥ 40 gate)
$ grep -c "^  '#" src/features/horses/constants/palette.ts → 20
$ grep -c "^  '"  src/features/horses/constants/names.ts   → 20
$ diff <(awk '/\$horse-palette:/,/\);/' src/assets/styles/_tokens.scss | grep -oE '#[0-9a-f]{6}') \
       <(grep -oE '#[0-9a-f]{6}' src/features/horses/constants/palette.ts) → exit 0 (lockstep)
```

## Vitest Output Snippet (Task 2 GREEN)

```
 RUN  v4.1.5 /Users/ivankorobcuk/Projects/HorseRacing

 ✓ src/store/store.spec.ts (1 test)
 ✓ src/features/horses/constants/palette.spec.ts (6 tests)

 Test Files  2 passed (2)
      Tests  7 passed (7)
   Start at  20:18:07
   Duration  610ms
```

## Self-Check

Files created (spot check):

- FOUND: src/features/horses/constants/palette.ts
- FOUND: src/features/horses/constants/names.ts
- FOUND: src/features/horses/constants/palette.spec.ts
- FOUND: .planning/phases/02-horse-roster-app-shell/02-01-SUMMARY.md

Files modified:

- FOUND: src/assets/styles/_tokens.scss (now 55 SCSS vars + horse-palette list + mixin; prettier-clean)

Commits (verified via git log):

- FOUND: 6b89b5d (Task 1 — feat: expand _tokens.scss)
- FOUND: 024cd5d (Task 2 — feat: add HORSE_COLORS + HORSE_NAMES + spec)

Absent:

- FOUND: no committed files outside the plan's `files_modified` list
- FOUND: no `@use`/`@import` in `_tokens.scss` (additionalData recursion-safe)
- FOUND: no stub patterns (TODO/FIXME/placeholder/coming soon/not available) in any new file

## Self-Check: PASSED

---

_Phase: 02-horse-roster-app-shell_
_Plan: 01_
_Completed: 2026-04-26_
