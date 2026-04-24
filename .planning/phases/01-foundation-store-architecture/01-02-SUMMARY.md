---
phase: 01-foundation-store-architecture
plan: 02
subsystem: infra
tags: [vue3, vuex4, typescript, scss, feature-folders, injection-key, strict-mode, tokens, additionalData, placeholders]

requires:
  - phase: 01-foundation-store-architecture/01
    provides: "Vue 3 + Vite 7.3 + TS 5.9 + pnpm scaffold with strict TS, flat ESLint 9, Prettier, Vitest, sass-embedded, vuex@4.1.0 installed, @/ alias wired"
provides:
  - Feature-based folder skeleton: src/features/{horses,program,race,results}/{components,composables,store} with .gitkeep placeholders
  - Shared src/components/, src/composables/, src/store/, src/types/ directories populated
  - src/types/index.ts — six canonical domain types (Horse, Round, Program, RaceResult, RunnerPosition, RaceStatus)
  - src/store/types.ts — RootState interface + four PLACEHOLDER module-state interfaces (HorsesState/ProgramState/RaceState/ResultsState) marked for plan-03 replacement
  - src/store/index.ts — createStore<RootState> with InjectionKey<Store<RootState>>, four namespaced PLACEHOLDER modules, strict: import.meta.env.DEV, typed useStore() helper
  - src/composables/useTypedStore.ts — canonical re-export of useStore/key/store/RootState
  - src/assets/styles/_tokens.scss — colour/spacing/typography/radius tokens
  - src/assets/styles/main.scss — global baseline consuming tokens via Vite additionalData
  - src/main.ts — wires store + key + global SCSS; token reaches dist CSS
affects: [01-03-vuex-modules, 01-04-app-vue-smoke-check, phase-02-horse-generation, phase-03-program, phase-04-race-simulation, phase-05-results-ui]

tech-stack:
  added: []
  patterns:
    - "InjectionKey<Store<RootState>>-based typed root store (research §Pattern 1). One root State interface, one InjectionKey, per-module Module<S, RootState>."
    - "strict: import.meta.env.DEV — mutations-only-via-commit enforced at runtime in dev; off in production for perf."
    - "SCSS tokens via Vite additionalData — @use \"@/assets/styles/tokens\" as *; auto-injected globally (no explicit @use inside each file)."
    - "Placeholder-module strategy — src/store/index.ts and src/store/types.ts each have a BEGIN/END PLACEHOLDER comment-fenced block so plan 03 can grep-find-and-replace when the feature modules land."
    - "Typed re-export composable (src/composables/useTypedStore.ts) — features import useStore from '@/composables/useTypedStore' rather than Vuex directly, giving us one place to add instrumentation or tighten typing later."

key-files:
  created:
    - src/types/index.ts
    - src/store/types.ts
    - src/store/index.ts
    - src/composables/useTypedStore.ts
    - src/assets/styles/_tokens.scss
    - src/assets/styles/main.scss
    - src/features/horses/.gitkeep (and 3 children)
    - src/features/program/.gitkeep (and 3 children)
    - src/features/race/.gitkeep (and 3 children)
    - src/features/results/.gitkeep (and 3 children)
    - src/components/.gitkeep
  modified:
    - src/main.ts
    - tsconfig.app.json

key-decisions:
  - "Used placeholder-module strategy in src/store/index.ts and src/store/types.ts rather than committing broken imports — plan 02 has to type-check green but plan 03's feature modules don't exist yet. Both placeholder blocks are fenced with BEGIN/END PLACEHOLDER comments for clean replacement."
  - "Added 'vuex' paths override in tsconfig.app.json (pointing at node_modules/vuex/types/index.d.ts) — auto-fix for vuex@4.1.0's package.json exports field omitting the 'types' condition, which causes TS7016 under moduleResolution:bundler."
  - "Decided NOT to put .gitkeep in src/composables/, src/store/, src/types/, or src/assets/styles/ — those directories receive real files in Task 2 of this same plan, so .gitkeep would be committed-and-immediately-obsolete."
  - "Kept main.scss importing tokens implicitly (via additionalData) rather than explicitly — proves the research §Pattern 6 pipeline end-to-end and matches how every future component's scoped <style lang=\"scss\"> will work."

patterns-established:
  - "Feature folders have the exact shape features/<name>/{components,composables,store} — plan 03 onward populates these, never reshapes."
  - "Domain types live in src/types/index.ts, never in per-feature files. Per-feature UI types may live locally but core domain (Horse/Round/Program/RaceResult/RunnerPosition/RaceStatus) is centralised."
  - "Plan 03's first action: replace the two PLACEHOLDER blocks in src/store/types.ts and src/store/index.ts with real imports from @/features/*/store/{types,index}. Greppable markers make this mechanical."

requirements-completed:
  - FOUND-03
  - FOUND-04
  - FOUND-05
  - STATE-01

duration: 3min
completed: 2026-04-24
---

# Phase 01 Plan 02: Store Skeleton, Domain Types, SCSS Tokens Summary

