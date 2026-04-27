---
phase: 02-horse-roster-app-shell
verified: 2026-04-24T11:40:00Z
status: passed
score: 23/23 must-haves verified
overrides_applied: 0
---

# Phase 2: Horse Roster & App Shell Verification Report

**Phase Goal:** Give the reviewer something to look at the moment the app loads — the finished desktop layout with 20 uniquely-coloured horses visible in the left-hand list — so every later phase drops into a home that already looks right.
**Verified:** 2026-04-24T11:40:00Z
**Status:** passed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths (ROADMAP Success Criteria + Plan must-haves merged)

| #   | Truth | Status | Evidence |
| --- | ----- | ------ | -------- |
| SC1 | On app load, reviewer sees 20 horses in the Horse List with distinct colour swatches, human names, condition 1–100 | VERIFIED | `main.ts:13` dispatches `horses/seed` before `mount('#app')` (line 15); `store/index.ts:32-39` maps 20 `HORSE_COLORS` × 20 `HORSE_NAMES` × `Math.floor(Math.random()*100)+1`; Playwright (02-04-SUMMARY) confirmed 20 `[role="img"]` swatches with 20 unique computed `background-color` values + 21 `[role="row"]` (1 header + 20 data) at runtime |
| SC2 | Three-column desktop grid + sticky top bar with title + two buttons | VERIFIED | `App.vue:14-15` mounts `<AppHeader/>` + `<AppLayout/>`; `AppHeader.vue:18-21` renders `<h1>Horse Racing</h1>` + `Generate Program` + `Start` AppButtons; `AppLayout.vue:32` has `grid-template-columns: $col-left-width 1fr $col-right-width`; Playwright confirms `280px 689px 360px` at 1440px |
| SC3 | Horse List scrolls vertically when content overflows + keeps header row pinned | VERIFIED | `HorseList.vue:63` `overflow-y: auto`; line 68-70 `position: sticky; top: 0; z-index: $z-sticky-row`; Playwright confirmed `scrollTop=166/scrollHeight=919/clientHeight=753` overflow active with header pinned |
| SC4 | Modern-minimal — neutral surfaces, single accent for CTAs, swatches as only heavy-colour UI; nothing horizontally scrolls at ≥1280px | VERIFIED | `App.vue:26` `min-width: $app-min-width`; anti-pattern grep clean (no raw hex in any `<style>`); Playwright at 1440px: `documentElement.scrollWidth === clientWidth`; only saturated colours are 2 teal CTAs (`rgb(15,118,110)` = `$color-accent`) + 20 horse swatches |
| 02-01.1 | `_tokens.scss` exports every layout/color/typography/spacing/radius/shadow/transition/z-index/button-height token referenced by Phase 2 | VERIFIED | `grep -c '^\$' _tokens.scss` returns 55 tokens (≥40 expected); `$horse-palette`, `$header-height: 56px`, `$button-height-md: 40px`, `$z-header: 10`, `$transition-fast: 120ms ease-out`, `@mixin respect-reduced-motion` all present |
| 02-01.2 | 20-horse palette authored once in SCSS + once in TypeScript, identical hex values in identical order | VERIFIED | `diff` between SCSS `$horse-palette` block and `palette.ts` hex extraction returns zero (20 entries match byte-for-byte) |
| 02-01.3 | Vitest guards HORSE_COLORS length=20, all unique strings | VERIFIED | `palette.spec.ts` 6 tests passed: length=20 + lowercase 6-digit hex regex + Set uniqueness for both colours and names |
| 02-01.4 | 20 human-readable horse names declared in TypeScript, no duplicates, stable ordering | VERIFIED | `names.ts` exports `HORSE_NAMES` `as const` tuple; spec asserts `length===20`, all non-empty trimmed, `Set.size===20` |
| 02-01.5 | Token expansion is backward-compatible: App.vue + main.scss still compile | VERIFIED | `pnpm build` exits 0 (60 modules); FOUND-03 regression: `#f7f8fa` still in `dist/assets/*.css` |
| 02-02.1 | `<AppButton>` renders primary/secondary variant with correct disabled/hover/active/focus-visible states using only design tokens | VERIFIED | `AppButton.vue:174-235` declares all five state styles (`:hover:not(:disabled)`, `:active:not(:disabled)`, `:focus-visible`, `&:disabled,&[aria-disabled='true']`); anti-pattern hex grep clean |
| 02-02.2 | `<AppHeader>` renders sticky top bar with app title left + two AppButtons right | VERIFIED | `AppHeader.vue:18-23`: `<h1>Horse Racing</h1>` + 2 `<AppButton variant="primary">` in correct order (Generate Program first at line 19, Start second at line 20); `position: sticky; top: 0; z-index: $z-header; height: $header-height` |
| 02-02.3 | AppButton's disabled mirrors onto aria-disabled | VERIFIED | `AppButton.vue:160-164`: `:disabled="props.disabled" :aria-disabled="props.disabled ? 'true' : 'false'"` |
| 02-02.4 | AppHeader emits `generate` and `toggle-race` events | VERIFIED | `AppHeader.vue:10-11`: `defineEmits<{(e: 'generate'):void; (e: 'toggle-race'):void}>()`; templates wire `@click="$emit('generate')"` + `@click="$emit('toggle-race')"` |
| 02-02.5 | No raw hex/px literals in `<style>` blocks of either component | VERIFIED | Anti-pattern grep on both files returns zero matches |
| 02-03.1 | `horses` module exposes `seed` action generating 20 unique horses through setList mutation (no direct state mutation) | VERIFIED | `store/index.ts:31-41`: `seed({commit})` calls `commit('setList', list)` where `list` is `HORSE_COLORS.map(...)` returning 20 typed Horse objects; `pnpm lint:store` exits 0 |
| 02-03.2 | `useHorses()` exposes `seed` dispatcher alongside `list` computed | VERIFIED | `useHorses.ts:18-23` returns `{list, count, seed}` where `seed` calls `store.dispatch('horses/seed')` |
| 02-03.3 | `<HorseSwatch>` renders circular swatch with role='img' and aria-label | VERIFIED | `HorseSwatch.vue:13` `role="img" :aria-label="props.label"`; line 28 `border-radius: $radius-full` (= 9999px = circle); 20×20 default size |
| 02-03.4 | `<HorseListRow>` renders one horse Name/Condition/Color in 44px grid row | VERIFIED | `HorseListRow.vue:14-23` grid template `1fr 72px 40px`, `height: $row-height` (44px), nests `<HorseSwatch :color="horse.color" :label="horse.name">` |
| 02-03.5 | `<HorseList>` renders scrollable panel with sticky panel header + sticky table header + 20 rows from useHorses().list | VERIFIED | `HorseList.vue` has `Horse List (1–20)` panel header, sticky `NAME/CONDITION/COLOR` row at `z-index: $z-sticky-row`, `v-for="horse in list" :key="horse.id"` over `useHorses().list`, `overflow-y: auto; overscroll-behavior: contain` |
| 02-03.6 | No component mutates store.state directly — STATE-03 guard green | VERIFIED | `pnpm lint:store` exits 0: "STATE-03 OK — no direct store.state mutations detected" |
| 02-04.1 | App.vue renders AppHeader above three-column body grid (HorseList left, TrackPlaceholder centre, SidePanelsPlaceholder right) | VERIFIED | `App.vue:8-9` imports + `:14-15` mounts both; `AppLayout.vue:13-22` has 3 region divs with HorseList/TrackPlaceholder/SidePanelsPlaceholder |
| 02-04.2 | main.ts dispatches horses/seed exactly once, before mount, so first render has 20 horses | VERIFIED | `main.ts:13` (dispatch) precedes line 15 (mount); confirmed by Playwright count of 20 rendered swatches at first paint |
| 02-04.3 | At ≥1280px viewport: full layout with zero horizontal scroll; below 1280px: horizontal scroll appears | VERIFIED | `App.vue:26` `min-width: $app-min-width` (1280px); Playwright at 1100px confirmed `scrollWidth: 1280 > clientWidth: 1085` (intended); at 1440px `scrollWidth === clientWidth` |

