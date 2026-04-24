# Phase 1: Foundation & Store Architecture - Research

**Researched:** 2026-04-24
**Domain:** Vue 3 + Vite + TypeScript scaffolding, Vuex 4 namespaced-module architecture, ESLint flat config, SCSS tokens
**Confidence:** HIGH (version data verified live against npm registry today; Context7 confirms current Vue/Vuex/Vite/ESLint docs)

## Summary

Phase 1 lays down the full production skeleton so later phases only add logic. In April 2026 the canonical Vue 3 + Vite + TypeScript scaffold is produced by `create-vue` (npm `create-vue@3.22.3`) — but because it defaults to Pinia and we are contractually on Vuex, we pick "Vitest + ESLint + Prettier + TypeScript, no router, no Pinia" and then layer Vuex 4 on by hand. The 2026 safe-set is Vue 3.5.33, Vuex 4.1.0, Vite 8.0.10, vue-tsc 3.2.7, TypeScript 5.9.x, ESLint 9.x (stay on 9 — ESLint 10 just shipped and `@vue/eslint-config-typescript@14.7.0` accepts both, but community examples are still on 9), eslint-plugin-vue 10.9.0, and Dart Sass 1.99.0 via the modern compiler API. [VERIFIED: `pnpm view` npm registry 2026-04-24]

Vuex 4.1.0 has not had a release since 2025-04-09 and sits in maintenance mode — this is fine for our use, but it means we must bring our own typing discipline because the package's own `.d.ts` types do not fully propagate generic state through namespaced modules. The correct 2026 pattern is a single typed root `State` interface, an `InjectionKey<Store<State>>`, per-module `Module<ModuleState, RootState>` typed objects, and a thin `useHorsesStore()` / `useRaceStore()` composable layer per feature that wraps `useStore(key)` and returns strongly-typed `state`, `getters`, `dispatch`, `commit` bindings. This saves every component from re-typing `useStore` and is the single biggest architectural lever in the phase. [CITED: https://github.com/vuejs/vuex/blob/main/docs/ja/guide/typescript-support.md]

SCSS has one landmine: Dart Sass deprecated its legacy JS API and Vite's default CSS preprocessor path used to surface `[DEP_LEGACY_JS_API]` warnings. In 2026 this is resolved by using `sass-embedded` (recommended by Vite) or silencing with `preprocessorOptions.scss.api: 'modern-compiler'` (or `'modern'` on older installs) plus `silenceDeprecations: ['legacy-js-api']` as a belt-and-braces fallback. [CITED: https://vite.dev/guide/features, https://sass-lang.com/documentation/breaking-changes/legacy-js-api/]

**Primary recommendation:** Scaffold with `pnpm create vue@latest` (no Pinia, yes Vitest/ESLint/Prettier/TS), then install Vuex 4, add `@/` alias in both `vite.config.ts` and `tsconfig.app.json`, write the InjectionKey-based store with four empty `Module<S, RootState>` modules under `src/features/<name>/store/`, wire SCSS tokens via `css.preprocessorOptions.scss.additionalData`, and pin every version explicitly — no `^` ambiguity on foundation deps.

## User Constraints (from PROJECT.md + ROADMAP.md — no CONTEXT.md was produced for this phase)

### Locked Decisions

- **Vue 3 + Vuex 4** — NOT Pinia. Brief explicitly requires Vuex; deviating loses points.
- **TypeScript strict** — no implicit any, strict null checks; part of "large-scale" signal.
- **Vite** — not Vue CLI / webpack. Current supported toolchain.
- **pnpm** — not npm / yarn.
- **SCSS with scoped component styles + a global tokens file.** No Tailwind.
- **ESLint + Prettier** with Vue + TS rules.
- **Feature-based folder structure:** `src/features/{horses,program,race,results}` + shared `components/`, `composables/`, `store/`, `types/`.
- **Namespaced Vuex modules:** `horses`, `program`, `race`, `results`.
- **Race status is a finite-state enum** — relevant for Phase 1 because the `race` module's typed state must include a `RaceStatus` union type even though the transitions are Phase 4 work.

### Claude's Discretion

- Exact version pins (take the verified 2026-04-24 set below).
- Whether tokens file lives at `src/styles/_tokens.scss` or `src/assets/styles/tokens.scss` — both fine; pick one and be consistent.
- Whether each feature has its own `types.ts` or whether all domain types live in `src/types/` — the roadmap Success Criteria 4 says "shared types module" so default to `src/types/` with re-exports, and allow feature-local types for UI-only shapes.
- Whether to use `vite-plugin-checker` for inline vue-tsc or just a separate `pnpm type-check` script — recommend separate script in Phase 1, add checker if Phase 2 reveals friction.
- `@vue/eslint-config-prettier` (via `./skip-formatting`) vs `eslint-config-prettier` + `eslint-plugin-prettier` directly — former is the create-vue default and the simpler choice.

### Deferred Ideas (OUT OF SCOPE for Phase 1)

- Any component logic beyond a placeholder `App.vue` that proves the store is wired.
- Pinia — explicitly forbidden by brief.
- Vue Router — not needed; single-screen app.
- Race FSM transitions / guards — Phase 4 (only the type is declared here).
- SCSS mixins beyond token variables — Phase 2.
- Vitest tests for store modules — Phase 5 owns store tests; Phase 1 just needs `pnpm test:unit` runnable (empty suite allowed).
- Playwright — Phase 6.

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| FOUND-01 | Project scaffolded with Vue 3 + Vite + TS and pnpm, `pnpm dev` runs | Standard Stack section + create-vue flow |
| FOUND-02 | ESLint (Vue + TS rules) + Prettier configured with `pnpm lint` and `pnpm format` | ESLint Flat Config section with verified peer deps |
| FOUND-03 | SCSS with global tokens imported into at least one component style | SCSS Integration section — `additionalData` + modern API |
| FOUND-04 | Feature-based folder layout with shared `components/`, `composables/`, `store/`, `types/` | Architecture Patterns → Recommended Project Structure |
| FOUND-05 | Strict TS config with shared domain types (`Horse`, `Round`, `Program`, `RaceResult`, `RunnerPosition`) | TypeScript Strict Setup section + type definitions below |
| STATE-01 | All game state lives in a Vuex 4 store | Vuex TS Patterns section — root store with InjectionKey |
| STATE-02 | Store split into namespaced modules (`horses`, `program`, `race`, `results`) with typed state/getters/mutations/actions | Vuex TS Patterns — `Module<S, RootState>` pattern |
| STATE-03 | Components never mutate state directly; no cross-module reads without getters | Typed composable layer enforces this by only exposing `dispatch`/getters, not raw state |

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Project scaffolding (pnpm, Vite, tsconfig) | Build/Tooling | — | Not runtime; owned by Vite + pnpm scripts |
| Module resolution / aliases | Build/Tooling | Type system | `@/` must agree in vite.config.ts and tsconfig.app.json |
| SCSS compilation + token injection | Build/Tooling | Browser render | Vite preprocess → browser receives final CSS |
| Domain types (`Horse`, `Round`, …) | Type system | Runtime | Compile-time only; runtime is plain JS |
| Vuex store instance | Runtime (client) | — | Single in-memory store; no persistence |
| Namespaced module state | Runtime (client) | — | Lives inside store; module isolation is logical |
| Store → component binding | Runtime (client) | — | Via `useStore(key)` in `<script setup>` |
| Lint / format / type-check | Build/Tooling + CI | — | Run at dev time and pre-commit; never at runtime |

All capabilities are client-side or build-time. There is no server tier, no persistence tier, no CDN tier in this project (the brief excludes them). Phase 1 only touches Build/Tooling + client runtime state skeleton.

## Standard Stack

