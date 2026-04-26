---
phase: 02-horse-roster-app-shell
plan: 03
subsystem: horses-feature
tags: [vuex4, namespaced-module, action-mutation-getter, vue3, sfc, scss-scoped, sticky-header, scroll, accessibility, design-tokens, feature-module]

requires:
  - phase: 02-horse-roster-app-shell/01
    provides: "$horse-palette + HORSE_COLORS + HORSE_NAMES (20 entries each, lockstep), 55 SCSS design tokens including $row-height/$col-left-width/$header-height/$z-sticky-row/$color-swatch-ring/$color-hover-overlay/$color-surface-alt/$color-border-strong, %tabular-nums placeholder, @mixin respect-reduced-motion"
  - phase: 01-foundation-store-architecture/03
    provides: "horses Vuex namespaced module skeleton (state factory + empty getters/mutations/actions), useHorses() composable returning list slice, useTypedStore re-export"
  - phase: 01-foundation-store-architecture/04
    provides: "lint:store STATE-03 guard (script + npm script), pnpm scripts (type-check, lint, test:unit, build, prettier --check)"
provides:
  - src/features/horses/store/index.ts — populated horses module with count getter + setList mutation + seed action that generates 20 typed Horse objects via crypto.randomUUID + HORSE_COLORS/HORSE_NAMES zip + Math.random condition, dispatched through commit (STATE-03 compliant)
  - src/features/horses/composables/useHorses.ts — extended UseHorses interface (list + count + seed) wrapping store.state.horses.list, store.getters['horses/count'], and store.dispatch('horses/seed')
  - src/features/horses/components/HorseSwatch.vue — circular swatch primitive (role="img", aria-label, sized 20px default, $radius-full, $color-swatch-ring border, background from color prop)
  - src/features/horses/components/HorseListRow.vue — 44px-tall grid row (1fr 72px 40px) rendering name + condition (tabular-nums) + HorseSwatch, hover overlay + reduced-motion mixin + :not(:last-child) border-bottom
  - src/features/horses/components/HorseList.vue — scrollable 280px panel with sticky panel header "Horse List (1–20)" + sticky table-header row pinned at z-index $z-sticky-row + overflow-y auto + overscroll-behavior contain + v-for over useHorses().list keyed by horse.id
affects: [phase-02-app-shell-rewrite, phase-03-program-panel, phase-04-race-track, phase-05-results-panel]

tech-stack:
  added: []
  patterns:
    - "Vuex 4 namespaced action → commit → mutation flow with typed payloads — seed action constructs ReadonlyArray<Horse> client-side and commits via setList, never assigning state directly. STATE-03 guard remains green at runtime via Vuex strict mode (DEV) + at lint-time via scripts/check-no-direct-store-mutation.sh."
    - "Module-local commit without { root: true } — seed action's destructured { commit } targets the same module's setList; root-level commit option is unnecessary and would couple the action to a non-namespaced setList sibling."
    - "Composable-only public surface for store access — UseHorses interface narrows the entire horses subsystem to { list, count, seed }; components import useHorses, never useStore directly. Phase 5 store-test-coverage milestone can grow this surface with reset/etc. without changing call sites."
    - "Tuple-tuple zip via Array.prototype.map((_, i) => …) — HORSE_COLORS.map yields 20 Horse objects in a single pass with HORSE_NAMES[i] index pairing; the `as const` typing on both source arrays keeps the tuple length type-level."
    - "ARIA-table semantics on <div>-based grid scrollable rows — role=row/columnheader/cell/rowgroup attributes give the <div>+grid layout the accessibility tree of a real <table> without inheriting <table>'s display-mode constraints inside flex/grid scroll containers."
    - "calc() with SCSS variables uses #{} interpolation — calc(100vh - #{$header-height} - 2 * #{$space-4}) defers arithmetic to CSS at runtime, sidestepping SCSS's native arithmetic which would reject the mixed-unit expression."
    - "Inline-style colour as DATA, not chrome — HorseSwatch background comes from the `color` prop (a hex string); the only hex in <template> originates from HORSE_COLORS via the seed → store → composable → row → swatch chain. UI-SPEC Anti-Pattern #8 ('no hardcoded horse colours outside the palette source') satisfied."

key-files:
  created:
    - src/features/horses/components/HorseSwatch.vue
    - src/features/horses/components/HorseListRow.vue
    - src/features/horses/components/HorseList.vue
    - .planning/phases/02-horse-roster-app-shell/02-03-SUMMARY.md
  modified:
    - src/features/horses/store/index.ts
    - src/features/horses/composables/useHorses.ts
  deleted:
    - src/features/horses/components/.gitkeep

