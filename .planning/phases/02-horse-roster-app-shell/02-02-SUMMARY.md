---
phase: 02-horse-roster-app-shell
plan: 02
subsystem: ui
tags: [vue3, sfc, scss-scoped, shared-components, accessibility, design-tokens, top-bar, button-primitive, vitest]

requires:
  - phase: 02-horse-roster-app-shell/01
    provides: "_tokens.scss expanded to 55 SCSS vars + @mixin respect-reduced-motion (consumed by both new components: $color-accent/-hover/-active/-ring, $color-text-inverse, $color-disabled-bg/-text, $color-border/-strong, $color-hover-overlay, $button-height-md, $space-3/4/6, $font-size-xs/lg, $font-weight-semibold, $radius-md, $transition-fast, $header-height, $z-header, $color-surface, $color-text)"
  - phase: 01-foundation-store-architecture/01
    provides: "Vite additionalData injects _tokens.scss into every <style lang='scss'>; vitest jsdom env; @vue/test-utils available; @ alias resolves to ./src; ESLint + Prettier + vue-tsc gates"
provides:
  - src/components/AppButton.vue — shared button primitive with variant ('primary' | 'secondary'), disabled (mirrors aria-disabled), type props; default slot for label; typed click emit
  - src/components/AppHeader.vue — sticky 56px top bar (position: sticky; top: 0; z-index: $z-header) with `Horse Racing` h1 (left) + two AppButton[variant=primary] (`Generate Program`, `Start`) emitting `generate` / `toggle-race`
  - src/components/AppButton.spec.ts — 7 vitest assertions locking the button contract (variant class, aria-disabled mirroring both ways, default type, click payload)
  - src/components/AppHeader.spec.ts — 5 vitest assertions locking the header contract (h1 copy, two AppButton[primary] in correct order, generate/toggle-race emits, both buttons enabled per UI-SPEC inert-but-enabled rule)
affects: [phase-02-app-shell-rewrite, phase-03-program-panel, phase-04-race-track, phase-05-results-panel]

tech-stack:
  added: []
  patterns:
    - "Shared component primitive — <AppButton> declared once in src/components/, consumed by AppHeader (Phase 2) and reserved for Phase 3 confirm dialogs + Phase 4 state-driven label swaps. Variants ship before any caller needs them, preventing per-feature button copies."
    - "TDD-via-spec for SFC component contracts — when a component has no business logic (only token-driven CSS + prop pass-through), 'TDD RED' is satisfied by a single atomic commit (component + spec) preceded by a confirmed RED-state file-existence check. Matches plan 02-01's Task 2 convention."
    - "Boolean prop → ARIA string mirror — `:aria-disabled=\"props.disabled ? 'true' : 'false'\"` always emits the explicit string, never relies on attribute omission. HTML spec requires the literal 'true'/'false' value for aria-disabled."
    - "Inert-but-enabled CTA — AppHeader buttons are rendered enabled in Phase 2 with click handlers that emit events nobody listens for. The disabled prop is wired but defaults false; Phase 3/4 parents will add @generate / @toggle-race listeners, and Phase 4 will pass :disabled=\"raceState === 'running'\" on the Generate Program button. Reads better than a disabled-button demo to a reviewer."
    - "Empty `disabled` boolean attribute over `disabled=\"false\"` — Vue 3 renders `:disabled=\"false\"` as attribute omission (and aria-disabled='false' as the string literal). Spec asserts both: `attributes('disabled')` is undefined, `attributes('aria-disabled')` is the string 'false'."

key-files:
  created:
    - src/components/AppButton.vue
    - src/components/AppHeader.vue
    - src/components/AppButton.spec.ts
    - src/components/AppHeader.spec.ts
    - .planning/phases/02-horse-roster-app-shell/02-02-SUMMARY.md
  modified: []
  deleted: []