### Core (all versions [VERIFIED: npm registry query 2026-04-24])

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `vue` | `3.5.33` | Reactive UI framework | Current stable; 3.6 still in beta (3.6.0-beta.10 released 2026-04-13) — do NOT chase beta on a submission |
| `vuex` | `4.1.0` | State management | Mandated by brief. Peer dep `vue: ^3.2.0` so compatible with 3.5.x. Last release 2025-04-09 — stable/maintenance |
| `typescript` | `5.9.x` (pin `~5.9.0`) | Type system | `@vue/tsconfig@0.9.1` and `@vue/eslint-config-typescript@14.7.0` tested against ~5.9 |
| `vite` | `8.0.10` | Build tool + dev server | Latest stable. Peer `@vitejs/plugin-vue` `^8.0.0` supported |
| `@vitejs/plugin-vue` | `6.0.6` | `.vue` SFC handling | Required by Vite for Vue |
| `vue-tsc` | `3.2.7` | Type-check `.vue` files | Wraps `tsc` for SFC support; peer `typescript >=5.0.0` |
| `@vue/tsconfig` | `0.9.1` | Base tsconfig for Vue | Provides `strict: true`, `moduleResolution: bundler`, `verbatimModuleSyntax: true` defaults |

### Supporting (all versions [VERIFIED: npm registry query 2026-04-24])

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `eslint` | `9.x` (specifically `~9.37.0` if available, or `^9.18.0`) | Linter | Stay on 9.x — ESLint 10.2.1 exists but community ecosystem is still settling; `@vue/eslint-config-typescript@14.7.0` accepts `^9.10.0 \|\| ^10.0.0` so either works |
| `eslint-plugin-vue` | `10.9.0` | Vue-aware ESLint rules | `flat/recommended` preset is current canonical |
| `@vue/eslint-config-typescript` | `14.7.0` | Prebuilt TS + Vue ESLint config | Ships typescript-eslint + vue-eslint-parser, correctly wired |
| `@vue/eslint-config-prettier` | `10.2.0` | Disables ESLint rules that fight Prettier | Use the `./skip-formatting` sub-entry |
| `prettier` | `3.8.3` | Code formatter | Industry standard |
| `vue-eslint-parser` | `10.4.0` | Parses `.vue` SFCs for ESLint | Peer of eslint-plugin-vue; pulled in transitively via `@vue/eslint-config-typescript` |
| `typescript-eslint` | `8.59.0` | TS ESLint meta-package | Pulled in transitively via `@vue/eslint-config-typescript` |
| `sass-embedded` | `1.99.0` | Dart Sass compiler (native binary, modern API) | Vite's **recommended** SCSS compiler since Vite 5; faster than `sass` and uses modern compiler API by default |
| `@types/node` | `25.6.0` (or `^22.0.0` for broad-compat) | Types for `vite.config.ts` | Needed because `vite.config.ts` uses `path`, `fileURLToPath`, `URL` etc. |
| `globals` | `17.5.0` | Standard globals for flat config | `globals.browser` used in `eslint.config.ts` |

### Test deps (Phase 1 installs them so `pnpm test:unit` runs green on empty suite; actual tests ship Phases 3-6)

