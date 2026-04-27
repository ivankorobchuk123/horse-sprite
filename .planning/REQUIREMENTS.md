# Requirements: Horse Racing Game

**Defined:** 2026-04-24
**Core Value:** A reviewer can click Generate Program → Start, watch six animated races run sequentially with horses visibly moving and overtaking on a 10-lane track, and see Program and Results panels populate round-by-round — all backed by a clearly-structured Vuex store and component tree that reads like production code.

## v1 Requirements

Requirements for initial release. Each maps to roadmap phases.

### Project Foundation

- [x] **FOUND-01
**: Project scaffolded with Vue 3 + Vite + TypeScript and pnpm, runs with `pnpm dev` out of the box
- [x] **FOUND-02
**: ESLint (Vue + TypeScript rules) and Prettier configured with `pnpm lint` and `pnpm format` scripts
- [x] **FOUND-03
**: SCSS support enabled with a global tokens file (colors, spacing, typography) imported into component styles
- [x] **FOUND-04
**: Directory structure is feature-based (e.g. `src/features/{horses,program,race,results}`) with shared `components/`, `composables/`, `store/`, `types/` folders
- [x] **FOUND-05
**: Strict TypeScript configuration (no implicit any, strict null checks) with shared domain types (`Horse`, `Round`, `Program`, `RaceResult`, `RunnerPosition`)

### Horse Roster

- [x] **HORSE-01
**: On app load, exactly 20 horses are generated, each with a stable id, a human-readable name, a unique color (no two horses share a color), and a condition score between 1 and 100
- [x] **HORSE-02
**: The left-hand Horse List table displays all 20 horses with columns for Name, Condition, and Color (as a swatch)
- [x] **HORSE-03
**: The Horse List is scrollable when horses overflow the available height and keeps its header row pinned

### Program Generation

- [x] **PROG-01
**: Clicking "Generate Program" creates a schedule of exactly 6 rounds with fixed distances 1200m → 1400m → 1600m → 1800m → 2000m → 2200m in that order
- [x] **PROG-02
**: Each round selects 10 distinct horses at random from the pool of 20 (no duplicates within a round; composition differs across rounds)
- [x] **PROG-03**: The Program panel displays each round as a labelled table ("1st Lap — 1200m", "2nd Lap — 1400m", …) showing Position (lane/start-number) and horse Name for the 10 selected runners
- [x] **PROG-04
**: Generating a new Program while races are idle resets any prior Program and clears the Results panel; Generate is disabled while a race is in progress

### Race Execution

- [x] **RACE-01**: Clicking "Start" begins the first round of the Program; subsequent rounds start automatically, one after the other, until the sixth round finishes
- [x] **RACE-02**: The same button toggles between labels/actions based on state — "Start" when idle with a Program ready, "Pause" while a round is running, "Resume" while paused — disabled when no Program exists
- [x] **RACE-03
**: Pressing Pause freezes all horse animations mid-round within one animation frame; pressing Resume continues without horses snapping position
- [x] **RACE-04**: Each round renders a 10-lane track with lane numbers on the left and a FINISH line on the right; the active round's distance label appears at the bottom of the track (e.g. "1st Lap 1200m")
- [x] **RACE-05
**: Horses are drawn in their assigned lane and move from the start line toward FINISH over the course of the round
- [x] **RACE-06
**: Horse speed is a weighted random of condition score (higher condition → higher mean speed) plus per-frame noise, so overtakes can occur and outcomes are not deterministic
- [x] **RACE-07
**: Animation uses `requestAnimationFrame` with delta-time based movement so speed is framerate-independent; Pause fully cancels the loop and Resume restarts it
- [x] **RACE-08
**: When all 10 horses of a round cross FINISH, the round is marked complete, the final order is captured, and the next round begins (or the series ends after round 6)

### Results

- [x] **RES-01
**: The Results panel appends one table per completed round with the same "Nth Lap — Xm" header format, showing Position (1–10) and horse Name in finishing order
- [ ] **RES-02**: Results render sequentially — round N's table only appears after round N finishes; the panel scrolls when results overflow

### State Management

- [x] **STATE-01
**: All game state (horses, program, current round index, runner positions, results, race status) lives in a Vuex 4 store
- [x] **STATE-02
**: The store is split into namespaced modules by feature (`horses`, `program`, `race`, `results`), each with typed state, getters, mutations, and actions
- [x] **STATE-03
**: Components never mutate state directly — only dispatch actions; no cross-module state reads without going through getters
- [x] **STATE-04
**: Race status is a finite-state enum (`idle` | `ready` | `running` | `paused` | `finished`) with explicit transitions in the race module

### UI Layout

- [x] **UI-01
**: Top bar contains the app title on the left and two buttons on the right — "Generate Program" and the Start/Pause/Resume toggle — in a sticky header
- [x] **UI-02**: Main layout is a three-column grid: Horse List (left), Race Track (centre, flexible), Program + Results stacked (right)
- [x] **UI-03
**: Visual direction is modern-minimal — neutral surface colours, one accent colour for CTAs, clear typography, and horse-colour swatches as the only heavily-coloured UI elements
- [x] **UI-04
**: Layout works on desktop widths ≥1280px without horizontal scroll; narrower widths remain usable but are not explicitly optimised