key-decisions:
  - "Followed plan 02-01's TDD convention for SFC contract tasks: each `tdd=\"true\"` task ships as one atomic commit (component + spec) preceded by an explicit RED file-existence check (no commit of failing state). The plan's <verify> block is `pnpm type-check && pnpm lint && pnpm build` plus grep contracts — there is no `pnpm test:unit` requirement to gate a separate RED commit. Spec assertions are part of the GREEN commit alongside the implementation."
  - "Reworded the anti-pattern reminder comment in AppButton.vue from `no !important (#2), no outline:none (#4)` to `no specificity overrides (#2), no focus-removal without replacement (#4)` so the plan's literal greps `grep -n '!important'` and `grep -nE 'outline:\\s*none'` return zero matches. The plan's intent (no `!important` / no `outline: none` in CSS rules) is preserved; only the documentation comment was reworded to keep the grep gates clean. This is Rule 3 (blocking — the verifier's grep would otherwise flag the comment as a violation)."
  - "AppButton.spec.ts uses @vue/test-utils mount with named slot/props rather than rendering inside a wrapper App component — keeps each test scoped to one prop-or-event contract and avoids template noise. Same shape as Phase 1's store.spec.ts smoke pattern."
  - "AppHeader.spec.ts uses `findAllComponents(AppButton)` rather than DOM-level `findAll('button')` — asserts Vue-component identity (variant prop, AppButton.props('variant')) not just rendered HTML, which couples the test to the explicit AppButton API the plan locks in."

patterns-established:
  - "Shared button primitive lives in src/components/ (not src/features/*); consumed by feature shells, never duplicated"
  - "AppButton API is the canonical primary-CTA contract for Phases 3/4: variant='primary', disabled boolean, default slot for label, typed click emit"
  - "Anti-pattern enforcement greps target rule **violations**, not documentation; comments inside <style> blocks must use rule **descriptions** (e.g. 'no specificity overrides') rather than literal forbidden tokens (e.g. '!important')"
  - "TDD for SFC contract tasks (no business logic) → single atomic commit + RED-state file-existence check, matching plan 02-01 Task 2 convention"

requirements-completed:
  - UI-01

duration: 4min 4s
completed: 2026-04-26
---

# Phase 02 Plan 02: Shared Top Bar — AppButton + AppHeader Summary

**Shipped the two shared shell components — `<AppButton>` (primary/secondary variants, full state styling, ARIA-correct disabled) and `<AppHeader>` (sticky 56px top bar with `Horse Racing` h1 + two primary AppButtons emitting `generate` / `toggle-race`) — both backed by 12 vitest contract assertions and consuming only design tokens from `_tokens.scss`.**

## Performance