**Score:** 23/23 truths verified

### Required Artifacts

| Artifact | Expected | Status | Details |
| -------- | -------- | ------ | ------- |
| `src/assets/styles/_tokens.scss` | Full Phase 2 token surface incl. `$horse-palette` 20 hex | VERIFIED | 55 `$`-prefixed tokens; `$horse-palette` block matches palette.ts; FOUND-03 regression holds |
| `src/features/horses/constants/palette.ts` | HORSE_COLORS 20 unique hex `as const` tuple | VERIFIED | `grep -c "^  '#"` = 20; `as const`; spec.ts proves uniqueness/regex |
| `src/features/horses/constants/names.ts` | HORSE_NAMES 20 unique strings `as const` | VERIFIED | `grep -c "^  '"` = 20; `as const`; spec proves uniqueness |
| `src/features/horses/constants/palette.spec.ts` | Vitest length+uniqueness+regex guards | VERIFIED | 6 tests pass |
| `src/components/AppButton.vue` | Primary/secondary variants, all states, tokens-only | VERIFIED | 235 lines, all state selectors present, anti-pattern clean |
| `src/components/AppHeader.vue` | Sticky 56px bar, title + 2 primary AppButtons in correct order | VERIFIED | Sticky chain wired; emit handlers in place |
| `src/features/horses/store/index.ts` | Populated module: state + count getter + setList mutation + seed action | VERIFIED | All four wired; uses `crypto.randomUUID()`, `Math.random()`, `HORSE_COLORS`, `HORSE_NAMES`; commits via mutation |
| `src/features/horses/composables/useHorses.ts` | `{list, count, seed}` interface | VERIFIED | All 3 return values typed; seed dispatches `'horses/seed'` |
| `src/features/horses/components/HorseSwatch.vue` | Circle, role=img, color/size/label props | VERIFIED | 33 lines; `role="img"`, `border-radius: $radius-full`, `$color-swatch-ring` border |
| `src/features/horses/components/HorseListRow.vue` | Grid row name/condition/swatch, 44px | VERIFIED | `1fr 72px 40px` grid, `$row-height`, nests HorseSwatch with horse data |
| `src/features/horses/components/HorseList.vue` | Sticky-headed scrollable panel, 20 rows | VERIFIED | Sticky chain + `overflow-y: auto`, `v-for` over `useHorses().list` |
| `src/features/race/components/TrackPlaceholder.vue` | Dashed-outline "Track area" placeholder | VERIFIED | 33 lines; `1px dashed $color-border`; `min-width: $col-min-center` |
| `src/components/SidePanelsPlaceholder.vue` | Two stacked dashed boxes "Program" + "Results" | VERIFIED | 51 lines; `grid-template-rows: 1fr 1fr`; both `>Program<` and `>Results<` present |
| `src/components/AppLayout.vue` | Three-column grid + region children | VERIFIED | `grid-template-columns: $col-left-width 1fr $col-right-width`; mounts all 3 region components |
| `src/App.vue` | Composition root: `.app-shell` grid wraps AppHeader + AppLayout | VERIFIED | `min-width: $app-min-width`, `grid-template-rows: $header-height 1fr`, no `useHorses` import (composable lives in HorseList) |
| `src/main.ts` | seed dispatched before mount | VERIFIED | Line 13 dispatch precedes line 15 mount |

