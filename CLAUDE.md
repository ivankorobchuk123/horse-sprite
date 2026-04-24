# Horse Racing Game

Front-end case study for Insider: interactive horse racing simulator in Vue 3.

## Project

- **Product:** 20 horses, 6-round program at increasing distances (1200 → 2200m), animated race with Pause/Resume, Program + Results panels
- **Stack:** Vue 3 + Vuex 4 + TypeScript + Vite + pnpm · SCSS (scoped + global tokens) · ESLint + Prettier · Vitest (unit) + Playwright (E2E)
- **Not in scope:** backend, auth, betting, Pinia, Vue 2 / Options API, animation libraries, mobile-first, i18n

See `.planning/PROJECT.md` for the full project context and `.planning/REQUIREMENTS.md` for the 36 v1 requirements.

## GSD Workflow

This project is managed with the GSD (Get Shit Done) planning workflow. Key artefacts:

- `.planning/PROJECT.md` — project context, core value, key decisions
- `.planning/REQUIREMENTS.md` — v1 requirements with REQ-IDs and traceability
- `.planning/ROADMAP.md` — 6-phase breakdown
- `.planning/STATE.md` — current project state pointer
- `.planning/phases/` — per-phase research, plans, and execution artefacts (created as each phase runs)
- `.planning/config.json` — workflow preferences (mode, granularity, model profile, agents enabled)

### How to proceed

- **Next step:** `/gsd-plan-phase 1` to plan Phase 1 (Foundation & Store Architecture), or `/gsd-discuss-phase 1` for a pre-plan context gathering round
- **Always current work:** `/gsd-progress` or `/gsd-next` to see what comes next
- **When starting a new session:** `/gsd-resume-work` restores context

### Commit discipline

GSD produces atomic commits per artefact. Do not squash during a phase — the audit trail is part of the submission. Use `/gsd-pr-branch` to build a clean review branch that filters out `.planning/` commits when you're ready to hand the code to the reviewer.

## Architecture guardrails

- Feature-based folders: `src/features/{horses,program,race,results}` with shared `components/`, `composables/`, `store/`, `types/`
- Strict TypeScript — no implicit any, strict null checks, shared domain types (`Horse`, `Round`, `Program`, `RaceResult`, `RunnerPosition`)
- Vuex 4 with four namespaced modules (`horses`, `program`, `race`, `results`); components dispatch actions only, never mutate state directly
- Race status is a finite-state enum (`idle | ready | running | paused | finished`) with explicit transitions
- Animation via `requestAnimationFrame` with delta-time — no animation libraries, no CSS-transition-driven race
- Unit tests ship alongside the feature phase that introduces the logic; E2E closes Phase 6