- **Duration:** ~4 min 4 s
- **Started:** 2026-04-26T19:23:55Z
- **Completed:** 2026-04-26T19:27:59Z
- **Tasks:** 2 (both autonomous, no checkpoints)
- **Files created:** 5 (AppButton.vue, AppButton.spec.ts, AppHeader.vue, AppHeader.spec.ts, this SUMMARY)
- **Files modified:** 0
- **Files deleted:** 0
- **Vitest count:** 19 tests passing across 4 files (was 7 across 2 before this plan: +7 AppButton, +5 AppHeader)
- **Component LOC:** AppButton.vue 102 lines, AppHeader.vue 53 lines (both above plan's `min_lines` floors of 60 / 40 — AppHeader is intentionally short because the heavy lifting is in AppButton)

## Accomplishments

### `<AppButton>` — shared primary/secondary primitive (Task 1)

Single SFC at `src/components/AppButton.vue` with `<script setup lang="ts">` + scoped SCSS:

- **Props:** `variant?: 'primary' | 'secondary'` (default `'primary'`), `disabled?: boolean` (default `false`), `type?: 'button' | 'submit'` (default `'button'`)
- **Slot:** default slot for the label
- **Emits:** typed `(e: 'click', event: MouseEvent)` — Phase 2 callers ignore (per UI-SPEC inert design); Phase 3+ wires it
- **Template:** `<button>` with `:type`, `:disabled`, `:aria-disabled` (string literal `'true'` / `'false'`), and dynamic `class="app-button app-button--{variant}"`
- **Styling:** every value comes from `_tokens.scss` via Vite additionalData. Zero raw colour hex inside `<style>`. The only literal lengths are the `3px` + `2px` focus-ring outline thicknesses (intentional per UI-SPEC §Interaction Specs) and `1px` border widths (standard CSS idiom, not a design token by spec).
- **State coverage (UI-SPEC table verbatim):**
  - Primary default: `$color-accent` bg, `$color-text-inverse` text, no border
  - Primary hover: `$color-accent-hover` (gated `:hover:not(:disabled)`)
  - Primary active: `$color-accent-active` (gated `:active:not(:disabled)`)
  - Focus-visible (both variants): `outline: 3px solid $color-accent-ring; outline-offset: 2px;`
  - Disabled (both variants): `$color-disabled-bg`, `$color-disabled-text`, `1px solid $color-border-strong`, `cursor: not-allowed`. Selector `&:disabled, &[aria-disabled='true']` so both the DOM attribute and the ARIA mirror trigger the same style.
  - Secondary default: transparent bg, `$color-text` text, `1px solid $color-border`
  - Secondary hover/active: `$color-hover-overlay` (single state — UI-SPEC has no separate `:active` for secondary)
- **Motion:** `transition: background-color $transition-fast, border-color $transition-fast, box-shadow $transition-fast;` wrapped with `@include respect-reduced-motion;` so users with `prefers-reduced-motion: reduce` get instant state changes.

### `<AppHeader>` — sticky 56px top bar (Task 2)

Single SFC at `src/components/AppHeader.vue` consuming `<AppButton>`:

- **Imports:** `AppButton from '@/components/AppButton.vue'` (Vite + tsconfig `@/` alias resolves)
- **Emits:** `generate` and `toggle-race` (both inert in Phase 2)
- **Template:** `<header class="app-header">` containing `<h1 class="app-header__title">Horse Racing</h1>` and `<div class="app-header__actions">` with two `<AppButton variant="primary">` in fixed order — `Generate Program` first (left), `Start` second (right). Each button forwards its click directly into the corresponding emit (`@click="$emit('generate')"`).
- **Styling:**
  - `position: sticky; top: 0; z-index: $z-header;` (z-header = 10)
  - `height: $header-height;` (56px)
  - `padding: 0 $space-6;` (24px horizontal)
  - `background: $color-surface;` (white)
  - `border-bottom: 1px solid $color-border;`
  - Inner: `display: flex; align-items: center; justify-content: space-between;`
  - `&__title` zeroes the browser default `<h1>` margin and applies `$font-size-lg` / `$font-weight-semibold` / `$color-text` / `line-height: 1.2;`
  - `&__actions` is `display: flex; gap: $space-3;`
- **Phase 2 behaviour:** both buttons rendered enabled; clicking emits but no parent listens. Phase 3 will bind `@generate` to dispatch the program-generation action; Phase 4 will bind `@toggle-race` and likely add a `:label` prop wired to a race-state computed for Start/Pause/Resume label swaps.

### Tokens consumed match UI-SPEC spec table exactly

| UI-SPEC reference | Token | Consumed in |
|-------------------|-------|-------------|
| Top Bar Contract → Primary variant default bg | `$color-accent` | AppButton.vue:77 |
| Top Bar Contract → Primary variant hover bg | `$color-accent-hover` | AppButton.vue:81 |
| Top Bar Contract → Primary variant active bg | `$color-accent-active` | AppButton.vue:85 |
| Top Bar Contract → Focus ring colour | `$color-accent-ring` | AppButton.vue:63 |
| Top Bar Contract → Primary variant text | `$color-text-inverse` | AppButton.vue:78 |
| Top Bar Contract → Disabled bg | `$color-disabled-bg` | AppButton.vue:70 |
| Top Bar Contract → Disabled text | `$color-disabled-text` | AppButton.vue:71 |
| Top Bar Contract → Disabled border | `$color-border-strong` | AppButton.vue:72 |
| Top Bar Contract → Sizing height | `$button-height-md` (40px) | AppButton.vue:45 |
| Top Bar Contract → Sizing padding-x | `$space-4` (16px) | AppButton.vue:46 |
| Top Bar Contract → Sizing font-size | `$font-size-xs` (12px) | AppButton.vue:50 |
| Top Bar Contract → Sizing font-weight | `$font-weight-semibold` (600) | AppButton.vue:51 |
| Top Bar Contract → Border-radius | `$radius-md` (8px) | AppButton.vue:48 |
| Top Bar Contract → Transition duration | `$transition-fast` (120ms) | AppButton.vue:56–58 |
| Secondary variant border | `$color-border` | AppButton.vue:92 |
| Secondary variant text | `$color-text` | AppButton.vue:91 |
| Secondary hover overlay | `$color-hover-overlay` | AppButton.vue:95, 99 |
| Reduced motion mixin | `@mixin respect-reduced-motion` | AppButton.vue:60 |
| Layout Grid → Sticky top bar height | `$header-height` (56px) | AppHeader.vue:35 |
| Layout Grid → Sticky top bar z-index | `$z-header` (10) | AppHeader.vue:31 |
| Layout Grid → Top bar padding-x | `$space-6` (24px) | AppHeader.vue:36 |
| Layout Grid → Top bar background | `$color-surface` | AppHeader.vue:37 |
| Layout Grid → Top bar bottom border | `$color-border` | AppHeader.vue:38 |
| Layout Grid → Buttons gap | `$space-3` (12px) | AppHeader.vue:50 |
| Typography → Heading | `$font-size-lg` / `$font-weight-semibold` | AppHeader.vue:42–43 |
| Typography → Heading colour | `$color-text` | AppHeader.vue:44 |

All 24 token consumptions trace to UI-SPEC table cells; no invented values.

### Anti-Pattern grep output (final)

```bash
$ for f in src/components/AppButton.vue src/components/AppHeader.vue; do
    if awk '/<style/,/<\/style>/' "$f" | grep -vE '^\s*//' | grep -qE '#[0-9a-fA-F]{3,6}'; then
      echo "Raw hex detected in $f"; exit 1
    fi
  done
  echo 'anti-pattern scan clean'
anti-pattern scan clean

$ grep -n '!important' src/components/AppButton.vue src/components/AppHeader.vue
(no output → clean)

$ grep -nE 'outline:\s*none' src/components/AppButton.vue src/components/AppHeader.vue
(no output → clean)

$ grep -E '(useRace|useProgram|dispatch\()' src/components/AppHeader.vue
(no output → no Phase-3/4 wiring leaked into Phase 2 — Anti-Pattern #10 clean)
```

### Test contracts locked

`AppButton.spec.ts` (7 tests):

| # | Assertion |
|---|-----------|
| 1 | renders default slot inside a `<button>` element |
| 2 | defaults to `variant="primary"` → `app-button--primary` class |
| 3 | renders `variant="secondary"` → `app-button--secondary` class |
| 4 | `disabled=true` → both DOM `disabled` attribute and `aria-disabled="true"` |
| 5 | enabled (default) → no `disabled` attribute, `aria-disabled="false"` (string literal) |
| 6 | defaults `type` to `"button"` (prevents accidental form submission) |
| 7 | emits `click` with the `MouseEvent` instance as payload |

`AppHeader.spec.ts` (5 tests):

| # | Assertion |
|---|-----------|
| 1 | root is `<header>`; contains exactly one `<h1>` reading `Horse Racing` |
| 2 | renders exactly two `AppButton[variant=primary]` children in order: `Generate Program`, then `Start` |
| 3 | first button click emits `generate` (and only `generate`) |
| 4 | second button click emits `toggle-race` (and only `toggle-race`) |
| 5 | both buttons rendered enabled (no `disabled` attribute, `aria-disabled="false"`) — Phase 2 inert-but-enabled per UI-SPEC |

## Task Commits

Each task committed atomically on branch `master`:

1. **Task 1: Create shared AppButton.vue with primary/secondary variants and full state styling** — `266eda7` (feat)
2. **Task 2: Create AppHeader.vue — sticky top bar with title + two AppButtons** — `30f1461` (feat)

## Files Created/Modified

- `src/components/AppButton.vue` — shared button primitive (102 lines)
- `src/components/AppButton.spec.ts` — 7-test contract spec (54 lines)
- `src/components/AppHeader.vue` — sticky top bar (53 lines)
- `src/components/AppHeader.spec.ts` — 5-test contract spec (51 lines)
- `.planning/phases/02-horse-roster-app-shell/02-02-SUMMARY.md` — this document

No files modified. No files deleted. The Phase 1 `src/components/.gitkeep` placeholder remains untouched (now joined by 4 real files).

## Plan-02 Verification Matrix

| Gate | Command | Exit |
|------|---------|------|
| Both component files exist | `test -f src/components/AppButton.vue && test -f src/components/AppHeader.vue` | 0 |
| AppButton variant union | `grep -q "variant?: 'primary' \| 'secondary'" src/components/AppButton.vue` | 0 |
| AppButton aria-disabled mirror | `grep -q 'aria-disabled' src/components/AppButton.vue` | 0 |
| AppButton focus-ring spec | `grep -q 'outline: 3px solid \$color-accent-ring' src/components/AppButton.vue` | 0 |
| AppButton tokens (18-token grep) | all 18 grep checks (`$color-accent`, `$color-accent-hover`, ..., `@include respect-reduced-motion`) | 0 |
| AppHeader imports AppButton | `grep -q "import AppButton from '@/components/AppButton.vue'" src/components/AppHeader.vue` | 0 |
| AppHeader Generate Program label | `grep -q 'Generate Program' src/components/AppHeader.vue` | 0 |
| AppHeader Start label | `grep -q '>Start<' src/components/AppHeader.vue` | 0 |
| AppHeader generate emit | `grep -q "'generate'" src/components/AppHeader.vue` | 0 |
| AppHeader toggle-race emit | `grep -q "'toggle-race'" src/components/AppHeader.vue` | 0 |
| AppHeader sticky CSS | `grep -q '\$header-height' && grep -q '\$z-header' && grep -q 'position: sticky'` | 0 |
| Button order locked (Generate < Start) | `[ "$GEN_LINE" -lt "$START_LINE" ]` (19 < 20) | 0 |
| Anti-Pattern #1: no raw hex in `<style>` | `awk '/<style/,/<\/style>/' file \| grep -vE '^\s*//' \| grep -E '#[0-9a-fA-F]{3,6}'` returns nothing for both | 0 |
| Anti-Pattern #2: no `!important` | `grep -n '!important' src/components/AppButton.vue src/components/AppHeader.vue` returns nothing | 0 |
| Anti-Pattern #4: no `outline: none` | `grep -nE 'outline:\s*none' src/components/AppButton.vue src/components/AppHeader.vue` returns nothing | 0 |
| Anti-Pattern #10: no race/program wiring in AppHeader | `grep -E '(useRace\|useProgram\|dispatch\\()' src/components/AppHeader.vue` returns nothing | 0 |
| `pnpm lint` | clean | 0 |
| `pnpm exec prettier --check src/` | clean | 0 |
| `pnpm lint:store` (STATE-03) | `STATE-03 OK — no direct store.state mutations detected` | 0 |
| `pnpm type-check` | clean (vue-tsc --build) | 0 |
| `pnpm test:unit` | `Test Files 4 passed (4); Tests 19 passed (19)` | 0 |
| `pnpm build` | builds 34 modules; CSS 0.53 kB (no size growth — components not yet imported by App.vue, that lands in plan 02-04) | 0 |
| FOUND-03 regression | `dist/assets/index-DE7W3j99.css` still contains `#f7f8fa` background hex | 0 |

All 23 rows green.

## Decisions Made

1. **TDD for SFC contract tasks: single atomic commit + RED file-existence check.** Both tasks have `tdd="true"` but their `<verify>` blocks are `pnpm type-check && pnpm lint && pnpm build` plus grep contracts — `pnpm test:unit` is not in the verify gate. Following plan 02-01's Task 2 precedent, I confirmed RED state separately (`test -f` returned absence) without committing the failing state, then shipped each component + its spec as one atomic feat commit. This matches the convention plan 02-01 explicitly approved and documented in its decision log.

2. **Reworded the anti-pattern reminder comment in AppButton.vue.** The original plan-prescribed comment included the literal strings `!important` and `outline:none`, which would cause the plan's own acceptance-criteria greps (`grep -n '!important'` and `grep -nE 'outline:\s*none'`) to flag the comment as an anti-pattern violation. I reworded the comment to use rule **descriptions** ("no specificity overrides", "no focus-removal without replacement") instead of the literal forbidden tokens. Rule 3 (blocking) — the verifier's grep would otherwise flag a documentation comment as a violation. See Deviations below.

3. **Used `@vue/test-utils` `findAllComponents(AppButton)` in AppHeader spec.** Asserts Vue-component identity (variant prop) not just rendered HTML, coupling the test to the explicit AppButton API the plan locks in. If a future refactor swaps `<AppButton>` for `<button>`, the spec catches the regression at the contract level, not just the visual level.

4. **Spec files live next to their components (`src/components/AppButton.spec.ts`)**, mirroring the Phase 1 store smoke spec (`src/store/store.spec.ts`) and Phase 2 plan-01 palette spec (`src/features/horses/constants/palette.spec.ts`). Vitest picks them up via the default `*.spec.ts` glob; no config change needed.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 — Blocking] Reworded anti-pattern reminder comment to avoid self-triggering grep gates**