### Key Link Verification

| From | To | Via | Status | Details |
| ---- | -- | --- | ------ | ------- |
| palette.ts | _tokens.scss | Shared 20 hex values in lockstep order | WIRED | `diff` exits 0 across the 20 entries |
| palette.spec.ts | palette.ts | Vitest imports HORSE_COLORS + HORSE_NAMES | WIRED | 6 tests pass |
| AppHeader | AppButton | Named import + `<AppButton variant="primary">` | WIRED | `import AppButton from '@/components/AppButton.vue'`; 2 usages |
| store/index.ts | palette.ts + names.ts | seed imports + maps both | WIRED | Both imports present at lines 8-9; map at line 32 |
| useHorses | store seed | `store.dispatch('horses/seed')` | WIRED | Line 22 |
| HorseList | useHorses | Imports composable + destructures `list` | WIRED | Lines 8 + 11 |
| HorseList | HorseListRow | `v-for` keyed by `horse.id` | WIRED | Line 28 |
| HorseListRow | HorseSwatch | `<HorseSwatch :color="horse.color" :label="horse.name">` | WIRED | Line 22 |
| main.ts | horses/seed | `store.dispatch('horses/seed')` before mount | WIRED | Lines 13 → 15 |
| App.vue | AppHeader + AppLayout | Named imports + composition | WIRED | Lines 8-9 + 14-15 |
| AppLayout | HorseList + TrackPlaceholder + SidePanelsPlaceholder | Three named children in named regions | WIRED | All 3 imported and mounted |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
| -------- | ------------- | ------ | ------------------ | ------ |
| `<HorseList>` | `list` (computed) | `useHorses().list` → `store.state.horses.list` ← `setList` mutation ← `seed` action ← `main.ts` dispatch on boot | YES — 20 Horse objects with real UUIDs, real palette colours, randomised conditions | FLOWING |
| `<HorseListRow>` | `horse` prop | Passed from HorseList `v-for` over `list` | YES — props bound to live computed array | FLOWING |
| `<HorseSwatch>` | `color`, `label` props | Passed from HorseListRow with `horse.color` + `horse.name` | YES — values originate from HORSE_COLORS palette + HORSE_NAMES via seed action | FLOWING |
| `<TrackPlaceholder>` | (none — static label "Track area") | N/A — UI-SPEC contract: dashed-outline placeholder, not data-bound | N/A — intentional reserved region per UI-SPEC, replaced in Phase 4 | N/A |
| `<SidePanelsPlaceholder>` | (none — static labels "Program" + "Results") | N/A — UI-SPEC contract: dashed-outline placeholders, not data-bound | N/A — intentional reserved regions per UI-SPEC, replaced in Phases 3 + 5 | N/A |