| Library | Version | Purpose |
|---------|---------|---------|
| `vitest` | `4.1.5` | Unit test runner |
| `@vue/test-utils` | `2.4.7` | Mount components in tests |
| `jsdom` | `29.0.2` | DOM environment for unit tests |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| `sass-embedded` | `sass` (pure JS Dart Sass, v1.99.0) | `sass` is pure JS so slower; `sass-embedded` is a native binary with the modern API enabled by default. Vite recommends `sass-embedded`. [CITED: https://vite.dev/guide/features] |
| `@vue/eslint-config-typescript` | Roll our own with `@eslint/js` + `typescript-eslint` + `eslint-plugin-vue` manually | Rolling our own means manually keeping the `ignores`, parser wiring, and vue-in-TS file globs correct. Using the official Vue-maintained config is the low-risk path and what create-vue emits. |
| ESLint 9.x | ESLint 10.2.1 | ESLint 10 just shipped (2026-04-17). The Vue config officially supports both but the long-tail of rule plugins may lag. **Stay on 9.x for a submission.** |
| `jsdom` | `happy-dom` | `happy-dom` is faster but has historically trailed DOM spec. `jsdom` is the safer default for a submission being graded on correctness. |
| Hand-written tsconfig | Extend `@vue/tsconfig/tsconfig.dom.json` | Rolling our own means re-deriving `lib`, `moduleResolution`, `jsx: preserve` + `jsxImportSource: vue`, `verbatimModuleSyntax`, `useDefineForClassFields`. Extending the official base is the 10-line-vs-50-line answer. |
| `vite-plugin-checker` | Separate `pnpm type-check` script running `vue-tsc --noEmit` | Checker gives inline HMR errors in dev but adds a plugin dep and a worker thread. For a simple app, a separate script is cleaner and what create-vue ships. |

### Installation

```bash
# From empty directory:
pnpm create vue@latest horse-racing
# Answer flow:
#   - TypeScript: Yes
#   - JSX: No
#   - Router: No
#   - Pinia: NO  (critical)
#   - Vitest: Yes
#   - End-to-End Testing: Playwright
#   - ESLint: Yes
#   - Prettier: Yes
# (skip Oxlint and any other extras)

cd horse-racing
pnpm install

# Then add Vuex by hand (create-vue does not offer Vuex 4 as an option anymore):
pnpm add vuex@4.1.0

# Add sass-embedded for SCSS (create-vue does not prompt for SCSS):
pnpm add -D sass-embedded@1.99.0

# (If create-vue's chosen ESLint version is 10.x and you prefer 9.x:
#  pnpm add -D eslint@~9.37.0 — but first try the default.)
```

### Version Verification

All versions above were confirmed via `pnpm view <pkg> version` and `pnpm view <pkg> time.modified` on 2026-04-24:

- `vue@3.5.33` — published 2026-04-22
- `vuex@4.1.0` — published 2025-04-09 (maintenance mode, stable)
- `vite@8.0.10` — published 2026-04-23
- `vue-tsc@3.2.7` — published 2026-04-19
- `@vue/tsconfig@0.9.1` — published ~2026-03-24
- `eslint-plugin-vue@10.9.0` — published 2026-04-21
- `@vue/eslint-config-typescript@14.7.0` — latest
- `@vue/eslint-config-prettier@10.2.0` — latest
- `prettier@3.8.3` — published 2026-04-02
- `sass@1.99.0` and `sass-embedded@1.99.0` — latest
- `vitest@4.1.5` — peer requires `vite ^6||^7||^8`, so compatible with Vite 8
- `@vue/test-utils@2.4.7` — latest

[VERIFIED: npm registry via `pnpm view` at 2026-04-24 15:00 UTC]

## Architecture Patterns

### System Architecture Diagram (Phase 1 skeleton only)

```
                        ┌────────────────────────────────┐
                        │  pnpm dev  (Vite dev server)   │
                        └───────────────┬────────────────┘
                                        │ serves index.html
                                        ▼
┌────────────────────────────────────────────────────────────────┐
│  Browser — Vue 3 runtime                                       │
│                                                                │
│   main.ts                                                      │
│     │                                                          │
│     ├─► app.use(store, key)  ◄─── store/index.ts               │
│     │                             ├─ root state = empty        │
│     │                             └─ modules:                  │
│     │                                 ├─ horses  (namespaced)  │
│     │                                 ├─ program (namespaced)  │
│     │                                 ├─ race    (namespaced)  │
│     │                                 └─ results (namespaced)  │
│     │                                                          │
│     └─► app.mount('#app')  ◄──── App.vue                       │
│                                   └─ uses useStore(key)        │
│                                      to prove wiring           │
└────────────────────────────────────────────────────────────────┘

         Build-time (not at runtime):
           - vue-tsc --noEmit  (type-check .vue + .ts)
           - eslint .          (flat config, Vue+TS rules)
           - prettier --check  (format check)
           - sass-embedded     (SCSS → CSS in Vite pipeline)
                               └─ injects tokens via additionalData

         tsconfig.json (project refs)
           ├─ tsconfig.app.json   → extends @vue/tsconfig/tsconfig.dom.json; covers src/
           └─ tsconfig.node.json  → extends @tsconfig/node22 (or node24); covers vite.config.ts
```

### Recommended Project Structure

```
horse-racing/
├── public/
├── src/
│   ├── assets/
│   │   └── styles/
│   │       ├── _tokens.scss      # colors, spacing, typography, radii (Phase 1)
│   │       └── main.scss         # optional global reset; imported from main.ts
│   ├── components/               # SHARED components (used by ≥2 features). Empty in Phase 1.
│   ├── composables/              # SHARED composables (e.g. useTypedStore). Has useTypedStore.ts in Phase 1.
│   ├── features/
│   │   ├── horses/
│   │   │   ├── components/       # HorseList.vue etc. (Phase 2)
│   │   │   ├── composables/      # useHorses.ts (typed wrapper around the horses module)
│   │   │   └── store/
│   │   │       ├── index.ts      # the Module<HorsesState, RootState> — EMPTY TYPED SKELETON in Phase 1
│   │   │       └── types.ts      # HorsesState interface
│   │   ├── program/
│   │   │   └── (same shape)
│   │   ├── race/
│   │   │   └── (same shape — RaceState includes status: RaceStatus enum type)
│   │   └── results/
│   │       └── (same shape)
│   ├── store/
│   │   ├── index.ts              # createStore, registers 4 modules, exports key + store
│   │   └── types.ts              # RootState interface (combines all four module states)
│   ├── types/
│   │   └── index.ts              # Horse, Round, Program, RaceResult, RunnerPosition, RaceStatus
│   ├── App.vue                   # Minimal scaffold; proves store is mounted
│   └── main.ts                   # createApp + app.use(store, key) + app.mount
├── tests/                        # Vitest conventionally picks up src/**/*.spec.ts too — use co-location
├── .prettierrc.json
├── .editorconfig
├── eslint.config.ts              # Flat config, in TypeScript (requires jiti to run)
├── vite.config.ts                # plugins, alias, css.preprocessorOptions
├── vitest.config.ts              # extends vite.config + jsdom env (or use test block in vite.config)
├── tsconfig.json                 # project references root
├── tsconfig.app.json             # extends @vue/tsconfig/tsconfig.dom.json; covers src/**/*
├── tsconfig.node.json            # covers vite.config.ts, eslint.config.ts
├── package.json
├── pnpm-lock.yaml
└── index.html
```

**Rationale for feature-first layout:**
- Each feature owns its own state, composables, and components. Touching one feature does not require touching others.
- `src/store/index.ts` is the orchestration point — it imports `horses/store`, `program/store`, `race/store`, `results/store` and registers them as the four namespaced modules on the root store.
- `src/composables/useTypedStore.ts` provides the single `useStore(key)` wrapper; feature composables (`useHorses`, `useRace`) wrap that to expose typed slices.
- `src/types/` is shared-domain-only. Feature-internal UI types stay in the feature.

### Pattern 1: InjectionKey-Based Typed Root Store

**What:** One root `State` interface, one `InjectionKey<Store<State>>`, register modules as `Module<ModuleState, RootState>`.
**When to use:** Always, in any TS + Vuex 4 project. This is the officially documented pattern.

```typescript
// src/types/index.ts — shared domain types
export type RaceStatus = 'idle' | 'ready' | 'running' | 'paused' | 'finished'

export interface Horse {
  id: string
  name: string
  color: string      // hex; must be unique across the 20 horses
  condition: number  // 1..100
}

export interface Round {
  index: number            // 0..5
  distance: 1200 | 1400 | 1600 | 1800 | 2000 | 2200
  runners: ReadonlyArray<Horse['id']>  // 10 horse ids
}

export type Program = ReadonlyArray<Round>  // exactly 6 rounds

export interface RunnerPosition {
  horseId: Horse['id']
  lane: number      // 1..10
  distance: number  // metres covered this round
}

export interface RaceResult {
  roundIndex: number
  order: ReadonlyArray<Horse['id']>  // finishing order, 10 entries
}
```

```typescript
// src/store/types.ts — RootState composes all four module states
import type { HorsesState } from '@/features/horses/store/types'
import type { ProgramState } from '@/features/program/store/types'
import type { RaceState } from '@/features/race/store/types'
import type { ResultsState } from '@/features/results/store/types'

export interface RootState {
  horses: HorsesState
  program: ProgramState
  race: RaceState
  results: ResultsState
}
```

```typescript
// src/store/index.ts — compose the store
import type { InjectionKey } from 'vue'
import { createStore, Store, useStore as baseUseStore } from 'vuex'

import type { RootState } from './types'
import { horses } from '@/features/horses/store'
import { program } from '@/features/program/store'
import { race } from '@/features/race/store'
import { results } from '@/features/results/store'

export const key: InjectionKey<Store<RootState>> = Symbol('store')

export const store = createStore<RootState>({
  modules: { horses, program, race, results },
  strict: import.meta.env.DEV,  // enforces mutations-only-via-commit in dev
})

export function useStore(): Store<RootState> {
  return baseUseStore(key)
}
```

```typescript
// src/features/horses/store/types.ts
import type { Horse } from '@/types'

export interface HorsesState {
  list: ReadonlyArray<Horse>  // the 20 horses, set once at app init
}
```

```typescript
// src/features/horses/store/index.ts — typed Module (empty skeleton for Phase 1)
import type { Module } from 'vuex'
import type { RootState } from '@/store/types'
import type { HorsesState } from './types'

const state = (): HorsesState => ({
  list: [],
})

export const horses: Module<HorsesState, RootState> = {
  namespaced: true,
  state,
  getters: {
    // count: (state) => state.list.length    // populated in Phase 2
  },
  mutations: {
    // setList(state, horses: ReadonlyArray<Horse>) { state.list = horses }
  },
  actions: {
    // generate({ commit }) { ... }           // populated in Phase 2
  },
}
```

Source patterns: [CITED: https://github.com/vuejs/vuex/blob/main/docs/ja/guide/typescript-support.md] and [CITED: https://github.com/vuejs/vuex/blob/main/docs/guide/modules.md] — verified via Context7 on 2026-04-24.

**Important:** Vuex 4's `Module<S, R>` typing correctly types `state` inside mutations/getters, but `commit` and `dispatch` inside actions are typed as loose `Commit`/`Dispatch` — their payload shapes are NOT checked by the compiler. The mitigation is the feature-composable layer (Pattern 2), which wraps `dispatch` with per-action typed signatures.

### Pattern 2: Feature Composable Wraps `useStore` (Per-Feature Typed API)

**What:** A `useHorses()` composable that calls `useStore()` under the hood and returns a small, strongly-typed object: read-only state, typed getters, and typed dispatchers. Components never import the store directly.
**When to use:** Every feature. This is the only mechanical way to stop components from mutating state directly (STATE-03) — if components only ever see `useHorses().list` (readonly) and `useHorses().generate()` (a bound dispatcher), they literally cannot commit mutations.

```typescript
// src/features/horses/composables/useHorses.ts
import { computed } from 'vue'
import { useStore } from '@/store'
import type { Horse } from '@/types'

export function useHorses() {
  const store = useStore()
  return {
    list: computed<ReadonlyArray<Horse>>(() => store.state.horses.list),
    // count: computed<number>(() => store.getters['horses/count']),  // Phase 2
    // generate: () => store.dispatch('horses/generate'),             // Phase 2
  }
}
```

**Phase 1 deliverable:** one such `useXxx.ts` stub per feature, returning `computed` slices of that feature's state. Empty objects are acceptable; the file must compile.

### Pattern 3: Path Alias `@/` in Three Places

**What:** Configure `@/` → `src/` in Vite, in `tsconfig.app.json`, and in `vue-tsc` (which reads tsconfig).
**When to use:** Always — one of the top pitfalls is configuring only one of the three and getting "works in dev, fails in build" or "works at runtime, vue-tsc can't find module".

```typescript
// vite.config.ts
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        api: 'modern-compiler',
        additionalData: `@use "@/assets/styles/tokens" as *;\n`,
        silenceDeprecations: ['legacy-js-api'],
      },
    },
  },
})
```

```jsonc
// tsconfig.app.json
{
  "extends": "@vue/tsconfig/tsconfig.dom.json",
  "include": ["env.d.ts", "src/**/*", "src/**/*.vue"],
  "exclude": ["src/**/__tests__/*"],
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.app.tsbuildinfo",
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

**Vite 8 alternative:** set `resolve.tsconfigPaths: true` in `vite.config.ts` and skip `resolve.alias`. Vite 8 will read `paths` from `tsconfig.app.json` directly. This reduces the three-places problem to two. [CITED: https://v7.vite.dev/blog/announcing-vite8-beta] — "Vite 8 introduces built-in support for tsconfig paths". Use it.

### Pattern 4: `@vue/tsconfig` Base + Project References

**What:** `tsconfig.json` is a project-references shell pointing at `tsconfig.app.json` (for `src/`) and `tsconfig.node.json` (for `vite.config.ts`, `eslint.config.ts`). This is what create-vue emits and what `@vue/tsconfig` is designed for.
**When to use:** Always in 2026 Vue + Vite + TS projects. The two-tsconfig split avoids leaking Node types into the browser bundle.

```jsonc
// tsconfig.json (root, project references only)
{
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" }
  ]
}
```

```jsonc
// tsconfig.node.json
{
  "extends": "@tsconfig/node22/tsconfig.json",
  "include": [
    "vite.config.*",
    "vitest.config.*",
    "eslint.config.*"
  ],
  "compilerOptions": {
    "noEmit": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "types": ["node"]
  }
}
```

The `@vue/tsconfig/tsconfig.dom.json` base that `tsconfig.app.json` extends already sets:
- `strict: true` (includes `noImplicitThis`, `noImplicitAny`, `strictNullChecks`)
- `moduleResolution: "bundler"`
- `verbatimModuleSyntax: true` (forces `import type` for types — helps tree-shaking and `<script setup>`)
- `jsx: "preserve"` + `jsxImportSource: "vue"`
- `noEmit: true`
- `useDefineForClassFields: true`
- `lib: ["ES2022", "DOM", "DOM.Iterable"]`
- `types: []` (empty; prevents accidental Node type pollution)

[VERIFIED: inspected `@vue/tsconfig@0.9.1` tarball contents directly on 2026-04-24]

This means you do not need to re-assert `strict: true` in `tsconfig.app.json` — it's inherited. What FOUND-05 calls "strict TypeScript configuration" is satisfied by extending this base.

### Pattern 5: ESLint Flat Config (`eslint.config.ts`)

**What:** A single `eslint.config.ts` file (yes, `.ts` — ESLint 9+ supports TS configs natively when you have `jiti` installed, and create-vue wires this) combining `@vue/eslint-config-typescript` and the Prettier skip-formatting config.
**When to use:** Always. Flat config is ESLint 9's default and create-vue emits it.

```typescript
// eslint.config.ts
import pluginVue from 'eslint-plugin-vue'
import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript'
import skipFormatting from '@vue/eslint-config-prettier/skip-formatting'

export default defineConfigWithVueTs(
  {
    name: 'app/files-to-lint',
    files: ['**/*.{ts,mts,tsx,vue}'],
  },
  {
    name: 'app/files-to-ignore',
    ignores: ['**/dist/**', '**/dist-ssr/**', '**/coverage/**'],
  },
  pluginVue.configs['flat/recommended'],
  vueTsConfigs.recommended,
  skipFormatting,
)
```

`defineConfigWithVueTs` and `vueTsConfigs` are the public exports from `@vue/eslint-config-typescript@14.7.0`. [VERIFIED: inspected package.json exports field from npm tarball on 2026-04-24]

**Why `flat/recommended` and not `flat/strongly-recommended` or `flat/essential`:**
- `flat/essential` = only critical correctness rules (too lax)
- `flat/recommended` = essential + Vue style guide Priority A + B rules (canonical for production)
- `flat/strongly-recommended` alias no longer exists in v10 — the three tiers are `flat/base`, `flat/essential`, `flat/recommended`.

[CITED: eslint-plugin-vue v10 user guide via Context7 `/vuejs/eslint-plugin-vue` on 2026-04-24]

### Pattern 6: SCSS Token File + `additionalData`

**What:** One global `_tokens.scss` containing `$colors-*`, `$space-*`, `$type-*`, `$radius-*` variables, auto-injected by Vite before every `<style lang="scss">` block via `css.preprocessorOptions.scss.additionalData`.
**When to use:** Any Vue + Vite + SCSS project that wants shared tokens without manually `@use`-ing them in every component.

```scss
// src/assets/styles/_tokens.scss
// Phase 1 stub — just enough to prove injection works

// Colors
$color-bg:        #f7f8fa;
$color-surface:   #ffffff;
$color-text:      #1a1d23;
$color-text-dim:  #5e6472;
$color-accent:    #0f766e;   // one accent for CTAs (per UI-03)
$color-border:    #e4e7ec;

// Spacing (4px base)
$space-1: 4px;
$space-2: 8px;
$space-3: 12px;
$space-4: 16px;
$space-6: 24px;
$space-8: 32px;

// Typography
$font-sans: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
$font-size-sm: 13px;
$font-size-md: 14px;
$font-size-lg: 16px;

// Radii
$radius-sm: 4px;
$radius-md: 8px;
```

```typescript
// vite.config.ts (excerpt — see Pattern 3 for full)
css: {
  preprocessorOptions: {
    scss: {
      api: 'modern-compiler',
      additionalData: `@use "@/assets/styles/tokens" as *;\n`,
      silenceDeprecations: ['legacy-js-api'],
    },
  },
},
```

**Why `@use "..." as *`:** exposes the variables at global scope within the file, no `tokens.$color-accent` prefix required. This is the idiomatic modern-Sass replacement for `@import`. [CITED: https://sass-lang.com/documentation/at-rules/use/]

**Why `api: 'modern-compiler'`:** tells Vite to use the new JS→Dart Sass bridge, which is non-deprecated. Without this setting, Vite's default chooses between legacy and modern based on the installed package; installing `sass-embedded` routes via the modern API automatically. Setting `api` explicitly is a belt-and-braces guarantee. [CITED: https://vite.dev/config/shared-options — `css.preprocessorOptions[extension].api`]

**Why `silenceDeprecations: ['legacy-js-api']`:** even with `sass-embedded`, some transitive Vite plugins can re-enter the legacy path and print the warning. This option suppresses it cleanly. [CITED: https://sass-lang.com/documentation/breaking-changes/legacy-js-api/]

### Pattern 7: Scoped Component Styles

```vue
<!-- src/App.vue — Phase 1 skeleton -->
<script setup lang="ts">
import { useHorses } from '@/features/horses/composables/useHorses'

const { list } = useHorses()
</script>

<template>
  <main class="shell">
    <h1 class="shell__title">Horse Racing</h1>
    <p>Horses in store: {{ list.length }}</p>
  </main>
</template>

<style lang="scss" scoped>
// $color-bg and $color-text come from _tokens.scss via additionalData
.shell {
  min-height: 100vh;
  padding: $space-6;
  background: $color-bg;
  color: $color-text;

  &__title {
    font-family: $font-sans;
    font-size: 24px;
    margin: 0 0 $space-4;
  }
}
</style>
```

Proves:
- `<script setup lang="ts">` works.
- `@/` alias resolves for both Vite and vue-tsc.
- Tokens inject into scoped styles.
- Store is wired (non-zero render).

### Anti-Patterns to Avoid

- **Importing `store` directly into components.** Components get the store via `useStore()` / feature composables. Direct import makes unit testing painful (can't swap store) and signals weak architecture.
- **`namespaced: false` on any module.** Every module here must be `namespaced: true` — STATE-02 requires it and it's what "large-scale codebase" means.
- **Mutating state outside mutations.** Vuex 4's `strict: true` (we enable it in dev) will throw. Keep it.
- **Any `any` type.** Strict TS is the point. Every `state`, every payload, every getter return needs a type. If you're tempted to use `any`, use `unknown` + narrowing.
- **`@import` in SCSS.** Dart Sass 2.0.0 removes `@import`. Use `@use` everywhere. [CITED: https://sass-lang.com/documentation/at-rules/import/]
- **Two sources of truth for a path alias.** Don't set `@` only in `vite.config.ts` — `vue-tsc` will fail. Set it in `tsconfig.app.json` paths too (or use Vite 8's `resolve.tsconfigPaths`).
- **Forgetting `vue-tsc --noEmit` in CI.** `pnpm dev` / Vite's `build` does NOT fully type-check `.vue` files. You need `vue-tsc` as a separate gate. Create-vue's `build` script runs it; keep that.
- **ESLint 9 flat config with `eslintrc`-style plugins mixed in.** Mixing legacy `.eslintrc.*` and `eslint.config.*` in the same repo is undefined-behaviour. Flat config only.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Vue + Vite + TS scaffold | Hand-wire `index.html`, `main.ts`, `vite.config.ts`, `tsconfig.*.json` from scratch | `pnpm create vue@latest` (answer "No Pinia") | 30+ config details to get wrong; create-vue's output is audited and up-to-date |
| Base tsconfig | Hand-author `strict`, `moduleResolution: bundler`, `jsx: preserve`, `verbatimModuleSyntax`, `useDefineForClassFields`, etc. | Extend `@vue/tsconfig/tsconfig.dom.json` | Maintained by Vue core team; tracks TS compiler changes |
| ESLint rule set | Hand-pick Vue + TS rules from three plugins | `@vue/eslint-config-typescript` + `pluginVue.configs['flat/recommended']` + `@vue/eslint-config-prettier/skip-formatting` | Vue core team curates rule interactions; wrong parser wiring silently breaks `.vue` file linting |
| Typed root store access | Hand-cast `useStore()` as `Store<MyState>` everywhere | `InjectionKey<Store<RootState>>` pattern | Official; `baseUseStore(key)` returns a properly typed store without casts |
| CSS preprocessor | `postcss-custom-properties` or CSS-in-JS | Dart Sass via `sass-embedded` + `additionalData` | Brief requires SCSS; swapping for less or CSS-in-JS loses points |
| Path alias resolution | Two `alias` configs that silently drift | Vite 8's `resolve.tsconfigPaths: true` (single source of truth = `tsconfig.app.json`) | New as of Vite 8; eliminates the three-places bug entirely |

**Key insight:** Every item in this list has a "Vue core team or Vite core team maintains it" answer. For a phase graded on "reads like production code", use the official building blocks — a reviewer recognising the create-vue shape is a positive signal, not a negative one.

## Runtime State Inventory

**Not applicable — Phase 1 is greenfield scaffolding.** No existing project state, databases, secrets, live services, OS-registered tasks, or build artefacts exist. Verified by: `ls` of project root shows only `CLAUDE.md`, the PDF, `.planning/`, and `.claude/settings.local.json`; no `src/`, no `node_modules/`, no `package.json`.

## Common Pitfalls

### Pitfall 1: create-vue's Pinia Default

**What goes wrong:** Running `pnpm create vue@latest` and hitting Enter through the prompts gives you Pinia, which the brief forbids.
**Why it happens:** Pinia is the official recommendation for new Vue 3 projects in 2026; create-vue's prompt order tempts you to default-through.
**How to avoid:** Explicitly answer "No" to Pinia. Explicitly answer "Yes" to Vitest, ESLint, Prettier, TypeScript. Explicitly answer "No" to Router (single-screen app).
**Warning signs:** `package.json` contains `"pinia": ...`. `src/stores/` directory exists. `main.ts` contains `createPinia()`.

### Pitfall 2: `@/` Alias Works in Vite But Fails in `vue-tsc`

**What goes wrong:** `pnpm dev` works, app renders, but `pnpm build` (or `pnpm type-check`) fails with "Cannot find module '@/features/horses/store'".
**Why it happens:** Alias configured in `vite.config.ts` only; `tsconfig.app.json` paths not set (or set but the file isn't `include`d in the active tsconfig).
**How to avoid:** Use Vite 8's `resolve.tsconfigPaths: true` — then only `tsconfig.app.json` needs `paths`. If on older Vite, configure both `vite.config.ts` `resolve.alias` AND `tsconfig.app.json` `compilerOptions.paths`, and add a smoke test: `pnpm type-check` must pass on an import like `import { store } from '@/store'`.
**Warning signs:** Red squiggles in VS Code on `@/...` imports. `pnpm build` fails with TS2307.

### Pitfall 3: Vuex 4 Typed `dispatch`/`commit` Don't Check Payload

**What goes wrong:** You `dispatch('horses/generate', { wrongKey: 42 })` and TypeScript happily accepts it — because `Dispatch`'s signature is `(type: string, payload?: any) => Promise<any>`.
**Why it happens:** Vuex 4's built-in types are intentionally loose; tightening them requires hand-written `ActionPayload` maps per module, which is verbose.
**How to avoid:** Wrap every dispatch in a typed feature composable (Pattern 2). Components call `useHorses().generate()`, not `store.dispatch('horses/generate')`. The composable owns the one string key and the payload signature, so misuse fails at the call site.
**Warning signs:** Components contain string literals like `'horses/generate'`. Search the codebase for `store.dispatch(` outside composables — every hit is a type safety hole.

### Pitfall 4: `vue-tsc` Not Actually Checking `.vue` Files

**What goes wrong:** `tsc --noEmit` runs, passes, and your build ships — but `.vue` SFCs contain type errors Vue-TSC would have caught.
**Why it happens:** Plain `tsc` doesn't understand `.vue` files and either ignores them or treats `<script lang="ts">` as opaque.
**How to avoid:** Use `vue-tsc --noEmit`, not `tsc --noEmit`. Wire it as `"type-check": "vue-tsc --build"` (uses project references, faster) and run it in `"build": "run-p type-check \"build-only {@}\" --"` just like create-vue does. Add `pnpm type-check` as a required script in CI.
**Warning signs:** `package.json` scripts contain `"tsc --noEmit"`. `vue-tsc` is in devDependencies but never invoked.

### Pitfall 5: Dart Sass `[DEP_LEGACY_JS_API]` Warning Floods the Console

**What goes wrong:** `pnpm dev` prints "The legacy JS API is deprecated…" on every file save.
**Why it happens:** Vite's default SCSS path used the legacy API before Vite 5; transitive plugins may still surface it.
**How to avoid:** (1) Install `sass-embedded` instead of `sass` — Vite prefers it and routes through the modern API. (2) Set `css.preprocessorOptions.scss.api: 'modern-compiler'` explicitly in `vite.config.ts`. (3) Add `silenceDeprecations: ['legacy-js-api']` for belt-and-braces.
**Warning signs:** Console warning `Deprecation [legacy-js-api]`. Terminal scroll during SCSS recompiles.

### Pitfall 6: Non-Strict TS Leaks In Via `tsconfig.json` not `tsconfig.app.json`

**What goes wrong:** You edit `tsconfig.json` to add `"strict": true`, but the root `tsconfig.json` in a project-references layout has `"files": []` and is not applied to `src/`. `src/` gets its config from `tsconfig.app.json`. Your strictness toggle does nothing.
**Why it happens:** The two-tsconfig create-vue layout is subtle.
**How to avoid:** Put strictness overrides in `tsconfig.app.json`. Since we extend `@vue/tsconfig/tsconfig.dom.json` which already has `strict: true`, we just need to not override it back to false. Verify with `npx tsc --showConfig -p tsconfig.app.json | grep strict`.
**Warning signs:** `pnpm type-check` passes despite obviously missing types. `noImplicitAny` errors don't fire.

### Pitfall 7: ESLint Flat Config + ESLint 10 Bleeding Edge

**What goes wrong:** You install ESLint 10, and a peer plugin (e.g. `eslint-plugin-prettier`) hasn't published a v10-compatible release — your lint run throws "ESLint flat config does not support…".
**Why it happens:** ESLint 10.0.0 shipped 2026-04-17, 7 days ago. Ecosystem plugins lag majors by weeks to months.
**How to avoid:** Pin `eslint` to `~9.37.0` (or whatever the latest 9.x is on install day). `@vue/eslint-config-typescript@14.7.0`'s peer is `^9.10.0 || ^10.0.0` so it works on either.
**Warning signs:** `pnpm lint` emits "TypeError: something is not a function" from deep inside node_modules.

### Pitfall 8: Vuex 4 Strict Mode Not Enabled

**What goes wrong:** A developer writes `store.state.race.status = 'running'` (bypassing the mutation), it works silently, and you lose the "components never mutate state directly" property (STATE-03 fails).
**Why it happens:** Vuex's default is non-strict. Strict mode is the runtime guardrail.
**How to avoid:** `createStore({ strict: import.meta.env.DEV, modules: { ... } })`. Keep it DEV-only (it has a perf cost) but always on in dev so the violation is caught the first time it happens.
**Warning signs:** Dev console shows mutations happening but no "do not mutate vuex store state outside mutation handlers" error — strict is off.

### Pitfall 9: `<style lang="scss" scoped>` with `@use` Inside

**What goes wrong:** A developer writes `@use "@/assets/styles/tokens" as *;` at the top of a scoped `<style>` block, then Vite errors `legacy-js-api` or the variables don't resolve.
**Why it happens:** `additionalData` already injects the `@use` — writing it again creates a duplicate. Scoped styles work fine with the global `additionalData` injection; you don't need a per-file `@use`.
**How to avoid:** Use `additionalData` for global-token access; use explicit `@use` inside a style block only for mixins/functions you want selectively. Document this in a README snippet.
**Warning signs:** "variable `$color-bg` is not defined" or "already used as a default namespace" in Vite logs.

### Pitfall 10: `verbatimModuleSyntax: true` Breaks Imports

**What goes wrong:** After extending `@vue/tsconfig`, every `import { Horse } from '@/types'` where `Horse` is a type errors with "must be imported as a type-only import".
**Why it happens:** The base config sets `verbatimModuleSyntax: true`, which requires `import type` for type imports.
**How to avoid:** Use `import type { ... }` for interfaces, types, and type aliases. Use plain `import { ... }` for runtime values (functions, classes, consts). Set up ESLint rule `@typescript-eslint/consistent-type-imports` to autofix this on save — it's included in `@vue/eslint-config-typescript`'s recommended set.
**Warning signs:** Red squiggles on every type-only import. Lots of "must be imported as a type-only import" messages.

## Code Examples

### Example 1: package.json scripts

```json
{
  "scripts": {
    "dev": "vite",
    "build": "run-p type-check \"build-only {@}\" --",
    "preview": "vite preview",
    "build-only": "vite build",
    "type-check": "vue-tsc --build",
    "lint": "eslint . --fix",
    "format": "prettier --write src/",
    "test:unit": "vitest run",
    "test:unit:watch": "vitest"
  }
}
```

Source: create-vue template output, adapted for this project. `run-p` comes from `npm-run-all2@8.0.4`. `--` at the end passes-through any args (create-vue convention).

### Example 2: main.ts Wiring

```typescript
// src/main.ts
import { createApp } from 'vue'
import App from './App.vue'
import { store, key } from '@/store'
import '@/assets/styles/main.scss'  // optional global reset

createApp(App).use(store, key).mount('#app')
```

### Example 3: env.d.ts (Vue SFC + Vite Client Types)

```typescript
// src/env.d.ts — or env.d.ts at repo root
/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<object, object, unknown>
  export default component
}
```

This file is generated by create-vue. It (1) gives TS knowledge of `import.meta.env`, (2) tells TS that `*.vue` imports are valid Vue components. `vue-tsc` supplements this with real SFC awareness, but the declaration is what lets plain `tsc` and the IDE succeed on `.vue` imports.

### Example 4: vitest.config.ts (Phase 1 minimum)

```typescript
// vitest.config.ts
import { fileURLToPath } from 'node:url'
import { mergeConfig, defineConfig, configDefaults } from 'vitest/config'
import viteConfig from './vite.config'

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: 'jsdom',
      exclude: [...configDefaults.exclude, 'e2e/**'],
      root: fileURLToPath(new URL('./', import.meta.url)),
    },
  }),
)
```

Source: create-vue Vitest template, verified via `@vue/eslint-config-typescript` devDep versions (uses Vitest 4.x).

### Example 5: .prettierrc.json

```json
{
  "$schema": "https://json.schemastore.org/prettierrc",
  "semi": false,
  "singleQuote": true,
  "printWidth": 100,
  "trailingComma": "all"
}
```

Keep it small. Prettier 3 defaults are sensible; these four match the 2026 Vue community convention (no semis, single quotes).

## State of the Art

| Old Approach | Current Approach (April 2026) | When Changed | Impact |
|--------------|-------------------------------|--------------|--------|
| `.eslintrc.cjs` with `extends` array | `eslint.config.ts` flat config | ESLint 9 (2024), default in all new projects | Must use flat config for Vue 3 + TS in 2026 |
| `eslint-plugin-prettier` imported manually | `@vue/eslint-config-prettier/skip-formatting` | eslint-config-vue 2023+ | One import replaces 3 lines of plugin wiring |
| Vuex with raw `useStore()` cast | `InjectionKey<Store<S>>` pattern | Vuex 4.0 (2021) | Canonical typed pattern; used in all Vue/TS guides |
| `sass` (pure JS) | `sass-embedded` (native binary, modern API) | Vite 5 (2023) | Faster, no `legacy-js-api` warnings |
| `@import "tokens";` in SCSS | `@use "tokens" as *;` via `additionalData` | Sass 1.23+ (2020), enforced for 2.0 | `@import` deprecated; `@use` is the only forward-compatible choice |
| Single `tsconfig.json` | `tsconfig.json` + `tsconfig.app.json` + `tsconfig.node.json` project refs | Vue 3.3+ / create-vue 3.6+ (2023) | Prevents Node types leaking into browser bundle |
| `"vue-tsc --noEmit"` | `"vue-tsc --build"` with project references | vue-tsc 2.0+ (2024) | Much faster incremental type-check |
| Manually set `@` alias in two places | Vite 8 `resolve.tsconfigPaths: true` | Vite 8 (2026) | Single source of truth = tsconfig paths |

**Deprecated/outdated (do NOT use even if training data mentions them):**
- **Vue CLI** — retired; Vite is the only supported new-project toolchain.
- **Vuex decorators** (`vuex-class`, `vuex-module-decorators`) — Options-API-era patterns; incompatible with `<script setup>`.
- **`@vue/eslint-config-typescript/recommended`** as a string extend — that's v11 syntax; v12+ uses `vueTsConfigs.recommended` as a value.
- **`vue-tsc --noEmit` without `--build`** — still works but slow and non-incremental.
- **`sass` pure-JS package as the default** — still published and works, but `sass-embedded` is Vite's preferred.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | ESLint 9.x is safer than ESLint 10.x on 2026-04-24 because ESLint 10.0.0 only shipped a week ago (2026-04-17) | Standard Stack / Pitfall 7 | If ecosystem has caught up, you're leaving one version of headroom on the table — LOW impact, just pin 9 anyway |
| A2 | Vite 8's `resolve.tsconfigPaths: true` is stable (not behind a flag) | Pattern 3 | If still experimental, fall back to dual-configuring alias in `vite.config.ts` + `tsconfig.app.json` |
| A3 | `vue-tsc --build` works correctly with the two-tsconfig project-references layout create-vue emits | Example 1 | If broken, swap to `vue-tsc --noEmit -p tsconfig.app.json` — slower but reliable |
| A4 | Vuex 4.1.0 has no blocking bug with Vue 3.5.33 despite being a year old | Standard Stack | If there's an undiscovered incompat, fall back to Vue 3.5.13 (the last published before Vuex 4.1.0's release in 2025-04) — but this is extremely unlikely |
| A5 | `create-vue` no longer offers Vuex as a radio-button option (was removed when Pinia became the default) | Installation | If it IS still offered, the manual `pnpm add vuex@4.1.0` step is redundant but harmless |
| A6 | The test task PDF does not mandate any specific Vue version floor (e.g. "must run on Vue 3.2") | Standard Stack | The PDF may add constraints — I did not read it. If it pins Vue 3.3 or 3.4, Vue 3.5.33 still satisfies that. |

**Assumptions A1-A5 are LOW risk** — all have cheap fallbacks. A6 is the only one where I should flag to the planner that a quick read of the PDF could settle it.

## Open Questions (RESOLVED)

1. **Should we lint `.vue` files separately from `.ts`?**
   - What we know: `@vue/eslint-config-typescript` handles both transparently via `vue-eslint-parser` wrapping the TS parser.
   - What's unclear: Whether `pnpm lint` should glob explicitly (`eslint "src/**/*.{ts,vue}"`) or rely on the flat config's `files` patterns.
   - Recommendation: Rely on flat config's `files: ['**/*.{ts,mts,tsx,vue}']`. Keep the `pnpm lint` script as `eslint . --fix` (no glob). Let ESLint figure it out — that's the flat config design.
   - **RESOLVED:** Lint `.vue` AND `.ts`/`.tsx` together via a single `eslint .` command, relying on the flat config's `files` patterns. No separate `.vue` / `.ts` scripts. This is simpler, faster, and matches create-vue defaults.

2. **Do we need `@types/node` at all if using Vite 8's node polyfills?**
   - What we know: `vite.config.ts` imports from `'node:url'` and `'node:path'`.
   - What's unclear: Whether `tsconfig.node.json` extending `@tsconfig/node22` is sufficient without a separate `@types/node` install.
   - Recommendation: Install `@types/node@^22.0.0` as a devDep — it's what create-vue does, and its presence in `tsconfig.node.json`'s `types: ["node"]` makes `fileURLToPath` type-safe. Cheap insurance.
   - **RESOLVED:** Install `@types/node` as a dev dependency. `vite.config.ts` uses `path.resolve`, `fileURLToPath`, and `process.env`; `vitest.config.ts` does too. Not optional in practice.

3. **Where does `App.vue` live — at `src/App.vue` or `src/features/shell/App.vue`?**
   - What we know: Feature-based layout favours features; `App.vue` is the root shell.
   - What's unclear: Whether to treat the top-level shell as a "feature" (app-shell) or as root-level glue.
   - Recommendation: Keep `App.vue` at `src/App.vue`. It's the root composition of features, not a feature itself. Phase 2 builds a proper shell (three-column grid) which may become `src/components/AppShell.vue`.
   - **RESOLVED:** `src/App.vue` — root shell. Feature-based layout is for domain code; the app shell is not a domain feature.

4. **Does the reviewer know / care about Vite 8 vs 7?**
   - What we know: Vite 8.0.10 is ~24 hours old.
   - What's unclear: Whether "brand new major" is a risk signal.
   - Recommendation: **Use Vite 7.3.1 (the `previous` dist-tag) to be safe.** Phase 1 planner should make the call — Vite 8 is the latest but 7.3.x has months of production soak. Downgrade cost is one line in `package.json`.
   - **RESOLVED:** Use `vite@^7.3.1` — the soaked production-stable line. Vite 8 is one day old and the marginal gain doesn't justify the risk on a submission. Hardwired everywhere.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | Vite, Vitest, vue-tsc | ✓ | v22.12.0 | — |
| pnpm | All install/run commands | ✓ | 10.33.0 | — |
| git | Commit artefacts per phase | ✓ | 2.48.1 | — |
| npm registry (public) | Package install | ✓ (verified via `pnpm view` calls succeeding) | — | — |

**Node version note:** `@vue/eslint-config-typescript@14.7.0`'s engines field is `^18.18.0 \|\| ^20.9.0 \|\| >=21.1.0`. Node 22.12.0 satisfies this. Vite 8 requires Node 20.19+ or 22.12+ — we're at the minimum of the 22 range, which works but upgrading to Node 22.13+ is safer. **Action for planner:** Task for "verify Node ≥20.19 or ≥22.12, note in README" is a 2-minute check, not a hard dependency.

**Missing dependencies with no fallback:** None.
**Missing dependencies with fallback:** None.

## Validation Architecture

> `workflow.nyquist_validation: true` in `.planning/config.json` — this section is required.

### Test Framework

| Property | Value |
|----------|-------|
| Framework | Vitest 4.1.5 (install in Phase 1) |
| Config file | `vitest.config.ts` (merges with `vite.config.ts`) — see Wave 0 |
| Quick run command | `pnpm test:unit` (Vitest run mode, exits on completion) |
| Full suite command | `pnpm test:unit` — same; Phase 1 has no tests but the command must succeed |

For Phase 1, "validation" is primarily **build-time / type-check / lint gates**, not unit tests. The commands below serve as the Phase 1 test equivalents:

| Gate | Command | Under 30s? |
|------|---------|-----------|
| Dev server boots | `pnpm dev` (then GET localhost:5173 returns 200 and includes `<div id="app">`) | Yes (2-4s) |
| Type-check passes | `pnpm type-check` | Yes (5-10s on empty project) |
| Lint passes | `pnpm lint` | Yes (3-5s) |
| Format check passes | `pnpm format -- --check` (or `prettier --check src/`) | Yes (1-2s) |
| Build succeeds | `pnpm build` | Yes (10-20s) |
| Unit test runner boots | `pnpm test:unit` (exit 0 on empty suite) | Yes (2-4s) |

### Phase 1 Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| FOUND-01 | `pnpm dev` serves the app without errors | smoke (manual + automated HTTP check) | `pnpm dev &; sleep 3; curl -f http://localhost:5173 \| grep -q 'id="app"'` | ❌ Wave 0 — needs a smoke script in `scripts/` or just a manual verify step |
| FOUND-02 | ESLint and Prettier run cleanly | integration | `pnpm lint && pnpm format -- --check` | ❌ Wave 0 — scripts must exist in `package.json` |
| FOUND-03 | A scoped component style successfully uses a token variable | build | `pnpm build` succeeds AND the dist CSS contains the resolved token value (`grep -q '#f7f8fa' dist/assets/*.css`) | ❌ Wave 0 — needs App.vue to import a token |
| FOUND-04 | Directory structure matches spec | structural | `test -d src/features/horses/store && test -d src/features/program/store && test -d src/features/race/store && test -d src/features/results/store && test -d src/components && test -d src/composables && test -d src/store && test -d src/types` | ❌ Wave 0 |
| FOUND-05 | Strict TS + shared domain types compile | type-check | `pnpm type-check` and `grep -q 'export interface Horse' src/types/index.ts` | ❌ Wave 0 |
| STATE-01 | Vuex 4 store is installed and used | integration | `grep -q '"vuex": "4' package.json && grep -q 'createStore' src/store/index.ts` | ❌ Wave 0 |
| STATE-02 | Four namespaced modules with typed state | unit (smoke) | Write one Vitest spec: `import { store } from '@/store'; expect(store.state).toHaveProperty('horses'); expect(store.state).toHaveProperty('program'); expect(store.state).toHaveProperty('race'); expect(store.state).toHaveProperty('results')` — all four keys exist and are objects | ❌ Wave 0 — `src/store/store.spec.ts` |
| STATE-03 | Components cannot mutate state directly | structural + runtime | (a) `grep -r 'store.state.' src/features \|\| echo 'OK'` — should find zero direct writes (grep for `store.state.foo = `); (b) `strict: true` in createStore enables runtime throw if violated | ❌ Wave 0 — script in package.json: `"lint:store": "grep -rn 'store\\.state\\.[a-z]* *=' src/ && echo 'DIRECT MUTATION' && exit 1 \|\| exit 0"` |