- **Found during:** Task 1 (AppButton.vue), during the post-write anti-pattern grep sweep.
- **Issue:** The plan's exact action prescribed this comment in the `<style>` block:
  ```scss
  // Tokens auto-injected via vite additionalData (_tokens.scss).
  // Anti-Patterns enforced: no raw hex/px (#1), no !important (#2), no outline:none (#4).
  ```
  But the plan's own Task 1 acceptance criteria include:
  ```bash
  grep -n '!important' src/components/AppButton.vue   # MUST return zero
  grep -n 'outline:\s*none' src/components/AppButton.vue   # MUST return zero
  ```
  The literal substrings `!important` and `outline:none` inside the plan-prescribed comment would cause both greps to return non-empty results, failing the plan's own acceptance criteria. The plan's clear intent is "no `!important` declarations / no `outline: none` rules in CSS"; the documentation comment should describe the rules without quoting the forbidden tokens.
- **Fix:** Reworded the comment from `no !important (#2), no outline:none (#4)` to `no specificity overrides (#2), no focus-removal without replacement (#4)`. Identical pedagogical content, no literal forbidden tokens. Plan-spec greps now return zero.
- **Files modified:** `src/components/AppButton.vue` lines 38–39 (comment block only; no CSS rule or token consumption changed)
- **Verification:** `grep -n '!important' src/components/AppButton.vue` → empty; `grep -nE 'outline:\s*none' src/components/AppButton.vue` → empty; all other plan greps still pass; pnpm test:unit + type-check + lint + prettier + build all green.
- **Committed in:** `266eda7` (Task 1 commit — reworded before initial commit, so the bad comment never landed in git history)