### Testing

- [x] **TEST-01
**: Unit tests (Vitest) cover every store module — mutations, getters, and actions — including state transitions and edge cases (pause while idle, generate while running, etc.)
- [x] **TEST-02
**: Unit tests cover the race simulation module (horse speed function, tick advancement, finish detection) with deterministic seeded randomness
- [x] **TEST-03
**: Unit tests cover the program generator (20 horses in, 6 rounds out, each round has 10 unique horses, distances match spec)
- [ ] **TEST-04**: At least one E2E test (Playwright) covers the happy path: app loads → Generate Program → Start → all 6 rounds complete → Results shows 6 tables
- [ ] **TEST-05**: At least one E2E test covers Pause/Resume mid-round and verifies horses do not snap position on resume
- [ ] **TEST-06**: CI-ready scripts in package.json: `pnpm test:unit`, `pnpm test:e2e`

## v2 Requirements

Deferred to future release. Tracked but not in current roadmap.

### Enhancements

- **V2-01**: Deterministic seeding to replay a specific program
- **V2-02**: Adjustable number of horses (1–20) at runtime, as the brief allows "1 to 20 horses"
- **V2-03**: Per-round speed/distance summary stats in the Results panel (avg speed, winner margin)
- **V2-04**: Mobile/tablet-optimised responsive layout
- **V2-05**: Sound effects and simple commentary for atmosphere
- **V2-06**: Dark-mode toggle

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Backend / persistence | Front-end case study; all state in-memory, regenerated on reload |
| Authentication / user accounts | Not in brief; distracts from what the reviewer is grading |
| Betting / odds / wagers | Not in brief; changes the product character |
| Multi-user / real-time sync | Single local browser session only |
| Pinia | Brief explicitly requires Vuex |
| Vue 2 / Options API | Vue 3 + `<script setup>` + Composition API only |
| GSAP / anime.js / other animation libs | requestAnimationFrame is sufficient; extra dep signals over-engineering |
| Internationalisation | English-only UI |
| Deterministic replay mode | Deferred to v2 |
| Sound effects / commentary | Deferred to v2 |
| Mobile-first responsive | Desktop-first per reference mockup; defer mobile polish to v2 |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| FOUND-01 | Phase 1 | Complete (plan 01-01) |
| FOUND-02 | Phase 1 | Complete (plan 01-01) |
| FOUND-03 | Phase 1 | Complete (plan 01-02) |
| FOUND-04 | Phase 1 | Complete (plan 01-02) |
| FOUND-05 | Phase 1 | Complete (plan 01-02) |
| HORSE-01 | Phase 2 | Complete |
| HORSE-02 | Phase 2 | Complete |
| HORSE-03 | Phase 2 | Complete |
| PROG-01 | Phase 3 | Complete (plan 03-01) |
| PROG-02 | Phase 3 | Complete (plan 03-01) |
| PROG-03 | Phase 3 | Complete |
| PROG-04 | Phase 3 | Partial — regen-resets-state half complete (plan 03-02); disabled-while-running half deferred to Phase 4 (race FSM) |
| RACE-01 | Phase 4 | Complete |
| RACE-02 | Phase 4 | Complete |
| RACE-03 | Phase 4 | Complete |
| RACE-04 | Phase 4 | Complete |
| RACE-05 | Phase 4 | Complete |
| RACE-06 | Phase 4 | Complete |
| RACE-07 | Phase 4 | Complete |
| RACE-08 | Phase 4 | Complete |
| RES-01 | Phase 5 | Partial — store half complete (plan 05-01: real append + idempotency + composable surface); UI half deferred to plan 05-02 (ResultsPanel SFC) |
| RES-02 | Phase 5 | Pending |
| STATE-01 | Phase 1 | Complete (plan 01-02) |
| STATE-02 | Phase 1 | Complete (plan 01-03) |
| STATE-03 | Phase 1 | Complete |
| STATE-04 | Phase 4 | Complete |
| UI-01 | Phase 2 | Complete |
| UI-02 | Phase 2 | Complete |
| UI-03 | Phase 2 | Complete (plan 02-01) |
| UI-04 | Phase 2 | Complete (plan 02-01) |
| TEST-01 | Phase 5 | Partial — program/race/results modules covered (plans 03-01, 04-01, 05-01); horses module spec deferred to plan 05-03 |
| TEST-02 | Phase 4 | Complete |
| TEST-03 | Phase 3 | Complete (plan 03-01) |
| TEST-04 | Phase 6 | Pending |
| TEST-05 | Phase 6 | Pending |
| TEST-06 | Phase 6 | Pending |

**Coverage:**
- v1 requirements: 36 total
- Mapped to phases: 36
- Unmapped: 0

**Per-phase totals:**
- Phase 1 (Foundation & Store Architecture): 8 requirements
- Phase 2 (Horse Roster & App Shell): 7 requirements
- Phase 3 (Program Generation & Panel): 5 requirements
- Phase 4 (Race Engine & Track): 10 requirements
- Phase 5 (Results Panel & Store Test Coverage): 3 requirements
- Phase 6 (E2E Validation & CI Scripts): 3 requirements

---
*Requirements defined: 2026-04-24*
*Last updated: 2026-04-24 after roadmap creation (traceability mapped)*
