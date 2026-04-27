---
phase: 02-horse-roster-app-shell
plan: 04
subsystem: app-shell-integration
tags: [vue3, three-column-grid, sticky-header, app-shell, integration, seed-on-boot, human-verify]

requires:
  - phase: 02-horse-roster-app-shell/01
    provides: "$col-left-width 280 + $col-right-width 360 + $col-min-center 640 + $app-min-width 1280 + $header-height 56 + $space-4/-6 + $color-bg/$color-surface/$color-border tokens"
  - phase: 02-horse-roster-app-shell/02
    provides: "<AppHeader> sticky top bar with two enabled-but-inert AppButton[variant=primary] emitting generate + toggle-race"
  - phase: 02-horse-roster-app-shell/03
    provides: "<HorseList> scrollable left-column panel + horses/seed action + useHorses().seed dispatcher"
provides:
  - src/features/race/components/TrackPlaceholder.vue — centre-column dashed-outline placeholder labelled "Track area" (1px dashed $color-border, $radius-md, min-height 320, neutral muted text); replaced by <RaceTrack> in Phase 4
  - src/components/SidePanelsPlaceholder.vue — right-column dashed-outline pair (50/50 vertical split, $space-4 gap) labelled "Program" (top) + "Results" (bottom); replaced by <ProgramPanel> + <ResultsPanel> in Phases 3/5
  - src/components/AppLayout.vue — three-column body grid (`grid-template-columns: $col-left-width 1fr $col-right-width; gap: $space-4; padding: $space-4`) with named slots/regions for left/centre/right
  - src/App.vue — composition root rewritten: `.app-shell` (`min-width: $app-min-width; min-height: 100vh; grid-template-rows: $header-height 1fr`) wrapping <AppHeader> + <AppLayout> with <HorseList> in left, <TrackPlaceholder> in centre, <SidePanelsPlaceholder> in right
  - src/main.ts — store.dispatch('horses/seed') called BEFORE app.mount('#app'), so first render already has 20 horses
affects: [phase-03-program-generation, phase-04-race-engine, phase-05-results-panel]

tech-stack:
  added: []
  patterns:
    - "Boot-time seed dispatch — store.dispatch('horses/seed') in main.ts before mount() means the first render of <HorseList> already iterates 20 horses; no flicker, no async loading state, no empty-list-then-populated paint."
    - "Composition-root rewrite without composable leakage — App.vue no longer imports useHorses; the store-reading composable lives inside <HorseList>. App.vue is pure structural composition."
    - "Reserved-region placeholders with stable selectors — TrackPlaceholder + SidePanelsPlaceholder are real components (not raw <div> stubs) so Phases 3/4/5 swap them out by replacing one import in App.vue, not by rewriting layout markup."
    - "min-width on .app-shell instead of media-query degradation — viewports below $app-min-width get a horizontal scrollbar (intended UI-04 behaviour) without any responsive CSS branches; the planner's promise that desktop-first is desktop-only holds."
    - "Sticky chain with disjoint z-index lanes — <AppHeader> uses $z-header (10) at top:0 of viewport, <HorseList __header-row> uses $z-sticky-row (5) at top:0 of its scroll container; no z-index war because the contexts are disjoint scroll containers."

key-files:
  created:
    - src/features/race/components/TrackPlaceholder.vue
    - src/components/SidePanelsPlaceholder.vue
    - src/components/AppLayout.vue
    - .planning/phases/02-horse-roster-app-shell/02-04-SUMMARY.md
  modified:
    - src/App.vue
    - src/main.ts
    - .planning/STATE.md
    - .planning/REQUIREMENTS.md
  deleted:
    - src/features/race/components/.gitkeep

requirements_completed: [UI-02, UI-04]
---

## Plan 02-04 Summary

Final integration plan of Phase 2. Wires Wave 1 (tokens + palette) and Wave 2 (AppHeader + HorseList stack) into a working three-column desktop shell. After this plan, opening `pnpm dev` shows the reviewer the finished Phase 2 deliverable: sticky teal-CTA top bar over a 3-column grid with 20 uniquely-coloured horses in the left list and dashed placeholders reserving Track / Program / Results regions.

## Tasks

### Task 1: Create TrackPlaceholder + SidePanelsPlaceholder + AppLayout (commit `2ff4cff`)

Three new components establishing the layout's structural skeleton:

- `TrackPlaceholder.vue` — centre column placeholder; dashed-outlined box that fills available space with a neutral "Track area" label
- `SidePanelsPlaceholder.vue` — right column placeholder; two stacked dashed boxes (50/50 split, $space-4 gap) labelled "Program" and "Results"
- `AppLayout.vue` — three-column grid container with `grid-template-columns: $col-left-width 1fr $col-right-width`

