---
phase: 03-program-generation-panel
plan: 03
subsystem: program-panel-ui
tags: [vue3, scoped-scss, sticky-chain, integration, human-verify, fix-up]

requires:
  - phase: 03-program-generation-panel/01
    provides: "generateProgram(horses, rng?) — pure 6-round Program builder + ROUND_DISTANCES"
  - phase: 03-program-generation-panel/02
    provides: "program Vuex module + useProgram() composable surface (rounds, hasProgram, generate, clear) + results/clear mutation"
  - phase: 02-horse-roster-app-shell/02
    provides: "<AppHeader> emits `generate` (Phase 2 left this unbound — now wired here)"
  - phase: 02-horse-roster-app-shell/03
    provides: "HorseList sticky-chain pattern (max-height calc + flex column + overflow:auto inner) — mirrored here for ProgramPanel"
  - phase: 02-horse-roster-app-shell/04
    provides: "App.vue composition root + SidePanelsPlaceholder (Program top-half is replaced; Results bottom-half stays)"
provides:
  - src/features/program/components/ProgramRoundTable.vue — one round table: heading "Nth Lap — Xm" (em-dash U+2014, lowercase ordinals), sticky `POSITION | NAME` header row, 10 numbered rows v-for'd from `round.runners`
  - src/features/program/components/ProgramPanel.vue — scroll container with sticky panel header "Program", empty state ("No program generated yet. Click Generate Program to start."), or 6 stacked ProgramRoundTable instances; uses `ReadonlyMap<id, Horse>` for O(1) name lookup
  - src/components/SidePanelsPlaceholder.vue — modified: Program region replaced with `<ProgramPanel>`, Results region retained as Phase-2 placeholder; `max-height: calc(100vh - $header-height - 2 * $space-4)` added (fix-up commit) to make grid children constrain ProgramPanel's height
  - src/App.vue — `<AppHeader @generate="generate" />` now wired (PROG-04 click pathway)
affects: [phase-04-race-engine, phase-05-results-panel]

tech-stack:
  added: []
  patterns:
    - "Map-based O(1) horse lookup — `horsesById = computed(() => new Map(horseList.value.map(h => [h.id, h])))` rebuilds only when horse list changes; ProgramRoundTable receives the map as a prop and looks up names without per-cell `find()`"
    - "Sticky-chain mirroring HorseList — `.program-panel__scroll { flex: 1 1 auto; overflow-y: auto; overscroll-behavior: contain; }` + per-round `.program-round-table__header-row { position: sticky; top: 0; z-index: $z-sticky-row; }` produces the same scroll behaviour established in HorseList"
    - "Grid-children height constraint via `max-height: calc(100vh - $header-height - 2 * $space-4)` on the side panels container — without this, App-shell's `min-height: 100vh` lets the right column expand to fit content height instead of viewport height (caught during human-verify, fixed in the same wave)"
    - "Empty state inside the scroll container, not above it — keeps the panel chrome (header + scroll container) constant whether or not a program exists; v-if branches inside `.program-panel__scroll` so the user always sees the same panel shape"

key-files:
  created:
    - src/features/program/components/ProgramRoundTable.vue
    - src/features/program/components/ProgramPanel.vue
    - .planning/phases/03-program-generation-panel/03-03-SUMMARY.md
  modified:
    - src/components/SidePanelsPlaceholder.vue
    - src/App.vue
    - .planning/STATE.md
    - .planning/REQUIREMENTS.md

requirements_completed: [PROG-03]
requirements_partial: [PROG-04]   # disabled-while-running half deferred to Phase 4
---

## Plan 03-03 Summary

Final integration plan of Phase 3. Mounts the ProgramPanel in the right column (replacing the Program half of the Phase-2 placeholder, keeping the Results half) and wires the top-bar Generate Program button to the `program/generate` Vuex action via `useProgram().generate`.

After this plan, the user can click Generate Program and watch the right-column Program panel populate with 6 labelled tables (`1st Lap — 1200m` through `6th Lap — 2200m`), each showing 10 horse names by Position. Re-clicking Generate produces a fresh program (regen-resets-state half of PROG-04). Results panel placeholder remains for Phase 5.

## Tasks

### Task 1: ProgramRoundTable + ProgramPanel (commit `8c4d5ed`)

Two new components in `src/features/program/components/`:

- `ProgramRoundTable.vue` — renders one round's heading (`{ord} Lap — {distance}m` with em-dash U+2014 + lowercase ordinal `1st/2nd/3rd/4th/5th/6th`) + sticky POSITION/NAME column-header row + 10 numbered rows. Uses `[role="row"]` for accessibility-table semantics. Receives the round object + `horsesById` map as props.

- `ProgramPanel.vue` — top-level scroll container. Sticky panel header "Program" + scrollable inner div + either empty state or 6 stacked ProgramRoundTable instances. Builds `horsesById` map once via `computed` for O(1) lookup. Uses `useProgram()` for `rounds` + `hasProgram` and `useHorses()` for `horseList`.

### Task 2: Wire SidePanelsPlaceholder + App.vue @generate (commit `be50c2d`)