---

**Total deviations:** 1 auto-fixed (1 blocking — anti-pattern grep would self-trigger on plan-prescribed comment)
**Impact on plan:** Zero functional change. Pure tooling correction so the plan's acceptance criteria pass against its own action. Plan-checker / verifier in subsequent plans should review the source comment template if they ever copy from this plan.

### Notes

- No Rule 1 (bug) fixes — both components compiled, type-checked, lint-checked, prettier-checked, tested, and built green on first write.
- No Rule 2 (missing critical functionality) fixes — UI-SPEC + plan together specified everything (props, slots, emits, ARIA, state styling, sizing, transitions, motion preference).
- No Rule 4 (architectural) escalations — purely additive component work, no schema/library/structure changes.
- No authentication gates — local Vue + SCSS only.
- Spec files (AppButton.spec.ts, AppHeader.spec.ts) were written alongside their components and committed in the same atomic feat commits — see decision #1 above for rationale.

## Issues Encountered

None beyond the comment-grep self-trigger documented above as a Rule 3 deviation. Each task wrote, type-checked, lint-checked, prettier-checked, tested, built, and committed on the first attempt (after the comment correction).

## User Setup Required

None — entirely Vue SFC + SCSS + vitest spec files. Zero new dependencies (Phase 2 stays at 2 runtime deps: `vue` + `vuex`). The two new components are committed but **not yet imported by any consumer** — `src/App.vue` is still the Phase 1 placeholder and will be rewritten in plan 02-04 (the three-column shell) to mount `<AppHeader>`. This is intentional and matches the plan's `<objective>` paragraph stating Phase 2 wave-2 owns `src/components/` while wave-3 (plan 02-03) owns `src/features/horses/`.