**Feature-based folder tree scaffolded with shared src/{components,composables,store,types}; six canonical domain types declared; typed Vuex 4 root store with InjectionKey + strict mode wired (placeholder modules pending plan 03); SCSS tokens reach dist CSS — all four tooling gates green.**

## Performance

- **Duration:** ~3 min
- **Started:** 2026-04-24T10:47:37Z
- **Completed:** 2026-04-24T10:50:43Z
- **Tasks:** 2 (both autonomous, no checkpoints)
- **Files created:** 23 (6 source files + 17 .gitkeep markers)
- **Files modified:** 2 (src/main.ts, tsconfig.app.json)

## Accomplishments

- FOUND-04 satisfied — full feature-based folder tree (`src/features/{horses,program,race,results}/{components,composables,store}` + shared `src/components/`, `src/composables/`, `src/store/`, `src/types/`) tracked in git via `.gitkeep` placeholders.
- FOUND-05 satisfied — `src/types/index.ts` exports exactly the six canonical domain types: `Horse`, `Round`, `Program`, `RaceResult`, `RunnerPosition`, `RaceStatus`. No extras.
- STATE-01 satisfied — `createStore<RootState>({ modules: {…four namespaced modules…}, strict: import.meta.env.DEV })` instantiated with `InjectionKey<Store<RootState>>`; typed `useStore()` helper exported.
- FOUND-03 satisfied — `_tokens.scss` auto-injected via Vite `additionalData`; `main.scss` consumes `$font-sans`/`$color-text`/`$color-bg` without an explicit `@use`; build pipeline proves tokens reach `dist/assets/*.css` as resolved hex values (`#f7f8fa`, `#1a1d23`).
- Placeholder-module strategy documented with greppable `BEGIN PLACEHOLDER` / `END PLACEHOLDER` comment fences in `src/store/index.ts` and `src/store/types.ts` so plan 03's first action can be a mechanical replace.

## Task Commits

Each task was committed atomically on branch `master`:

1. **Task 1: Scaffold feature-based folder tree and SCSS tokens** — `48ae271` (feat)
2. **Task 2: Domain types, typed Vuex root store, main.ts wiring** — `99b2ff7` (feat)

## Files Created/Modified

### Source
- `src/types/index.ts` — six canonical domain types with JSDoc describing invariants (1200/1400/1600/1800/2000/2200 distance literal union, lane 1..10, condition 1..100, RaceStatus FSM)
- `src/store/types.ts` — RootState + four PLACEHOLDER module-state interfaces (scheduled for plan-03 replacement)
- `src/store/index.ts` — createStore<RootState> with InjectionKey, typed Module<S, RootState> placeholders for horses/program/race/results (all `namespaced: true`), strict: import.meta.env.DEV, typed useStore() wrapper around baseUseStore(key)
- `src/composables/useTypedStore.ts` — canonical re-export: `export { useStore, key, store } from '@/store'` + `export type { RootState } from '@/store/types'`
- `src/main.ts` — `createApp(App).use(store, key).mount('#app')` + `import '@/assets/styles/main.scss'`

### Styles
- `src/assets/styles/_tokens.scss` — $color-bg/$color-surface/$color-text/$color-text-dim/$color-accent/$color-border + 6 spacing tokens + $font-sans + 3 font-size tokens + 2 radius tokens
- `src/assets/styles/main.scss` — universal border-box reset + html/body baseline (font-family/font-size/color/background) + #app min-height:100vh

### Placeholders
- `src/features/horses/{,/components,/composables,/store}/.gitkeep` (4 files)
- `src/features/program/{,/components,/composables,/store}/.gitkeep` (4 files)
- `src/features/race/{,/components,/composables,/store}/.gitkeep` (4 files)
- `src/features/results/{,/components,/composables,/store}/.gitkeep` (4 files)
- `src/components/.gitkeep` (1 file)

### Config
- `tsconfig.app.json` — added `"vuex": ["./node_modules/vuex/types/index.d.ts"]` paths override

## Decisions Made