The data-flow trace confirms the Horse List data path is genuinely live (not hollow): the boot dispatch produces the 20 horses, mutation writes them once, the composable reactively exposes them, and the three component layers consume the live computed reference. Placeholders are not data-bound by design — they are the documented Phase 2 deliverable per UI-SPEC §Component Inventory and are scheduled for replacement in Phases 3, 4, 5.

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
| -------- | ------- | ------ | ------ |
| Lint clean | `pnpm lint` | exit 0, no output | PASS |
| Prettier clean | `pnpm exec prettier --check src/` | "All matched files use Prettier code style!" | PASS |
| Type check passes (vue-tsc strict) | `pnpm type-check` | exit 0 | PASS |
| Vitest suite green | `pnpm test:unit` | "Test Files 4 passed (4) · Tests 19 passed (19)" | PASS |
| Production build succeeds | `pnpm build` | "✓ 60 modules transformed" | PASS |
| STATE-03 store guard green | `pnpm lint:store` | "STATE-03 OK — no direct store.state mutations detected" | PASS |
| Palette spec passes in isolation | `pnpm test:unit src/features/horses/constants/palette.spec.ts` | "Tests 6 passed (6)" | PASS |
| Token regression: `$color-bg` in dist CSS | `grep -q '#f7f8fa' dist/assets/*.css` | exit 0 | PASS |
| Token regression: `$color-accent` in dist CSS | `grep -q '#0f766e' dist/assets/*.css` | exit 0 | PASS |
| Anti-pattern: no raw hex in any Phase 2 component `<style>` | `awk '/<style/,/<\/style>/' ... \| grep '#[0-9a-fA-F]{3,6}'` | zero matches across all 8 components + App.vue | PASS |
| SCSS-TS palette lockstep | `diff` between SCSS palette block + TS palette hex | exits 0 | PASS |
| Token surface size | `grep -c '^\$' _tokens.scss` | 55 tokens (≥40 expected) | PASS |
| Visual smoke (Playwright, executor-run) | See 02-04-SUMMARY Task 3 — 9/9 acceptance criteria captured | All 9 pass: 20 swatches, sticky chain, 3-column grid 280/689/360 at 1440px, h-scroll at 1100px, 0 console errors, prod build | PASS |

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
| ----------- | ---------- | ----------- | ------ | -------- |
| HORSE-01 | 02-03 (declared) + 02-04 (boot dispatch) | 20 horses generated on app load, stable id, name, unique colour, condition 1–100 | SATISFIED | seed action zips HORSE_COLORS×HORSE_NAMES with crypto.randomUUID + Math.random condition; main.ts dispatches before mount; Playwright confirms 20 rendered with 20 unique swatch backgrounds |
| HORSE-02 | 02-03 | Horse List displays Name + Condition + Color (swatch) for all 20 | SATISFIED | HorseList → HorseListRow → HorseSwatch composition delivers 3 columns; Playwright row count = 21 (1 header + 20 data) |
| HORSE-03 | 02-03 | Horse List scrollable when overflow + header pinned | SATISFIED | `overflow-y: auto` on `__scroll`; sticky `__header-row` at `z-index: $z-sticky-row`; Playwright observed scrollTop=166 with header still pinned in screenshot |
| UI-01 | 02-02 | Sticky top bar with title + two buttons (Generate Program, Start/Pause/Resume) | SATISFIED | AppHeader: `position: sticky; top: 0; height: 56px; z-index: 10`; `<h1>Horse Racing</h1>` + 2 primary AppButtons in locked order |
| UI-02 | 02-04 | Three-column grid: Horse List (left), Race Track (centre flex), Program+Results stacked (right) | SATISFIED | AppLayout grid `$col-left-width 1fr $col-right-width`; AppLayout mounts HorseList / TrackPlaceholder / SidePanelsPlaceholder in named regions; SidePanelsPlaceholder is `grid-template-rows: 1fr 1fr` Program+Results stack |
| UI-03 | 02-01 | Modern-minimal — neutral surfaces, single accent for CTAs, swatches as only heavy-colour UI | SATISFIED | _tokens.scss enforces 60/30/10 split; anti-pattern grep proves no component re-introduces raw hex; Playwright visual confirms only teal CTAs + swatches are saturated |
| UI-04 | 02-01 (token) + 02-04 (wiring) | Layout works ≥1280px without horizontal scroll; narrower remains usable | SATISFIED | `App.vue` `min-width: $app-min-width`; Playwright at 1440px no h-scroll; at 1100px h-scroll appears as intended degradation |