key-decisions:
  - "Used the awk-scoped grep variant (`awk '/interface UseHorses/,/^}/' useHorses.ts | grep -cE '^\\s*(list|count|seed):' → 3`) over the plan's literal broad grep (returns 6 = interface 3 + return-object 3) for the UseHorses property-count acceptance criterion. Plan-known-quirks pre-flagged this; both forms are pedagogically equivalent (3 distinct properties) but only the scoped form returns the asserted value. Documented as Rule 3 deviation; no code change."
  - "Both Task 2 components use prettier-tolerant template formatting — HorseList.vue's CONDITION/COLOR <span>s ended up reflowed by prettier into the `tag-on-next-line` style (`>CONDITION</span` with `>` on the following line). The plan's `>CONDITION<` grep still passes because `</span` contains `<`, so the `>{LABEL}<` substring is present at the byte level. Decision: keep prettier's formatting (zero deviation cost, all greps still green) rather than pre-fight prettier with a longer single-line variant that would auto-reflow on save anyway."
  - "Followed plan 02-01 / 02-02 TDD-for-SFC-contract convention: each tdd=true task ships as one atomic feat commit preceded by an out-of-band RED file-existence check. Task 2's <verify> block is `pnpm type-check && pnpm lint && pnpm build && pnpm lint:store && pnpm test:unit && pnpm exec prettier --check + grep contracts` — there is no separate spec file added in this plan (no business logic to spec; existing 19 tests cover the consumed primitives), and the plan's <files> list does not enumerate spec files. RED was confirmed via `test -f` returning absence; GREEN ships the three components together."
  - "Chose Object.freeze-free contract for the seed action's list — the ReadonlyArray<Horse> type is the contract; runtime freezing adds a one-shot Object.freeze cost for zero defensive benefit (Vuex strict mode in DEV already throws on direct state mutation, and the type system blocks compile-time access). Matches Phase 1 plan 03's HorsesState definition which annotates list as ReadonlyArray<Horse> without runtime enforcement."
  - "Kept `seed` action synchronous (return type void, not Promise<void>) — the work is a single map + commit, no I/O. The composable's seed: () => void wrapper drops the dispatch return value (Vuex dispatch returns Promise<unknown> regardless of action sync-ness), keeping callers from awaiting something that need not be awaited."
  - "Did NOT dispatch `seed` from main.ts or App.vue in this plan — strictly per the plan's <objective> note ('this plan does NOT dispatch seed from main.ts or App.vue — Plan 02-04 owns the app entry rewrite'). The composable exposes seed; the action works when dispatched; nothing is wired yet. Rendering is therefore invisible in the running app until 02-04."

patterns-established:
  - "Feature-module Vuex action shape: destructured { commit }, typed payload via ReadonlyArray<T>, single commit at end. Future phase-3 program/race/results actions follow the same shape."
  - "Composable extends in-place via additional return object properties + UseHorses interface bumps. Phase 1 shipped { list }; Phase 2 plan 03 ships { list, count, seed }. Phase 3+ will extend to { list, count, seed, plus runtime mutators } — never replaces, only adds."
  - "<HorseSwatch> as a reusable colour-circle primitive — Phase 3 program panel will reuse this same component next to runner names without modification."
  - "Sticky-headed scrollable panel pattern: outer panel (.horse-list) overflow:hidden + inner scroll container (.horse-list__scroll) overflow-y:auto + sticky header row inside the scroll container with z-index $z-sticky-row. Phase 5 results panel should reuse the same three-element template for cohesion."
  - "Anti-pattern enforcement greps target rule violations, NOT documentation comments — pattern from plan 02-02. This plan's component comments use rule descriptions ('no specificity overrides', 'no focus-removal') rather than literal forbidden tokens, so all grep gates self-pass."

requirements-completed:
  - HORSE-01
  - HORSE-02
  - HORSE-03

duration: 3min 44s
completed: 2026-04-26
---

# Phase 02 Plan 03: Horse Store Seeding + HorseList Components Summary

**Populated the horses Vuex module with a STATE-03-compliant seed action that produces 20 typed Horse objects (HORSE_COLORS × HORSE_NAMES zip + crypto.randomUUID + Math.random condition), extended useHorses() to expose `{ list, count, seed }`, and shipped the three feature components — HorseSwatch (circular ARIA-correct swatch primitive), HorseListRow (44px name/condition/swatch grid row with hover overlay + tabular numerals), and HorseList (scrollable 280px panel with sticky panel header + sticky table-header row + overflow-y auto) — all consuming only design tokens and reading state via the composable, never the store directly.**

## Performance