| Decision | Rationale |
|----------|-----------|
| Placeholder modules inside src/store/index.ts rather than stubbing feature modules | Plan 03 owns the feature-module files; this plan creating them and plan 03 rewriting them would make plan 03 a churn commit. Placeholder fencing gives plan 03 a clean mechanical replace. |
| `tsconfig.app.json` paths override for `vuex` | vuex@4.1.0's `exports` field lacks a `"types"` condition, so under `moduleResolution: bundler` TS emits TS7016 "Could not find a declaration file for module 'vuex'". The paths override points TS at the bundled `types/index.d.ts` without patching `node_modules` or switching to `moduleResolution: node`. Reviewer-friendly one-liner change. |
| Omit `.gitkeep` from `src/composables/`, `src/store/`, `src/types/`, `src/assets/styles/` | Those directories receive real files in this same plan's Task 2; a `.gitkeep` would be commit noise. |
| main.scss references tokens implicitly (no `@use` inside the file) | Proves the `additionalData` pipeline end-to-end — if plan 04 adds a component `<style lang="scss" scoped>` block and references `$color-accent`, it will Just Work the same way. |
| Placeholder modules use realistic initial state (race: `status: 'idle'`, `currentRoundIndex: -1`) | Even though plan 03 replaces these, using the final resting shape exercises the RaceStatus union type import (via `import('@/types').RaceStatus`) so Task 2's verify catches type drift immediately. |

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Added `vuex` paths override in tsconfig.app.json**
- **Found during:** Task 2 (type-check gate)
- **Issue:** `pnpm type-check` failed with TS7016 on `src/store/index.ts` lines 6-7 (`import type { Module } from 'vuex'` + `import { createStore, Store, useStore as baseUseStore } from 'vuex'`): *"Could not find a declaration file for module 'vuex'. '…/vuex/dist/vuex.mjs' implicitly has an 'any' type. There are types at '…/vuex/types/index.d.ts', but this result could not be resolved when respecting package.json 'exports'."* This is the well-known vuex@4.1.0 + `moduleResolution: bundler` interaction: vuex's `package.json` `"exports"` field exposes `module`/`require`/`import` conditions but omits `"types"`, so TS can't find the declaration file under strict export resolution.
- **Fix:** Added `"vuex": ["./node_modules/vuex/types/index.d.ts"]` under `compilerOptions.paths` in `tsconfig.app.json`. This steers TS directly at the bundled `.d.ts` without patching `node_modules` or weakening `moduleResolution`.
- **Files modified:** `tsconfig.app.json`
- **Verification:** `pnpm type-check` exit 0; `pnpm build` exit 0 (build was never affected — Vite resolves the `module` / `import` JS entries fine, this was a pure TS-resolution issue).
- **Committed in:** `99b2ff7` (Task 2 commit)

---

**Total deviations:** 1 auto-fixed (Rule 3 blocking).
**Impact on plan:** Zero scope creep — the paths override is a one-line mitigation for a known package.json authoring oversight in vuex@4.1.0 (which is in maintenance mode and will not ship a fix). Plan's intent preserved byte-for-byte: still vuex@^4, still `createStore`, still `InjectionKey<Store<RootState>>`, still namespaced modules.

## Issues Encountered

- vuex@4.1.0 `exports`-field types bug — auto-fixed as documented above. Worth recording as a project-level gotcha: if future plans add a second library with the same `exports`-but-no-`types` shape, the same tsconfig paths pattern applies.

## User Setup Required

None — all configuration lives inside the repo.

## Next Phase Readiness

- Plan 03 can start immediately. Its first action should be to replace the two `BEGIN/END PLACEHOLDER` blocks (in `src/store/types.ts` and `src/store/index.ts`) with real imports from `@/features/<name>/store/{types,index}`. All four feature directories already exist and have `.gitkeep` placeholders.
- The `useTypedStore.ts` re-export is stable; feature composables landing in plan 03 should import `useStore` from `@/composables/useTypedStore` (not directly from `@/store` or `vuex`).
- SCSS pipeline is warm — any future `<style lang="scss" scoped>` block that references `$color-accent` etc. will Just Work via the existing `additionalData` injection; no vite.config changes needed.
- Runtime `strict` mode is on in dev — plan 04 will catch any component that tries to mutate state outside a mutation handler with a clear console error.
- No blockers for plan 03 or plan 04.

## Gate Evidence

```
$ pnpm lint         → exit 0 (no warnings)
$ pnpm type-check   → exit 0 (vue-tsc --build)
$ pnpm build        → exit 0 (vite build; 26 modules; dist/index-*.css 0.20 kB)
$ pnpm test:unit    → exit 0 (No test files found, --passWithNoTests)
$ grep -o '#[0-9a-f]\{6\}' dist/assets/*.css | sort -u
  #1a1d23   ← $color-text
  #f7f8fa   ← $color-bg
```

Placeholder markers present (plan 03 anchor points):
```
src/store/index.ts:2:// Phase 1 wiring. The four module bodies are INLINE PLACEHOLDERS;
src/store/index.ts:17:// --- BEGIN PLACEHOLDER MODULES (plan 03 replaces these with feature imports) ---
src/store/index.ts:53:// --- END PLACEHOLDER MODULES ---
src/store/types.ts:2:// NOTE: the four module state interfaces are inline PLACEHOLDERS.
src/store/types.ts:6:// --- BEGIN PLACEHOLDER (plan 03 will delete this block) ---
src/store/types.ts:21:// --- END PLACEHOLDER ---
```

## Self-Check

Files created (spot check):
- FOUND: src/types/index.ts
- FOUND: src/store/types.ts
- FOUND: src/store/index.ts
- FOUND: src/composables/useTypedStore.ts
- FOUND: src/assets/styles/_tokens.scss
- FOUND: src/assets/styles/main.scss
- FOUND: src/features/horses/store/.gitkeep
- FOUND: src/features/program/store/.gitkeep
- FOUND: src/features/race/store/.gitkeep
- FOUND: src/features/results/store/.gitkeep
- FOUND: src/components/.gitkeep

Commits (verified via git log):
- FOUND: 48ae271 (Task 1)
- FOUND: 99b2ff7 (Task 2)

## Self-Check: PASSED

---
*Phase: 01-foundation-store-architecture*
*Completed: 2026-04-24*