**Orphaned requirements check:** REQUIREMENTS.md maps exactly HORSE-01..03 + UI-01..04 to Phase 2 (7 IDs); all 7 are claimed across the 4 plans (02-01 → UI-03+UI-04, 02-02 → UI-01, 02-03 → HORSE-01+02+03, 02-04 → UI-02+UI-04). UI-04 is co-claimed by 02-01 (token declaration) and 02-04 (wiring) — overlap, not gap. Zero orphans.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| ---- | ---- | ------- | -------- | ------ |
| (none) | — | — | — | — |

Anti-pattern grep across `src/components/*.vue`, `src/features/horses/components/*.vue`, `src/features/race/components/*.vue`, and `src/App.vue` returned zero raw-hex violations in any `<style>` block. The "placeholder" textual mentions are intentional UI-SPEC-documented reserved regions (TrackPlaceholder, SidePanelsPlaceholder) scheduled for replacement in later phases; these are not stubs. Two raw-px literals in placeholders (`1px dashed $color-border` and `min-height: 320px`) are pre-acknowledged by the plan-checker as informational since UI-SPEC's anti-pattern enforcement is hex-only.

### Human Verification Required

None. The Plan 02-04 human-verify checkpoint was already satisfied via Playwright by the orchestrator (see 02-04-SUMMARY Task 3 — all 9 visual acceptance criteria captured with empirical evidence: viewport `documentElement.scrollWidth`, `getComputedStyle()` checks, `[role="row"]` counts, console message totals, production build artefact).

### Gaps Summary

No gaps. Phase 2 delivers the full reviewer-ready desktop shell with all 23 must-have truths verified across roadmap success criteria, four-plan must_haves frontmatter, and the UI-SPEC design contract. All 7 phase requirements (HORSE-01..03, UI-01..04) are SATISFIED with code-level evidence + Playwright runtime evidence. Every quality gate (lint, prettier, type-check, vitest, build, lint:store, anti-pattern scan, palette lockstep) is green. The data flow from `main.ts` boot dispatch through `seed` action → `setList` mutation → `useHorses` composable → `<HorseList>` → `<HorseListRow>` → `<HorseSwatch>` is fully wired and produces real data (20 unique-coloured horses) at first paint.

---

_Verified: 2026-04-24T11:40:00Z_
_Verifier: Claude (gsd-verifier)_