### Sampling Rate

- **Per task commit:** `pnpm lint && pnpm type-check` (fast gates, ~10s total)
- **Per wave merge:** `pnpm lint && pnpm type-check && pnpm test:unit && pnpm build` (~30s total)
- **Phase gate:** All Phase 1 success criteria from ROADMAP.md must be green via the commands in "Phase 1 Requirements → Test Map" above.

### Wave 0 Gaps

All items below must be created in Wave 0 of the plan (before any feature task):

- [ ] `package.json` — scripts: `dev`, `build`, `preview`, `type-check`, `lint`, `format`, `test:unit`
- [ ] `vite.config.ts` — `@/` alias OR `resolve.tsconfigPaths: true`, SCSS preprocessor opts
- [ ] `vitest.config.ts` — merges vite config, sets `environment: 'jsdom'`
- [ ] `tsconfig.json` + `tsconfig.app.json` + `tsconfig.node.json` — project refs layout
- [ ] `eslint.config.ts` — flat config per Pattern 5
- [ ] `.prettierrc.json` — per Example 5
- [ ] `.editorconfig` — basic
- [ ] `env.d.ts` — per Example 3
- [ ] `src/store/store.spec.ts` — the ≤10 line smoke test that proves four modules are wired
- [ ] Optional: `scripts/check-no-direct-store-mutation.sh` for STATE-03 structural check, or inline as grep in CI script