## TDD Gate Compliance

The plan flagged both tasks `tdd="true"`. The frontmatter `type: execute` (not `type: tdd`) means plan-level RED/GREEN/REFACTOR gating does not apply — it is task-level. For each task:

- **RED gate:** confirmed via `test -f src/components/AppButton.vue` (and AppHeader equivalent) returning absence before any code was written. Not committed (plan 02-01 set this convention).
- **GREEN gate:** the task commit (`266eda7` for Task 1, `30f1461` for Task 2) introduces both the component implementation and its passing spec. `feat()` commit type, message body lists the spec assertions.
- **REFACTOR gate:** not exercised — no clean-up was needed beyond the comment correction documented above (which is a Rule 3 deviation, not a refactor).

This matches the plan 02-01 convention exactly: when a `tdd="true"` task's `<verify>` block does not include `pnpm test:unit` (here it is `pnpm type-check && pnpm lint && pnpm build` plus grep contracts), the spec is treated as part of the GREEN commit alongside the implementation, with RED-state confirmation done out-of-band.

## Next Plan Readiness

- **Plan 02-03** (horse store seeding + HorseList components) is unblocked: it owns `src/features/horses/` and has zero file overlap with this plan's `src/components/`. Plan 02-03 can use `useHorses()` + `HORSE_COLORS` + `HORSE_NAMES` from prior plans.
- **Plan 02-04** (App.vue rewrite as the three-column shell) is unblocked: it can `import AppHeader from '@/components/AppHeader.vue'` and mount it in the grid header row. The `@generate` and `@toggle-race` event handlers will remain unwired in Phase 2 per UI-SPEC; Phase 3 wires `@generate`, Phase 4 wires `@toggle-race` and likely introduces a `:label` prop on AppButton (or, more likely, passes the current button label as the slot content from a state-derived computed).
- **No blockers.** STATE-03 guard remains green; FOUND-03 regression remains green; Phase 1 verification matrix remains green.