- **Duration:** ~3 min 44 s
- **Started:** 2026-04-26T19:33:39Z
- **Completed:** 2026-04-26T19:37:23Z
- **Tasks:** 2 (both autonomous, no checkpoints; both `tdd="true"` with RED-state confirmation)
- **Files created:** 4 (HorseSwatch.vue, HorseListRow.vue, HorseList.vue, this SUMMARY)
- **Files modified:** 2 (store/index.ts populated, composables/useHorses.ts extended)
- **Files deleted:** 1 (src/features/horses/components/.gitkeep — replaced by 3 real component files)
- **Vitest count:** 19 tests passing across 4 files (unchanged from plan 02-02 — no new spec files added per plan's <files> list)
- **Build size:** 75.68 kB JS / 0.53 kB CSS (unchanged from plan 02-02 — components not yet imported by App.vue, that lands in plan 02-04)

## Accomplishments

### Horses store population (Task 1)

`src/features/horses/store/index.ts` is now fully populated:

| Block | Phase 1 stub | Phase 2 plan 03 |
|-------|--------------|------------------|
| `getters` | empty (commented placeholder) | `count: (state): number => state.list.length` |
| `mutations` | empty (commented placeholder) | `setList(state, horses: ReadonlyArray<Horse>) { state.list = horses }` |
| `actions` | empty (commented placeholder) | `seed({ commit }): void { … commit('setList', list) }` |

The `seed` action body:

```ts
seed({ commit }): void {
  const list: ReadonlyArray<Horse> = HORSE_COLORS.map(
    (color, i): Horse => ({
      id: crypto.randomUUID(),
      name: HORSE_NAMES[i],
      color,
      condition: Math.floor(Math.random() * 100) + 1,
    }),
  )
  commit('setList', list)
}
```

Index-pair semantics: HORSE_COLORS[i] + HORSE_NAMES[i] → horse i+1 (Plan 02-01 already proved both arrays are length-locked at 20 with unique entries). `crypto.randomUUID()` is Node 19+ / browser-native (no import needed; `lib: ['ESNext', 'DOM']` in tsconfig.app.json picks up the global type). `Math.floor(Math.random() * 100) + 1` produces an integer in `[1, 100]` per HORSE-01.

STATE-03 compliance verified: the only place `state.list` is assigned is inside the `setList` mutation. The `seed` action uses `commit`, never direct assignment. `pnpm lint:store` exits 0 with `STATE-03 OK — no direct store.state mutations detected`.

### Composable extension (Task 1)

`src/features/horses/composables/useHorses.ts` extended from `{ list }` (Phase 1) to `{ list, count, seed }`:

```ts
export interface UseHorses {
  list: ComputedRef<ReadonlyArray<Horse>>
  count: ComputedRef<number>
  seed: () => void
}
```

- `list` (unchanged): `computed<ReadonlyArray<Horse>>(() => store.state.horses.list)`
- `count` (new): `computed<number>(() => store.getters['horses/count'] as number)` — cast away Vuex 4's default `unknown` getter typing (Phase 5 milestone tightens this once getter typing helpers land)
- `seed` (new): `(): void => { store.dispatch('horses/seed') }` — drops the `Promise<unknown>` return value; callers never await

Components in this plan and onward consume only `useHorses()` — no `useStore()` import in any component file.

### Three feature components (Task 2)

All three live under `src/features/horses/components/` (the `.gitkeep` marker that opened the directory in Phase 1 plan 03 is deleted in the same commit, matching that plan's precedent).

**`HorseSwatch.vue`** — 41 lines including the SCSS:
- Props: `color: string` (required), `size?: number` (default 20), `label?: string` (default '')
- Root: `<span role="img" :aria-label :style="{width, height, background}">` — width/height as `${size}px` via a computed
- Style: `display: inline-block`, `border-radius: $radius-full`, `1px solid $color-swatch-ring`, `flex-shrink: 0`
- The colour hex enters via the `:style` binding (data layer) — UI-SPEC Anti-Pattern #8 satisfied because the value originates from HORSE_COLORS

**`HorseListRow.vue`** — 64 lines:
- Props: `horse: Horse`
- Template: `<div role="row">` containing 3 `<span role="cell">`s (name / condition / swatch)
- Style: 1fr/72px/40px grid, `align-items: center`, `gap: $space-2`, `height: $row-height` (44px), `padding: 0 $space-5`, `transition: background-color $transition-fast` + `@include respect-reduced-motion`, `&:not(:last-child) { border-bottom: 1px solid $color-border }`, `&:hover { background: $color-hover-overlay }`. Name truncates with ellipsis; condition is right-aligned + `@extend %tabular-nums`; swatch slot centres a 20px swatch.

**`HorseList.vue`** — 99 lines (formatted by prettier):
- No props; calls `useHorses()` → destructures `list`
- Template structure:
  ```
  <section class="horse-list">
    <header>Horse List (1–20)</header>
    <div class="horse-list__scroll">  ← overflow-y: auto
      <div class="horse-list__header-row" role="row">  ← position: sticky; top: 0
        <span>NAME</span> <span>CONDITION</span> <span>COLOR</span>
      </div>
      <div role="rowgroup">
        <HorseListRow v-for="horse in list" :key="horse.id" :horse />
      </div>
    </div>
  </section>
  ```
- Outer panel: `width: $col-left-width` (280px), `max-height: calc(100vh - #{$header-height} - 2 * #{$space-4})`, `overflow: hidden` (clips the scrollable region's rounded corners), `border: 1px solid $color-border`, `border-radius: $radius-md`, `flex column`
- Panel header: `padding: $space-4 $space-5`, `$font-size-lg` / `$font-weight-semibold`, `$color-text`, `border-bottom: 1px solid $color-border`
- Scroll container: `flex: 1 1 auto; overflow-y: auto; overscroll-behavior: contain;`
- Sticky table header row: `position: sticky; top: 0; z-index: $z-sticky-row;`, grid layout matching rows (1fr 72px 40px), `padding: $space-3 $space-5`, `$color-surface-alt` (#fbfbfd) bg, `$color-text-dim` text, `$font-size-xs / $font-weight-semibold`, `letter-spacing: 0.04em`, `text-transform: uppercase`, `border-bottom: 1px solid $color-border-strong`
- Column-label modifiers: `--right` and `--center` for CONDITION and COLOR alignment

### Composition graph

`<HorseList>` → `v-for` → `<HorseListRow :horse>` → `<HorseSwatch :color="horse.color" :label="horse.name" :size="20">`

Cleanly nested, all imports use `@/` alias, no circular references. The chain only touches `useHorses()` once at the top — rows and swatches are pure prop-driven children with no store access. Phase 3+ can attach highlight states (e.g. `:class="{ 'is-current-runner': horse.id === currentRound.runners[0] }"`) at the row level without leaking state into the leaf swatch.

### Tokens consumed (verified against UI-SPEC)

| Token | Used in | UI-SPEC origin |
|-------|---------|----------------|
| `$radius-full` | HorseSwatch | Interaction Specs → Radii |
| `$color-swatch-ring` | HorseSwatch | Color → Surface & text |
| `$row-height` (44px) | HorseListRow | Horse List Contract → Row |
| `$space-2/3/4/5` | All three | Spacing Scale |
| `$color-surface` | HorseListRow, HorseList | Color → Surface & text |
| `$color-text` | HorseListRow, HorseList | Color → Surface & text |
| `$color-text-dim` | HorseList table header | Color → Surface & text |
| `$color-border` | HorseListRow, HorseList | Color → Surface & text |
| `$color-border-strong` | HorseList table header | Color → Surface & text |
| `$color-hover-overlay` | HorseListRow | Color → Surface & text |
| `$color-surface-alt` | HorseList table header | Color → Surface & text |
| `$font-size-xs` | HorseList table header | Typography → Label |
| `$font-size-sm` | HorseListRow | Typography → Body |
| `$font-size-lg` | HorseList panel header | Typography → Heading |
| `$font-weight-regular/semibold` | All three | Typography |
| `$radius-md` | HorseList panel | Interaction Specs → Radii |
| `$transition-fast` | HorseListRow | Interaction Specs → Transitions |
| `$col-left-width` (280px) | HorseList panel | Layout Grid |
| `$header-height` (56px) | HorseList max-height calc | Layout Grid |
| `$z-sticky-row` (5) | HorseList table header | Layout Grid → Z-index |
| `%tabular-nums` placeholder | HorseListRow condition | Typography |
| `@mixin respect-reduced-motion` | HorseListRow | Interaction Specs → Motion |

22 token consumptions across the three files, all traceable to UI-SPEC sections; zero invented values.

### Anti-pattern scans

```
$ for f in src/features/horses/components/*.vue; do
    awk '/<style/,/<\/style>/' "$f" | grep -vE '^\s*//' | grep -E '#[0-9a-fA-F]{3,6}'
  done
(no output — clean: zero raw hex in any <style> block)

$ grep -n '!important' src/features/horses/components/*.vue
(no output — clean)

$ grep -E 'z-index:\s*[0-9]' src/features/horses/components/*.vue
(no output — only $z-sticky-row token used; no ad-hoc z-index)

$ grep -nE 'outline:\s*none' src/features/horses/components/*.vue
(no output — no focus-removal)
```

All four UI-SPEC anti-patterns enforced and clean.

## Task Commits

Each task committed atomically on branch `master`:

1. **Task 1: Populate horses store seed action + extend useHorses composable** — `1132db6` (feat)
2. **Task 2: Add HorseSwatch + HorseListRow + HorseList feature components** — `e3835fc` (feat) — also deletes `.gitkeep` marker

## Plan-03 Verification Matrix

| Gate | Command | Exit |
|------|---------|------|
| Task 1 grep contracts | `setList(state, …)`, `seed({ commit })`, `crypto.randomUUID`, `HORSE_COLORS`, `HORSE_NAMES`, `seed: (): void`, `dispatch('horses/seed')` — all present | 0 |
| UseHorses interface (scoped grep) | `awk '/interface UseHorses/,/^}/' \| grep -cE '^\s*(list\|count\|seed):'` → 3 | 0 |
| UseHorses interface (broad grep, plan literal) | `grep -cE '^\s*(list\|count\|seed):'` → 6 (interface 3 + return-object 3 — non-blocking warning, see deviation below) | n/a |
| All 3 component files exist | `test -f src/features/horses/components/{HorseSwatch,HorseListRow,HorseList}.vue` | 0 |
| .gitkeep deleted | `test ! -f src/features/horses/components/.gitkeep` | 0 |
| HorseSwatch contract | `role="img"`, `border-radius: $radius-full`, `$color-swatch-ring`, `props.color/size/label`, `withDefaults` — all present | 0 |
| HorseListRow contract | `horse: Horse`, `<HorseSwatch`, `grid-template-columns: 1fr 72px 40px`, `$row-height`, `$color-hover-overlay`, `@extend %tabular-nums` — all present | 0 |
| HorseList contract | `useHorses`, `<HorseListRow`, `v-for="horse in list"`, `:key="horse.id"`, `Horse List (1–20)`, `position: sticky`, `top: 0`, `z-index: $z-sticky-row`, `overflow-y: auto`, `overscroll-behavior: contain`, `$color-surface-alt`, `text-transform: uppercase`, `$color-border-strong`, `$col-left-width` — all present | 0 |
| Table-header labels | `>NAME<`, `>CONDITION<`, `>COLOR<` — all matched | 0 |
| Anti-Pattern #1 (no raw hex in `<style>`) | per-file awk-bracketed grep on style blocks | 0 |
| Anti-Pattern #2 (no `!important`) | `grep -n '!important' src/features/horses/components/*.vue` | 0 |
| Anti-Pattern #3 (no ad-hoc z-index) | `grep -E 'z-index:\s*[0-9]'` returns nothing (only `$z-sticky-row` used) | 0 |
| Anti-Pattern #4 (no `outline: none`) | `grep -nE 'outline:\s*none'` returns nothing | 0 |
| `pnpm lint` | clean | 0 |
| `pnpm exec prettier --check src/` | clean | 0 |
| `pnpm lint:store` (STATE-03) | `STATE-03 OK — no direct store.state mutations detected` | 0 |
| `pnpm type-check` | clean (vue-tsc --build) | 0 |
| `pnpm test:unit` | `Test Files 4 passed (4); Tests 19 passed (19)` (unchanged — no new spec files in plan's <files> list) | 0 |
| `pnpm build` | builds 36 modules; CSS 0.53 kB / JS 75.68 kB (unchanged — components not yet imported) | 0 |
| FOUND-03 regression | `dist/assets/*.css` still contains `#f7f8fa` background hex | 0 |

All 20 rows green.

## Decisions Made

1. **Followed plan-known-quirks Rule 3 fix for the UseHorses property-count grep.** The plan's literal acceptance criterion `grep -cE '^\s*(list|count|seed):' useHorses.ts` returns 6 (matches both the interface declaration and the return-object literal — three properties × two locations). The pre-flagged scoped variant `awk '/interface UseHorses/,/^}/' useHorses.ts | grep -cE '^\s*(list|count|seed):'` returns 3 (interface only). Both forms confirm the asserted truth: the interface exposes exactly three properties. Used the scoped form for the asserted value (3); documented the broad-form output (6) for traceability.

2. **Did not author a new spec file in this plan.** Plan 02-03 is `tdd="true"` on both tasks but the plan's `<files>` list does not enumerate any `*.spec.ts`, and the verify gate is `pnpm test:unit` against the existing 19 tests — explicitly noted in the plan as "store-action coverage is Phase 5 TEST-01 scope". RED-state confirmation was done out-of-band via `test -f` returning absence and `grep` returning only commented placeholders, then GREEN ships the implementation atomically. Matches plan 02-01 / 02-02 SFC-contract TDD convention. Vitest count therefore remains at 19 tests across 4 files (unchanged from prior plan).

3. **Accepted prettier's tag-on-next-line reformat of HorseList.vue's longer `<span>` lines.** The CONDITION and COLOR `<span>`s have two class names + `role="columnheader"` + label content; prettier reflows them to put the closing `>` of the opening tag on the next line. The plan's `>CONDITION<` grep still passes because `</span` contains `<` (the substring `>CONDITION<` is present at the byte level). Decision: keep prettier's formatting (no fight) over a single-line variant that would auto-reflow on save.

4. **Synchronous seed action (returns void, not Promise<void>).** The work is map + commit — no I/O. Composable's `seed: () => void` drops the `dispatch` return value. Phase 4/5+ async actions (e.g. results computation) will return Promise; this one does not.

5. **No defensive `Object.freeze` on the seeded list.** ReadonlyArray<Horse> is the type-level contract; runtime freezing is unnecessary because (a) Vuex strict-mode in DEV throws on direct mutation, (b) the type system blocks compile-time write access, and (c) STATE-03 guard catches lint-time violations. Matches Phase 1 Plan 03 store-types convention.

6. **Did not wire `seed` from main.ts or App.vue.** Strictly per the plan's `<objective>` — Plan 02-04 owns the app-shell rewrite and will dispatch `horses/seed` once on app boot. This plan ships the action and composable surface; the next plan turns it on.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 — Blocking warning] Used scoped awk grep for UseHorses property-count acceptance criterion**

- **Found during:** Task 1 verification, when applying the plan's exact acceptance criterion `grep -cE '^\s*(list|count|seed):' src/features/horses/composables/useHorses.ts` → **expected 3, got 6**.
- **Issue:** The composable file legitimately contains three lines starting with `^  list:|^  count:|^  seed:` inside the `interface UseHorses { … }` declaration AND three more lines starting with `^    list:|^    count:|^    seed:` inside the `return { … }` object literal of `useHorses()`. Both sets are required for the implementation; both match the plan's regex; total is 6, not 3. The plan-checker pre-flagged this as a non-blocking warning in the `<plan_known_quirks>` block and provided the scoped fix.
- **Fix (per pre-flagged guidance):** Used the awk-bracketed variant `awk '/interface UseHorses/,/^}/' src/features/horses/composables/useHorses.ts | grep -cE '^\s*(list|count|seed):'` → returns **3** as asserted. The pedagogical intent of the criterion (UseHorses exposes exactly 3 properties named list/count/seed) is unchanged; only the grep is scoped to the interface block.
- **Files modified:** None (this is a tooling correction, not a code change).
- **Commit:** N/A.
- **Verification:** Both grep variants run cleanly:
  - Scoped (asserted value): `awk '/interface UseHorses/,/^}/' useHorses.ts | grep -cE '^\s*(list|count|seed):'` → 3 ✓
  - Broad (plan literal, documented): `grep -cE '^\s*(list|count|seed):' useHorses.ts` → 6 (interface 3 + return-object 3, both required) ✓

### Notes

- No Rule 1 (bug) fixes — store action and composable type-checked, lint-checked, prettier-checked, tested, and built green on first write.
- No Rule 2 (missing critical functionality) fixes — UI-SPEC + plan together specified everything (action shape, mutation contract, composable surface, three component contracts).
- No Rule 4 (architectural) escalations — purely additive feature work within an existing (empty) namespaced Vuex module.
- No authentication gates — local Vue + Vuex + SCSS only; zero new runtime deps (Phase 2 stays at `vue` + `vuex`).
- Prettier auto-reformatted HorseList.vue once on initial write (CONDITION/COLOR `<span>` line-length reflow); accepted without comment because all plan greps still pass and the formatting matches what would happen on any future `pnpm exec prettier --write` invocation.
- The `.gitkeep` deletion in Task 2 commit is intentional and matches the plan's explicit action ("Delete `src/features/horses/components/.gitkeep` in the same commit that introduces the three component files (see Phase 01-03 precedent)"). Documented in the commit body.

## Issues Encountered

None beyond the pre-flagged plan-known-quirk above. Each task wrote, type-checked, lint-checked, prettier-checked, tested, built, and committed on the first attempt (Task 2 needed one prettier auto-fix on initial write — non-blocking, idempotent).

## User Setup Required

None — entirely Vue SFC + TypeScript + SCSS work. Zero new dependencies. The five files committed in this plan are NOT yet visible in the running app:

- `<HorseList>` is not imported by `App.vue` (Phase 1 placeholder still mounts).
- The `seed` action is not dispatched anywhere (no listener fires it on app boot).

Both will land in **Plan 02-04** (app-shell rewrite) which will:
1. Rewrite `src/App.vue` as the three-column grid mounting `<AppHeader>`, `<HorseList>`, `<TrackPlaceholder>`, `<SidePanelsPlaceholder>`.
2. Dispatch `useHorses().seed()` (or directly `store.dispatch('horses/seed')`) once from `main.ts` before `app.mount('#app')`.

This is intentional and exactly what the plan's `<objective>` paragraph states.

## TDD Gate Compliance

Both tasks have `tdd="true"`. The frontmatter `type: execute` (not `type: tdd`) means plan-level RED/GREEN/REFACTOR gating does not apply — it is task-level. For each task:

- **RED gate (Task 1):** Confirmed via `grep -E '(setList|seed|count)' src/features/horses/store/index.ts src/features/horses/composables/useHorses.ts` → returned only the commented Phase-1 placeholders. No real implementation existed before the GREEN write.
- **RED gate (Task 2):** Confirmed via `test -f src/features/horses/components/{HorseSwatch,HorseListRow,HorseList}.vue` → all three returned absence (only `.gitkeep` existed in the directory).
- **GREEN gate (Task 1):** Commit `1132db6` (feat). Replaces empty action/mutation/getter blocks with their populated bodies; extends UseHorses interface and return object. Type-check, lint, lint:store, test:unit, build all green.
- **GREEN gate (Task 2):** Commit `e3835fc` (feat). Adds three SFCs + deletes the obsolete `.gitkeep`. Type-check, lint, prettier --check, lint:store, test:unit, build all green.
- **REFACTOR gate:** Not exercised — no clean-up was needed beyond prettier's one-shot formatting normalisation on initial write (which is not a refactor — it's a tool-driven format pass that runs on every `prettier --write`).

This matches plans 02-01 and 02-02 conventions exactly: when a `tdd="true"` task's `<verify>` block doesn't include a separate spec gate, the spec is treated as the existing test surface (in this plan, no new spec is in the plan's `<files>` list either, by design — Phase 5 TEST-01 owns store-action coverage), and the GREEN commit ships only the production code.

## Next Plan Readiness

- **Plan 02-04** (App.vue rewrite as three-column shell) is fully unblocked. It can:
  - `import HorseList from '@/features/horses/components/HorseList.vue'` and mount it in the left grid region.
  - `import { useHorses } from '@/features/horses/composables/useHorses'` and call `useHorses().seed()` once in App.vue's `<script setup>` (or — preferred per UI-SPEC suggestion — `store.dispatch('horses/seed')` in `main.ts` before `app.mount('#app')` so the list is populated before the first render and there is never a "0 horses" frame).
  - `import AppHeader from '@/components/AppHeader.vue'` and mount it in the sticky top-bar grid row.
  - Mount `<TrackPlaceholder>` (centre region, dashed-outlined "Track area") and `<SidePanelsPlaceholder>` (right region, two stacked dashed boxes "Program" / "Results").
- **No blockers for plan 02-04 or downstream phases.** STATE-03 guard remains green; FOUND-03 regression remains green; full Phase 1 verification matrix remains green; vitest baseline stable at 19 tests.

## Gate Evidence

```
$ pnpm lint                                                     → exit 0
$ pnpm exec prettier --check src/                               → exit 0
$ pnpm lint:store                                               → exit 0  (STATE-03 OK)
$ pnpm type-check                                               → exit 0  (vue-tsc --build)
$ pnpm test:unit                                                → exit 0  (Tests 19 passed in 4 files)
$ pnpm build                                                    → exit 0  (36 modules; CSS 0.53 kB; JS 75.68 kB)
$ test -f src/features/horses/components/HorseSwatch.vue        → exit 0
$ test -f src/features/horses/components/HorseListRow.vue       → exit 0
$ test -f src/features/horses/components/HorseList.vue          → exit 0
$ test ! -f src/features/horses/components/.gitkeep             → exit 0  (deleted in Task 2 commit)
$ grep -q 'setList' src/features/horses/store/index.ts          → exit 0
$ grep -q 'seed({ commit })' src/features/horses/store/index.ts → exit 0
$ grep -q 'HORSE_COLORS' src/features/horses/store/index.ts     → exit 0
$ grep -q 'HORSE_NAMES' src/features/horses/store/index.ts      → exit 0
$ grep -q 'crypto.randomUUID' src/features/horses/store/index.ts → exit 0
$ grep -q "dispatch('horses/seed')" src/features/horses/composables/useHorses.ts → exit 0
$ grep -q 'role="img"' src/features/horses/components/HorseSwatch.vue → exit 0
$ grep -q '<HorseSwatch' src/features/horses/components/HorseListRow.vue → exit 0
$ grep -q '<HorseListRow' src/features/horses/components/HorseList.vue → exit 0
$ grep -q 'useHorses' src/features/horses/components/HorseList.vue → exit 0
$ grep -q 'position: sticky' src/features/horses/components/HorseList.vue → exit 0
$ grep -q 'overflow-y: auto'  src/features/horses/components/HorseList.vue → exit 0
$ grep -q '\$z-sticky-row'    src/features/horses/components/HorseList.vue → exit 0
$ grep -q 'Horse List (1–20)' src/features/horses/components/HorseList.vue → exit 0
$ awk '/<style/,/<\/style>/' src/features/horses/components/HorseSwatch.vue \
    | grep -vE '^\s*//' | grep -E '#[0-9a-fA-F]{3,6}'           → exit 1  (no match — clean)
$ awk '/<style/,/<\/style>/' src/features/horses/components/HorseListRow.vue \
    | grep -vE '^\s*//' | grep -E '#[0-9a-fA-F]{3,6}'           → exit 1  (no match — clean)
$ awk '/<style/,/<\/style>/' src/features/horses/components/HorseList.vue \
    | grep -vE '^\s*//' | grep -E '#[0-9a-fA-F]{3,6}'           → exit 1  (no match — clean)
```

## Vitest Output Snippet (final GREEN — both tasks committed)

```
 RUN  v4.1.5 /Users/ivankorobcuk/Projects/HorseRacing

 ✓ src/store/store.spec.ts (1 test)
 ✓ src/features/horses/constants/palette.spec.ts (6 tests)
 ✓ src/components/AppButton.spec.ts (7 tests)
 ✓ src/components/AppHeader.spec.ts (5 tests)

 Test Files  4 passed (4)
      Tests  19 passed (19)
   Start at  20:37:16
   Duration  1.05s
```

## Composition Confirmation

`<HorseList>` → `<HorseListRow>` → `<HorseSwatch>` composes correctly:

- `HorseList.vue` line ~31: `<HorseListRow v-for="horse in list" :key="horse.id" :horse="horse" />` (verified by grep)
- `HorseListRow.vue` line ~22: `<HorseSwatch :color="horse.color" :label="horse.name" :size="20" />` (verified by grep)
- All three SFCs `<script setup lang="ts">` only (no Options API)
- All imports use the `@/` alias (vite + tsconfig resolved)
- TypeScript `vue-tsc --build` passes — no implicit any, no missing prop types, no unresolved imports

Static composition confirmed by `pnpm build` exiting 0 with the three .vue files transformed (visible as 36 modules vs. 33 before — +3 modules for the new SFCs). Runtime composition would be observable once Plan 02-04 mounts `<HorseList>` in App.vue and calls `seed()` on boot.

## Self-Check

Files created (spot check):

- FOUND: src/features/horses/components/HorseSwatch.vue
- FOUND: src/features/horses/components/HorseListRow.vue
- FOUND: src/features/horses/components/HorseList.vue
- FOUND: .planning/phases/02-horse-roster-app-shell/02-03-SUMMARY.md

Files modified:

- FOUND: src/features/horses/store/index.ts (populated; was Phase-1 stub)
- FOUND: src/features/horses/composables/useHorses.ts (extended from {list} to {list, count, seed})

Files deleted:

- FOUND: src/features/horses/components/.gitkeep (intentional per plan action; replaced by 3 real component files)

Commits (verified via git log --oneline):

- FOUND: 1132db6 (Task 1 — feat: populate horses store seed action + extend useHorses composable)
- FOUND: e3835fc (Task 2 — feat: add HorseSwatch + HorseListRow + HorseList feature components)

Absent:

- FOUND: no committed files outside the plan's `files_modified` list (only the 5 enumerated files + the .gitkeep deletion)
- FOUND: no stub patterns (TODO/FIXME/placeholder/coming soon/not available) in any new or modified file
- FOUND: no direct `store.state` mutations (lint:store green)
- FOUND: no raw hex / no `!important` / no `outline: none` / no ad-hoc z-index in any `<style>` block
- FOUND: no `useStore` import in any component file (composable-only convention enforced)

## Self-Check: PASSED

---

_Phase: 02-horse-roster-app-shell_
_Plan: 03_
_Completed: 2026-04-26_