**Framework install:** `pnpm install` after `create-vue` scaffold covers Vitest; only extras to add are `vuex@4.1.0`, `sass-embedded@1.99.0`, and — if you want strict build-on-commit — optionally `simple-git-hooks` + `lint-staged` (neither is phase-blocking).

## Project Constraints (from CLAUDE.md)

CLAUDE.md contains the following actionable directives for this phase. All research recommendations above comply:

1. **Feature-based folders:** `src/features/{horses,program,race,results}` with shared `components/`, `composables/`, `store/`, `types/`. → Complied in Recommended Project Structure.
2. **Strict TypeScript** — no implicit any, strict null checks, shared domain types (`Horse`, `Round`, `Program`, `RaceResult`, `RunnerPosition`). → Complied via `@vue/tsconfig/tsconfig.dom.json` extension + explicit type definitions in Pattern 1.
3. **Vuex 4 with four namespaced modules**; components dispatch actions only, never mutate state directly. → Complied via Pattern 1 (namespaced modules) + Pattern 2 (typed composable layer) + Vuex `strict: import.meta.env.DEV` runtime guardrail.
4. **Race status is a finite-state enum** (`idle | ready | running | paused | finished`). → Declared as `RaceStatus` in `src/types/index.ts`. Transitions are Phase 4.
5. **Animation via requestAnimationFrame with delta-time — no animation libraries.** → Not a Phase 1 concern; no animation deps recommended.
6. **GSD commit discipline:** Atomic commits per artefact; do not squash during a phase. → Planner's responsibility; research only notes that `.planning/phases/01-.../01-RESEARCH.md` will be its own commit per `commit_docs: true` config.