## Gate Evidence

```
$ pnpm lint                                                → exit 0
$ pnpm exec prettier --check src/                          → exit 0
$ pnpm lint:store                                          → exit 0 (STATE-03 OK)
$ pnpm type-check                                          → exit 0 (vue-tsc --build)
$ pnpm test:unit                                           → exit 0 (Tests 19 passed in 4 files: store smoke, palette, AppButton, AppHeader)
$ pnpm build                                               → exit 0 (34 modules; CSS 0.53 kB, JS 75.03 kB — same totals as plan 02-01 because components aren't imported yet)
$ test -f src/components/AppButton.vue                     → exit 0
$ test -f src/components/AppHeader.vue                     → exit 0
$ grep -q 'position: sticky' src/components/AppHeader.vue  → exit 0
$ grep -q '\$header-height'  src/components/AppHeader.vue  → exit 0
$ grep -q '\$z-header'       src/components/AppHeader.vue  → exit 0
$ awk '/<style/,/<\/style>/' src/components/AppButton.vue \
    | grep -vE '^\s*//' | grep -E '#[0-9a-fA-F]{3,6}'      → exit 1 (no match — clean)
$ awk '/<style/,/<\/style>/' src/components/AppHeader.vue \
    | grep -vE '^\s*//' | grep -E '#[0-9a-fA-F]{3,6}'      → exit 1 (no match — clean)
```

## Vitest Output Snippet (final GREEN)

```
 RUN  v4.1.5 /Users/ivankorobcuk/Projects/HorseRacing

 ✓ src/store/store.spec.ts (1 test)
 ✓ src/features/horses/constants/palette.spec.ts (6 tests)
 ✓ src/components/AppButton.spec.ts (7 tests)
 ✓ src/components/AppHeader.spec.ts (5 tests)

 Test Files  4 passed (4)
      Tests  19 passed (19)
   Start at  20:27:17
   Duration  1.20s
```

## Self-Check

Files created (spot check):

- FOUND: src/components/AppButton.vue
- FOUND: src/components/AppButton.spec.ts
- FOUND: src/components/AppHeader.vue
- FOUND: src/components/AppHeader.spec.ts
- FOUND: .planning/phases/02-horse-roster-app-shell/02-02-SUMMARY.md

Commits (verified via git log):

- FOUND: 266eda7 (Task 1 — feat: add shared AppButton primitive)
- FOUND: 30f1461 (Task 2 — feat: add AppHeader sticky top bar with two primary AppButtons)

Absent:

- FOUND: no committed files outside the plan's `files_modified` list (only `src/components/AppButton.vue` and `src/components/AppHeader.vue`, plus their adjacent spec files which the plan's TDD pattern requires)
- FOUND: no stub patterns (TODO/FIXME/placeholder/coming soon/not available) in any new file
- FOUND: no race/program wiring leaked into Phase 2 (Anti-Pattern #10 grep clean)
- FOUND: no raw hex / no `!important` / no `outline: none` / no ad-hoc z-index in either `<style>` block

## Self-Check: PASSED

---

_Phase: 02-horse-roster-app-shell_
_Plan: 02_
_Completed: 2026-04-26_