All three components consume design tokens only — no raw hex; the only raw px are `1px dashed $color-border` and `min-height: 320px` for placeholder boxes (UI-SPEC's anti-pattern grep is hex-only so these pass; planner-acknowledged minor relaxation).

### Task 2: Rewrite App.vue + dispatch horses/seed in main.ts (commit `f3a5bd8`)

`src/App.vue` rewritten from Phase 1's smoke shell to the composition root:

```
<.app-shell> (min-width: $app-min-width; min-height: 100vh; grid-rows: $header-height 1fr)
  ├── <AppHeader />
  └── <AppLayout>
        ├── <HorseList />
        ├── <TrackPlaceholder />
        └── <SidePanelsPlaceholder />
```

App.vue no longer imports `useHorses` — the store-reading composable now lives inside `<HorseList>`. App.vue is purely structural composition.

`src/main.ts` updated to dispatch `horses/seed` immediately after store registration but BEFORE `app.mount('#app')` — so the first render already has 20 horses, no flicker.

### Task 3: Visual smoke (CHECKPOINT — completed)

Verified via Playwright at viewport widths 1440×900 and 1100×800. All 9 acceptance criteria pass:

| # | Check | Evidence |
|---|-------|----------|
| 1 | 20 horses in Horse List | `[role="img"]` count = 20; `[role="row"]` = 21 (1 header + 20 data); 20 unique computed `background-color` values; full name list Thunder→Cascade verified |
| 2 | Sticky table header during scroll | `horse-list__header-row` has `position: sticky; top: 0; z-index: 5`; scrollTop=166 (max=166, list overflow=4 rows) confirms scroll works AND header stays pinned in screenshot |
| 3 | 3-column layout at ≥1280px | At 1440px: `grid-template-columns: 280px 689px 360px`; `documentElement.scrollWidth === clientWidth` (no h-scroll) |
| 4 | Horizontal scroll <1280px | At 1100px: `app-shell { min-width: 1280px }` forces `scrollWidth: 1280 > clientWidth: 1085` (intended UI-04 degradation) |
| 5 | Sticky top bar | `.app-header` has `position: sticky; top: 0; height: 56px; z-index: 10` |
| 6 | Buttons enabled-but-inert | Both buttons: `disabled=false`, `aria-disabled="false"`, `bg=rgb(15, 118, 110)` (= `$color-accent #0f766e`); emit handlers wire to `generate` / `toggle-race` events not bound by App.vue |
| 7 | Modern-minimal vibes | Two teal CTAs + 20 horse swatches are the only saturated colours; backgrounds are `$color-bg #f7f8fa` / `$color-surface #ffffff` / dashed `$color-border` |
| 8 | Console clean | Total 2 messages, 0 errors, 0 warnings (no Vuex strict-mode throws, no Sass deprecations) |
| 9 | Production build | `pnpm build` exit 0 (60 modules; CSS 4.72 kB; JS 80.42 kB); `dist/assets/*.css` contains both `#f7f8fa` (FOUND-03 regression) and `#0f766e` (newly bundled accent) |

## Gates Green Pre-Checkpoint

- `pnpm lint` exit 0
- `pnpm exec prettier --check src/` exit 0
- `pnpm type-check` exit 0 (vue-tsc strict)
- `pnpm test:unit` exit 0 (Tests 19 passed across 4 files)
- `pnpm build` exit 0 (60 modules)
- `pnpm lint:store` exit 0 (STATE-03 — zero direct store.state assignments)
- FOUND-03 regression: `grep -q '#' dist/assets/*.css` ✓
- Anti-pattern grep #1 (no raw hex in `<style>`) clean across all 3 placeholder/layout components + App.vue
- Anti-pattern grep #10 (no race/program/results state wiring in placeholders) clean

## Deviations

None. The two raw-px literals in placeholders (`1px dashed $color-border`, `min-height: 320px`) are pre-acknowledged by the plan-checker as informational — not blocking, since UI-SPEC's anti-pattern enforcement grep is hex-only.

## Phase 2 Final REQ Matrix

| REQ | Where Delivered | Verified By |
|-----|-----------------|-------------|
| HORSE-01 | Plan 02-01 (HORSE_COLORS, HORSE_NAMES) + Plan 02-03 (seed action) + Plan 02-04 (dispatch on boot) | 20 unique-coloured Horse objects in store, condition 5-98 visible in DOM |
| HORSE-02 | Plan 02-03 (HorseListRow rendering name/condition/swatch) | Screenshot shows all three columns rendered for each row |
| HORSE-03 | Plan 02-03 (HorseList scrollable + sticky header) | scrollTop=166 / scrollHeight=919 / clientHeight=753 — overflow active, sticky header stays pinned |
| UI-01 | Plan 02-02 (AppHeader sticky top bar + 2 AppButtons) | `position: sticky; height: 56px; z-index: 10`; both buttons enabled with $color-accent bg |
| UI-02 | Plan 02-04 (AppLayout 3-column grid) | `grid-template-columns: 280px 1fr 360px` confirmed at 1440px |
| UI-03 | Plan 02-01 (full token set) + Plan 02-02 + 02-03 + 02-04 (consumers) | Visual: only teal CTAs + horse swatches are saturated; everything else is neutral surface/border/text |
| UI-04 | Plan 02-01 ($app-min-width token) + Plan 02-04 (.app-shell min-width wiring) | At 1440px: no h-scroll. At 1100px: h-scroll appears as intended. |

## Next

Phase 2 ready for `gsd-verifier`. Recommend running it before advancing to Phase 3 (Program Generation & Panel) so the final 8/8 must-haves matrix is locked.

`/clear` then: `/gsd-execute-phase 3` after `gsd-new-project` workflow advances the next-phase pointer (handled by `gsd-sdk query phase.complete 2`).