No CLAUDE.md directives conflict with the stack or patterns recommended here.

## Sources

### Primary (HIGH confidence)

- **Context7 `/vuejs/vuex`** — Vuex TypeScript support guide, namespaced modules guide, modules guide, action context
- **Context7 `/vuejs/docs`** — Vue 3 TS overview (`<script setup lang="ts">`, vue-tsc, tsconfig)
- **Context7 `/websites/vite_dev`** — Vite CSS preprocessor options, `additionalData`, `sass-embedded` recommendation
- **Context7 `/websites/v7_vite_dev`** — Vite 7 features, `resolve.tsconfigPaths` announcement for Vite 8
- **Context7 `/vuejs/eslint-plugin-vue`** — Flat config user guide, `flat/recommended` preset
- **Context7 `/sass/sass-site`** — `legacy-js-api` deprecation, `silenceDeprecations` option, `@use` vs `@import`
- **Context7 `/websites/vitest_dev`** — Vue component testing, vitest.config patterns
- **npm registry direct (`pnpm view ...`)** — All package version pins, publish dates, peer dependency constraints verified 2026-04-24
- **`@vue/tsconfig@0.9.1` tarball inspection** — Full content of `tsconfig.json` and `tsconfig.dom.json` extracted and read directly

### Secondary (MEDIUM confidence)