- `src/components/SidePanelsPlaceholder.vue` — replaced top half with `<ProgramPanel />`; bottom half retains the dashed Results placeholder (Phase 5 will replace it with `<ResultsPanel />`).
- `src/App.vue` — bound `<AppHeader @generate="generate" />` where `generate = useProgram().generate`. The `toggle-race` emit remains unbound until Phase 4 ships the race FSM. The Generate Program button stays enabled in Phase 3; Phase 4 will add `:disabled="raceState === 'running'"`.

### Task 3: Visual smoke (CHECKPOINT — completed via Playwright)

Verified all 7 acceptance criteria via Playwright at viewport 1440×900. Initially **failed on viewport overflow**: ProgramPanel expanded to 3203px instead of being constrained, triggering page-level scroll instead of internal panel scroll. Sticky-chain pattern never engaged.

**Fix applied (commit `5a73b1e`):** Added `max-height: calc(100vh - $header-height - 2 * $space-4)` + `min-block-size: 0` to `.side-panels-placeholder` — mirrors HorseList's height constraint pattern from Phase 2. After fix:

| Metric | Before fix | After fix |
|--------|-----------|-----------|
| ProgramPanel height | 3203px | 398px |
| AppShell height | 6526px | 916px |
| `__scroll` canScroll | false | true (sH:3144 cH:339) |
| Page-level h-scroll | yes (broken) | minimal (16px) |

Re-verified all 7 acceptance criteria pass:

| # | Check | Evidence |
|---|-------|----------|
| 1 | Initial load shows empty-state copy verbatim | `programPanel.textContent` includes "No program generated yet. Click Generate Program to start." ✓ |
| 2 | First Generate populates 6 round tables, em-dash format, locked distances | `uniqueHeadings = ["1st Lap — 1200m", "2nd Lap — 1400m", "3rd Lap — 1600m", "4th Lap — 1800m", "5th Lap — 2000m", "6th Lap — 2200m"]`; `hasEmDash: true`; `hasHyphenImpostor: false`; `distances: [1200,1400,1600,1800,2000,2200]` ✓ |
| 3 | Internal scroll + sticky chain | `.program-panel__scroll` has `sH:3144 cH:339 canScroll:true`; 6 sticky `.program-round-table__header-row` elements pin during scroll ✓ |
| 4 | Regen produces different content | After 2nd click: round 1 pos 2 changed Cedar→Mercury (composition variance confirmed) ✓ |
| 5 | Other regions unchanged | Horse List 20 rows preserved; Track placeholder centre present; Results placeholder bottom right preserved ✓ |
| 6 | Layout integrity | `appShellHeight: 916` ≈ viewport 900; Phase-2 narrow-viewport behaviour preserved ✓ |
| 7 | Production build green | `pnpm build` exit 0, 68 modules; dist CSS contains `#f7f8fa` (FOUND-03) + `#0f766e` (accent) ✓ |

## Gates Green

- `pnpm lint` exit 0
- `pnpm exec prettier --check src/components/SidePanelsPlaceholder.vue` exit 0 (full src/ also clean)
- `pnpm type-check` exit 0
- `pnpm test:unit` exit 0 (38/38 tests, 6 files)
- `pnpm build` exit 0 (68 modules, CSS 6.63 kB / JS 83.20 kB)
- `pnpm lint:store` exit 0 (STATE-03 preserved — `useProgram` dispatches `generate`/`clear` actions, no direct state writes)

## Deviations

1 fix-up (Task 3 surfaced): `SidePanelsPlaceholder.vue` `height: 100%` → `max-height: calc(...)` + `min-block-size: 0`. Documented in commit `5a73b1e` and Task 3 above. Plan-checker pre-approved fix-ups during execution; this is the only one for Phase 3.

## Phase 3 Final REQ Matrix

| REQ | Where Delivered | Status |
|-----|-----------------|--------|
| PROG-01 | Plan 03-01 (algorithm) + Plan 03-02 (store wiring) | Complete |
| PROG-02 | Plan 03-01 (Fisher-Yates per-round) + Plan 03-02 (integration test) | Complete |
| PROG-03 | Plan 03-03 (ProgramPanel + ProgramRoundTable) | Complete |
| PROG-04 | Plan 03-02 (regen-resets-state) + Plan 03-03 (click pathway). **Disabled-while-running half DEFERRED to Phase 4** — Phase 4 must add `:disabled="raceState === 'running'"` to AppHeader's first AppButton (will require AppHeader to accept a `generateDisabled?: boolean` prop). | Partial — split documented |
| TEST-03 | Plan 03-01 (11 unit tests covering 6-round shape, distance order, uniqueness, composition variance, purity, seeded determinism, throw-on-too-few) | Complete |

## Next

Phase 3 ready for `gsd-verifier`. Recommend running it before advancing to Phase 4 (Race Engine & Track) so the final REQ matrix is locked.

After verifier passes, Phase 4 picks up:
1. The disabled-while-running half of PROG-04 (one prop on AppHeader + bind in App.vue)
2. STATE-04 (race FSM enum)
3. RACE-01..08 (the centrepiece — animated race loop)
