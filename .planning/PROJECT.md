# Horse Racing Game

## What This Is

Interactive horse racing simulator built as a Vue.js front-end case study for Insider. Generates a field of 20 uniquely coloured horses with condition scores, schedules a six-round program at increasing distances (1200m → 2200m), and animates each race on a lane-based track with live Program/Results panels. The deliverable demonstrates clean, large-scale Vue architecture — not a production gambling product.

## Core Value

A reviewer can click **Generate Program → Start**, watch six animated races run sequentially with horses visibly moving and overtaking on a 10-lane track, and see Program and Results panels populate round-by-round — all backed by a clearly-structured Vuex store and component tree that reads like production code.

## Requirements

### Validated

<!-- Shipped and confirmed valuable. -->

- ✓ Vuex 4 store wired with four namespaced modules (`horses`, `program`, `race`, `results`), strict-mode guard, and a typed `useStore()` composable — Phase 1
- ✓ Feature-based component structure (`src/features/*`) + shared `components/`, `composables/`, `store/`, `types/` dirs in place — Phase 1
- ✓ Strict-TS scaffold with ESLint flat config, Prettier, SCSS tokens, and a structural "no direct store mutation" guard passing on every build — Phase 1

### Active

<!-- Current scope. Building toward these. -->

- [ ] Horse roster of 20 horses, each with unique colour and condition score 1–100
- [ ] "Generate Program" creates a 6-round schedule; each round picks 10 random horses from the 20 and has a fixed distance (1200 / 1400 / 1600 / 1800 / 2000 / 2200 m)
- [ ] "Start" runs rounds one at a time, sequentially, with Pause/Resume toggle on the same button
- [ ] Horse movement animated with requestAnimationFrame on a lane-based track; speed derives from condition score + random noise (weighted random, not deterministic)
- [ ] Program panel shows the scheduled field for each round (position on grid, horse name)
- [ ] Results panel updates after each round finishes with final finishing order
- [ ] Modern minimal visual design (not a 1:1 copy of the reference mockup, but same information architecture)
- [ ] Unit tests (Vitest) for race simulation and store logic
- [ ] E2E tests (Playwright) covering the Generate → Start → Complete happy path

### Out of Scope

<!-- Explicit boundaries. Includes reasoning to prevent re-adding. -->

- Backend / persistence — this is a front-end case study; all state is in-memory and regenerated on reload
- Betting, wagers, odds calculation — not in the brief, would distort scope
- Authentication, user accounts — not in the brief
- Multi-user / real-time sync — single local browser session only
- Sound effects / commentary — not requested, adds polish without demonstrating what reviewer is grading
- Mobile-first responsive design — reference mockup is desktop-oriented; we will be desktop-first and degrade gracefully but not optimise for small screens
- Internationalisation — English-only UI
- Deterministic seeding / replay mode — races are fresh random each run
- Vue 2 / Options API — Vue 3 + `<script setup>` + Composition API throughout
- Pinia — TZ specifies Vuex, switching would cost points with the reviewer

## Context

- **Purpose:** submission for a Vue.js front-end role at Insider. Code quality and architecture are being graded alongside feature completeness. The line in the brief — "as if for a large-scale project" — is load-bearing.
- **Reference mockup** (from the PDF): horizontal layout with `Horse List (1–20)` table on the left, a 10-lane track with lane numbers and a FINISH line in the middle, and two stacked tables on the right — `Program` (scheduled rounds) and `Results` (finished rounds). Top bar shows title + `GENERATE PROGRAM` + `START / PAUSE` buttons.
- **Domain note:** a "race" in the brief refers to the entire event of 6 rounds; individual "rounds" are the 6 separate heats. This doc uses *round* for a single heat and *program* for the schedule of 6 rounds.
- **Bonus scope** (unit + E2E) is being treated as required here since user has a few days and wants to stand out.
- **Deadline:** several days from 2026-04-24.

## Constraints

- **Tech stack:** Vue 3 + Vuex 4 + TypeScript + Vite + pnpm — Vuex is explicitly required by the brief; Vue 3 + Vite is the current supported toolchain; TypeScript signals large-scale readiness.
- **Styling:** SCSS with scoped component styles + a small global token file — standard for enterprise Vue codebases.
- **Animation:** requestAnimationFrame loop — allows non-linear speed, overtakes mid-race, and clean pause/resume. No animation libraries (no GSAP/Anime).
- **Race logic:** weighted random — higher condition gives higher mean speed but outcome is not deterministic. Keeps races visually interesting and makes condition meaningful.
- **Tooling:** ESLint (vue + ts rules) + Prettier configured from day one — clean commits are part of the signal.
- **No external runtime deps** beyond Vue ecosystem essentials (Vue, Vuex, vue-router if needed). Test deps only: Vitest, @vue/test-utils, Playwright.

## Key Decisions

<!-- Decisions that constrain future work. Add throughout project lifecycle. -->

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Vue 3 + Vuex 4 (not Pinia) | TZ explicitly requires Vuex; deviating risks reviewer marking it down | — Pending |
| TypeScript throughout | Signals "large-scale" readiness, catches model shape bugs early (Horse/Round/Result) | — Pending |
| Weighted random simulation (condition biases speed with noise) | Condition score must mean something, but races need drama; deterministic is boring | — Pending |
| requestAnimationFrame over CSS transitions | Needed for pause/resume mid-race and variable per-horse speed | — Pending |
| Modern-minimal visual design (deviation from reference mockup) | Reviewer said "clean and maintainable" — polish reads as care, but we keep the same information architecture so nothing is hidden | ⚠️ Revisit — reviewer may prefer literal mockup match |
| Unit + E2E both included | User has a few days and wants to stand out; bonus items are low-risk-high-signal | — Pending |
| Feature-based folder structure (not type-based) | Scales better, recommended by Vue style guide for large projects | — Pending |
| Single Vuex store split into modules (horses, program, race, results) | Demonstrates store modularisation, a common "large-scale" expectation | — Pending |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-04-24 after Phase 1 (Foundation & Store Architecture)*