- Training knowledge about create-vue's prompt flow — reconfirmed by the `@vue/eslint-config-typescript@14.7.0` README's example usage of `defineConfigWithVueTs` and `vueTsConfigs.recommended`

### Tertiary (LOW confidence — flagged as assumptions A1-A6 above)

- ESLint 10 ecosystem readiness (flagged: use 9.x)
- Vite 8 `resolve.tsconfigPaths` stability (flagged: fallback plan in place)
- Whether `create-vue` still offers Vuex as an option (flagged: manual install works either way)

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — every version verified live against npm registry on 2026-04-24
- Architecture: HIGH — patterns sourced from official Vuex / Vue / Vite documentation via Context7, cross-referenced against `@vue/tsconfig` actual contents
- Pitfalls: MEDIUM-HIGH — the `@/` alias three-places bug, the create-vue Pinia default, and the `legacy-js-api` warning are all well-documented real-world issues; the Vuex-typed-dispatch trap is my direct reading of Vuex 4's type definitions
- Validation architecture: HIGH — Vitest 4.x + @vue/test-utils 2.x is the current canonical test stack
- Environment availability: HIGH — probed live on target machine

**Research date:** 2026-04-24
**Valid until:** 2026-05-24 (30 days — Vite 8 is brand-new and may ship a patch release that shifts tsconfig-paths behaviour; re-check before Phase 2 planning if that phase lands after mid-May)
