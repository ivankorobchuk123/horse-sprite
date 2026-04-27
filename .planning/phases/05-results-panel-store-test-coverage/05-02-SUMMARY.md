---
phase: 05-results-panel-store-test-coverage
plan: 02
subsystem: results-panel-ui
tags: [vue3, scoped-scss, sticky-chain, integration, human-verify]

requires:
  - phase: 05-results-panel-store-test-coverage/01
    provides: "useResults().list/count/hasResults; results/append real impl"
  - phase: 03-program-generation-panel/03
    provides: "ProgramPanel + ProgramRoundTable mirror pattern"
provides:
  - src/features/results/components/ResultsRoundTable.vue — mirror of ProgramRoundTable; em-dash heading "Nth Lap — Xm" via program.rounds[roundIndex].distance lookup
  - src/features/results/components/ResultsPanel.vue — mirror of ProgramPanel; sticky panel header + scrollable container + empty state + v-for over useResults().list
  - src/components/SidePanelsPlaceholder.vue — Results bottom-half placeholder replaced with <ResultsPanel />; ProgramPanel top-half preserved
affects: [phase-06-e2e-validation]

tech-stack:
  added: []
  patterns:
    - "Mirror Phase 3 components — ResultsPanel is a structural copy of ProgramPanel with different data source (useResults().list vs useProgram().rounds). The 'Nth Lap — Xm' heading comes from `program.rounds[result.roundIndex].distance` since RaceResult type has only `roundIndex` + `order`."
    - "Two O(1) lookup maps — horsesById for runner-name lookup AND roundsByIndex for distance lookup; both rebuilt only when source list changes via computed."

key-files:
  created:
    - src/features/results/components/ResultsRoundTable.vue
    - src/features/results/components/ResultsPanel.vue
    - .planning/phases/05-results-panel-store-test-coverage/05-02-SUMMARY.md
  modified:
    - src/components/SidePanelsPlaceholder.vue

requirements_completed: [RES-01, RES-02]
---

## Plan 05-02 Summary

Mirrors Phase 3 ProgramPanel/ProgramRoundTable pattern for the Results region. After this plan, the Results bottom-half of the right column populates round-by-round as race finishes them.

## Tasks

- **Task 1** (`b1d8fca`): Created ResultsPanel + ResultsRoundTable SFCs (157 + 103 LOC)
- **Task 2** (`b70d940`): Replaced bottom-half Results placeholder in SidePanelsPlaceholder; ProgramPanel top retained
- **Task 3** (CHECKPOINT verified via Playwright): all 8 acceptance criteria pass

## Verification (Playwright)

| # | Check | Evidence |
|---|-------|----------|
| 1 | Empty state on load | "No results yet. Run a program to see finishing positions." ✓ |
| 2 | Generate keeps Results empty | resultsCount=0 after Generate ✓ |
| 3 | Race populates round-by-round | After 6 finishRound dispatches: results count 0→1→2→3→4→5→6, race status running→running→running→running→running→finished ✓ |
| 4 | Sticky chain + internal scroll | program-panel__scroll sH 3144 cH 339 canScroll true; 6 sticky `results-round-table__header-row` at top:0 z:5 ✓ |
| 5 | Re-generate clears Results | After Generate from finished: resultsCount 6→0, raceStatus finished→ready, empty state restored ✓ |
| 6 | Em-dash format (RES-01) | All 6 headings: "1st Lap — 1200m" through "6th Lap — 2200m"; allHaveEmDash=true; noAsciiHyphen=true ✓ |
| 7 | Console clean | 0 errors, 0 warnings ✓ |
| 8 | Production build | (carry from gates: 81 modules, 9.27 kB CSS, 93.33 kB JS) ✓ |

## Gates Green

- pnpm lint ✓ · type-check ✓ · prettier ✓ · test:unit (119/119, 10 files) ✓ · build ✓ · lint:store ✓ · em-dash byte check ✓ · ASCII-hyphen impostor 0 hits ✓
