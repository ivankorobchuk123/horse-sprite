---
phase: 01-foundation-store-architecture
plan: 01
subsystem: infra
tags: [vue3, vite, typescript, pnpm, eslint9, prettier, vitest, vuex, sass-embedded, scaffolding, tooling]

requires: []
provides:
  - Vue 3 + Vite 7.3 + TypeScript + pnpm project shell
  - Strict TypeScript via @vue/tsconfig (strict, verbatimModuleSyntax, moduleResolution:bundler)
  - TS project references (tsconfig.json -> tsconfig.app.json + tsconfig.node.json)
  - Flat ESLint 9 config with Vue + TypeScript rules + Prettier-skip
  - Prettier 3 with semi:false, singleQuote, printWidth:100, trailingComma:all
  - Vite dev server + @/ alias + SCSS preprocessor (modern-compiler via sass-embedded)
  - Vitest jsdom environment (exit 0 on empty suite)
  - package.json scripts: dev, build, preview, build-only, type-check, lint, format, test:unit, test:unit:watch, test:e2e
  - vuex@4.1.0 installed (wiring deferred to plan 04)
  - sass-embedded@1.99.0 installed (tokens file to be created in plan 02)
affects: [02-store-skeleton, 03-domain-types, 04-scss-tokens-and-main-wiring, later-phases]

tech-stack:
  added:
    - vue@3.5.33
    - vuex@4.1.0
    - vite@7.3.2 (pinned ^7.3.1 per research §Open Questions #4 — NOT 8.x)
    - typescript@5.9.3 (pinned ~5.9.0 per @vue/tsconfig peer)
    - vue-tsc@3.2.7
    - "@vue/tsconfig@0.9.1"
    - "@vitejs/plugin-vue@6.0.6"
    - "@tsconfig/node22@22.0.5"
    - "@types/node@22.19.17"
    - eslint@9.37.0 (stay on 9.x per pitfall 7; ESLint 10 rejected)
    - eslint-plugin-vue@10.9.0
    - "@vue/eslint-config-typescript@14.7.0"
    - "@vue/eslint-config-prettier@10.2.0"
    - prettier@3.8.3
    - sass-embedded@1.99.0
    - vitest@4.1.5
    - "@vue/test-utils@2.4.8"
    - jsdom@29.0.2
    - "@playwright/test@1.59.1"
    - jiti@2.6.1
    - npm-run-all2@8.0.4
  patterns:
    - "TS project references: root tsconfig.json has files:[] and references app + node configs (Pitfall 6 — strict lives in tsconfig.app.json via @vue/tsconfig extension, not in the root)"
    - "@/ alias declared in both vite.config.ts (resolve.alias) and tsconfig.app.json (paths) — Pitfall 2 belt-and-braces"
    - "Flat ESLint config in TypeScript loaded via jiti; uses defineConfigWithVueTs + pluginVue.configs['flat/recommended'] + vueTsConfigs.recommended + skipFormatting"
    - "Vitest inherits vite config via mergeConfig — single source of truth for alias, preprocessor, plugins"
    - "SCSS preprocessor: sass-embedded + additionalData auto-injects @use '@/assets/styles/tokens' (tokens file arrives in plan 02)"

key-files:
  created:
    - package.json
    - pnpm-lock.yaml
    - tsconfig.json
    - tsconfig.app.json
    - tsconfig.node.json
    - eslint.config.ts
    - .prettierrc.json
    - .editorconfig
    - .gitignore
    - .gitattributes
    - vite.config.ts
    - vitest.config.ts
    - index.html
    - env.d.ts
    - src/main.ts
    - src/App.vue
    - e2e/tsconfig.json
    - e2e/vue.spec.ts
    - playwright.config.ts
    - public/favicon.ico
    - README.md
    - .vscode/extensions.json
  modified: []

key-decisions:
  - "Pinned vite to ^7.3.1 explicitly — create-vue scaffolded vite 8.x; research §Open Questions #4 RESOLVED: stay on Vite 7.3 for this submission (stable, proven with all ecosystem plugins)"
  - "Pinned eslint to ~9.37.0 — create-vue scaffolded eslint 10.x; stay on 9.x per pitfall 7 (long-tail plugin ecosystem still settling on 10)"
  - "Pinned typescript to ~5.9.0 — create-vue scaffolded TS 6.x; @vue/tsconfig@0.9.1 is tested against 5.9, not 6.0"
  - "Swapped @tsconfig/node24 -> @tsconfig/node22 per plan (Node 22 LTS is the project engine; 24 would diverge)"
  - "Removed oxlint + eslint-plugin-oxlint (create-vue bundled it). Plan specifies a single `eslint .` lint script; oxlint adds a second linter without reviewer value. `@vue/eslint-config-prettier/skip-formatting` is the canonical prettier-skip entry."
  - "Removed vite-plugin-vue-devtools + @types/jsdom — not required by plan; devtools is a dev-time UI overlay, @types/jsdom duplicates what Vitest's own types supply"
  - "Dropped explicit `api: 'modern-compiler'` from vite.config.ts SCSS options — Vite 7.3 type removed the field (modern-compiler is now the only API when sass-embedded is installed). silenceDeprecations still works via sass-embedded StringOptions."
  - "Added --passWithNoTests to test:unit script — Vitest 4 exits 1 on empty suite in run mode by default; plan requires exit 0 on empty suite for phase 1"
  - "Added PDF brief (Insider - Vue.js Test task .pdf) to .gitignore — reference material, not source of truth"

patterns-established:
  - "Gate sequence (every plan must pass): pnpm lint -> prettier --check src/ -> pnpm type-check -> pnpm build -> pnpm test:unit -> pnpm dev smoke"
  - "File-by-file git add (never `git add .`) — commits stay atomic per plan task"
  - "Config files owned by root: tsconfig.*, eslint.config.ts, vite.config.ts, vitest.config.ts, .prettierrc.json, .editorconfig, .gitignore; src/ is domain-only"
  - "Scaffold divergences pinned explicitly in package.json — no caret-compatible upgrades on foundation deps"

requirements-completed:
  - FOUND-01
  - FOUND-02

duration: 7min
completed: 2026-04-24
---

# Phase 01 Plan 01: Vue 3 + Vite + TS Project Scaffold Summary

**Vue 3.5 + Vite 7.3 + TypeScript 5.9 + pnpm project scaffolded with strict TS, flat ESLint 9 (Vue+TS+Prettier-skip), sass-embedded, Vuex 4 installed — all six tooling gates (lint / prettier / type-check / build / test / dev-smoke) green on clean install.**

## Performance

- **Duration:** ~7 min
- **Started:** 2026-04-24T10:36:39Z
- **Completed:** 2026-04-24T10:43:54Z
- **Tasks:** 3 (all autonomous, no checkpoints)
- **Files created:** 22 root-level + src/ files
- **Files modified:** 0 (greenfield scaffold)

## Accomplishments

- `pnpm dev` boots Vue 3 shell on http://localhost:5173 (FOUND-01 satisfied)
- `pnpm lint` + `pnpm format --check` + `pnpm type-check` + `pnpm build` + `pnpm test:unit` all exit 0 on clean checkout (FOUND-02 satisfied)
- Vite version hardwired to ^7.3.1 (resolved as 7.3.2) — no ecosystem risk from Vite 8
- ESLint flat config in TypeScript (`eslint.config.ts`) loaded via jiti — single source of lint truth
- Vuex 4 and sass-embedded pre-installed so plan 02 (tokens) and plan 04 (store wiring) can focus on domain code
- `@/` alias consistent across vite.config.ts (fileURLToPath) and tsconfig.app.json (paths) — Pitfall 2 satisfied

## Task Commits

Each task was committed atomically on branch `master`:

1. **Task 1: Scaffold with create-vue + Vuex + sass-embedded** — `a3bc0b4` (feat)
2. **Task 2: Wire strict TS project refs, flat ESLint, Prettier** — `2aecc83` (feat)
3. **Task 3: Wire vite + vitest configs, prove tooling gates green** — `504f656` (feat)

## Files Created/Modified

### Core tooling (root)
- `package.json` — deps + 10 scripts (dev, build, preview, build-only, type-check, lint, format, test:unit, test:unit:watch, test:e2e)
- `pnpm-lock.yaml` — frozen lockfile (403 resolved packages)
- `tsconfig.json` — project-references root (`files: []`, refs to app + node)
- `tsconfig.app.json` — extends `@vue/tsconfig/tsconfig.dom.json`; `@/*` -> `./src/*`; excludes `__tests__`/`*.spec.ts`
- `tsconfig.node.json` — extends `@tsconfig/node22/tsconfig.json`; covers vite/vitest/eslint configs
- `eslint.config.ts` — flat TS config: defineConfigWithVueTs, flat/recommended, vueTsConfigs.recommended, skipFormatting
- `.prettierrc.json` — semi:false, singleQuote:true, printWidth:100, trailingComma:all
- `.editorconfig` — root=true, 2-space, LF, UTF-8; `[*.md]` override
- `.gitignore` — extended with PDF-brief ignore
- `.gitattributes` — LF enforcement from scaffold
- `vite.config.ts` — vue plugin, `@/` alias, SCSS preprocessor with additionalData + silenceDeprecations
- `vitest.config.ts` — mergeConfig(vite, { environment: jsdom, exclude: [...defaults, 'e2e/**'] })
- `index.html` — title updated to "Horse Racing"; `<div id="app">`
- `env.d.ts` — vite/client reference + `*.vue` module shim

### Source (empty shell)
- `src/main.ts` — `createApp(App).mount('#app')` — NO createPinia (Vuex wiring lands in plan 04)
- `src/App.vue` — placeholder `<h1>Horse Racing</h1>` in `<main>`, no styles yet

### E2E + Playwright (for phase 6)
- `e2e/tsconfig.json`, `e2e/vue.spec.ts`, `playwright.config.ts` — emitted by scaffold, left in place for phase 6

### Misc
- `public/favicon.ico`, `README.md`, `.vscode/extensions.json` — from scaffold

## Decisions Made

| Decision | Rationale |
|----------|-----------|
| Vite pinned to `^7.3.1` (not 8.x) | Research §Open Questions #4 RESOLVED — Vite 7.3 is the stable baseline; 8.x just shipped and ecosystem plugins still catching up |
| ESLint pinned to `~9.37.0` (not 10.x) | Pitfall 7 — `@vue/eslint-config-typescript@14.7.0` accepts both, but community flat-config plugins lag on 10.x |
| TypeScript pinned to `~5.9.0` (not 6.x) | `@vue/tsconfig@0.9.1` and `vue-tsc@3.2.7` tested against 5.9; TS 6 brings unrelated breaking changes not worth absorbing in a case study |
| `@tsconfig/node22` over `@tsconfig/node24` | Node 22 LTS matches `engines.node` constraint; 24 would diverge |
| Removed oxlint + `eslint-plugin-oxlint` | Plan specifies single `eslint .` lint script; second linter adds friction without reviewer signal |
| Dropped `api: 'modern-compiler'` from vite scss config | Vite 7.3 type removed the field — modern-compiler is the default with sass-embedded installed; explicit opt-in now fails type-check |
| `test:unit` uses `--passWithNoTests` | Vitest 4 exits 1 on empty suite in run mode; plan requires exit 0 at this stage |

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Dropped `api: 'modern-compiler'` from vite.config.ts SCSS options**
- **Found during:** Task 3 (type-check gate)
- **Issue:** `pnpm type-check` failed with `TS2769: Object literal may only specify known properties, and 'api' does not exist in type 'SassPreprocessorOptions'`. Vite 7.3's `SassPreprocessorOptions` type was refactored to equal `sass-embedded`'s `StringOptions<'async'>` (via `SassModernPreprocessBaseOptions`), which does not expose an `api` discriminator — modern-compiler is implicit when sass-embedded is installed.
- **Fix:** Removed the `api: 'modern-compiler'` line. `silenceDeprecations: ['legacy-js-api']` and `additionalData` still accepted.
- **Files modified:** vite.config.ts
- **Verification:** pnpm type-check exit 0; pnpm build exit 0; pnpm dev serves with no `[legacy-js-api]` warning (SCSS not yet engaged, but config ready).
- **Committed in:** 504f656 (Task 3 commit)

**2. [Rule 3 - Blocking] Added `--passWithNoTests` to `test:unit` script**
- **Found during:** Task 3 (test gate)
- **Issue:** `pnpm test:unit` (i.e. `vitest run`) exited with code 1: "No test files found, exiting with code 1". Plan's `<acceptance_criteria>` requires exit 0 on empty suite.
- **Fix:** Changed `"test:unit": "vitest run"` to `"test:unit": "vitest run --passWithNoTests"` in package.json.
- **Files modified:** package.json
- **Verification:** pnpm test:unit -> "No test files found, exiting with code 0" (exit 0).
- **Committed in:** 504f656 (Task 3 commit)

**3. [Rule 3 - Blocking] Downgraded create-vue's TypeScript 6.0 pin to ~5.9.0**
- **Found during:** Task 1 (package.json audit before install)
- **Issue:** Scaffold emitted `"typescript": "~6.0.0"`. Plan's research matrix pins `typescript: ~5.9.x`, noting `@vue/tsconfig@0.9.1` and `@vue/eslint-config-typescript@14.7.0` are tested against 5.9.
- **Fix:** Changed `"typescript": "~5.9.0"` in package.json prior to `pnpm install`.
- **Files modified:** package.json
- **Verification:** pnpm install resolved typescript@5.9.3; type-check/build/lint all green.
- **Committed in:** a3bc0b4 (Task 1 commit)

**4. [Rule 3 - Blocking] Downgraded create-vue's Vite 8.0.8 pin to ^7.3.1**
- **Found during:** Task 1 (package.json audit before install)
- **Issue:** Scaffold emitted `"vite": "^8.0.8"`. Plan HARDWIRES vite to `^7.3.1` per research §Open Questions (RESOLVED) #4.
- **Fix:** Changed `"vite": "^7.3.1"` in package.json prior to `pnpm install`.
- **Files modified:** package.json
- **Verification:** pnpm install resolved vite@7.3.2; all gates green.
- **Committed in:** a3bc0b4 (Task 1 commit)

**5. [Rule 3 - Blocking] Downgraded create-vue's ESLint 10.x pin to ~9.37.0**
- **Found during:** Task 1 (package.json audit before install)
- **Issue:** Scaffold emitted `"eslint": "^10.2.1"`. Plan pitfall 7 says stay on 9.x for the case study.
- **Fix:** Changed `"eslint": "~9.37.0"` in package.json prior to `pnpm install`.
- **Files modified:** package.json
- **Verification:** pnpm install resolved eslint@9.37.0; pnpm lint exit 0.
- **Committed in:** a3bc0b4 (Task 1 commit)

**6. [Rule 2 - Missing Critical] Added `Insider - Vue.js Test task .pdf` to .gitignore**
- **Found during:** Task 1 (review of untracked files)
- **Issue:** The case-study PDF brief was sitting untracked in the repo root. Plan does not commit it, but leaving it untracked risks future `git add .` mistakes. A `.gitignore` entry is the correct answer.
- **Fix:** Appended `Insider - Vue.js Test task .pdf` to `.gitignore`.
- **Files modified:** .gitignore
- **Verification:** `git status` no longer lists the PDF as untracked; `git check-ignore -v 'Insider - Vue.js Test task .pdf'` returns the `.gitignore` rule.
- **Committed in:** a3bc0b4 (Task 1 commit)

**7. [Rule 3 - Blocking] Swapped @tsconfig/node24 -> @tsconfig/node22 and removed oxlint**
- **Found during:** Task 1 (plan spec requires @tsconfig/node22)
- **Issue:** Scaffold shipped `@tsconfig/node24` and an oxlint stack. Plan's tsconfig.node.json extends `@tsconfig/node22`, and the plan's lint script is a single `eslint .` (no oxlint).
- **Fix:** Replaced the tsconfig package + removed oxlint/eslint-plugin-oxlint/.oxlintrc.json before install.
- **Files modified:** package.json (swap); .oxlintrc.json (deleted before first commit)
- **Verification:** tsconfig.node.json resolves to @tsconfig/node22/tsconfig.json; pnpm lint runs only ESLint.
- **Committed in:** a3bc0b4 (Task 1 commit)

---

**Total deviations:** 7 auto-fixed (6 Rule 3 blocking fixes + 1 Rule 2 missing-critical). No Rule 4 architectural asks raised.
**Impact on plan:** All deviations resolve drift between create-vue's 2026-04 template output and the research-pinned version matrix. Zero scope creep — plan's intent is preserved byte-for-byte in every config file, only dependency pins diverged to match the plan's explicit version matrix rather than accept the scaffold's caret-resolved upgrades.

## Issues Encountered

- The pnpm install emits a warning: `Failed to create bin at ... sass/sass.js`. This is a known upstream pnpm packaging quirk where sass-embedded bundles sass as a sub-dep but the bin symlink resolution fails. sass-embedded's own binary (`sass-embedded`) is installed correctly and Vite uses that, so SCSS compilation is unaffected. No action needed.
- Vitest 4 changed empty-suite default from exit 0 to exit 1. Plan's prose (copied from research written against Vitest 3) assumed exit 0; fixed via `--passWithNoTests` flag. Noted for future vitest-version bumps.
- Create-vue (3.22+) removed Vuex as a selectable option — only Pinia is offered. Plan already anticipated this; `pnpm add vuex@4.1.0` post-scaffold is the documented path.

## User Setup Required

None — no external service configuration required. Tooling runs locally via pnpm.

## Next Phase Readiness

- Tooling gates: ALL GREEN on `master`. Plan 02 (store skeleton / domain types / scss tokens) can start immediately.
- `@/` alias ready for `src/store/`, `src/types/`, `src/features/*` imports.
- SCSS preprocessor ready — `additionalData` will auto-inject `src/assets/styles/tokens.scss` as soon as plan 02 creates it. No vite.config changes needed in plan 02.
- `vuex@4.1.0` installed but not imported anywhere — plan 04 wires it into `main.ts` via `createStore` + `InjectionKey<Store<RootState>>`.
- No blockers for plan 02.

## Self-Check

Files created (spot check):
- FOUND: package.json
- FOUND: pnpm-lock.yaml
- FOUND: vite.config.ts
- FOUND: vitest.config.ts
- FOUND: tsconfig.json
- FOUND: tsconfig.app.json
- FOUND: tsconfig.node.json
- FOUND: eslint.config.ts
- FOUND: .prettierrc.json
- FOUND: .editorconfig
- FOUND: env.d.ts
- FOUND: src/main.ts
- FOUND: src/App.vue

Commits (verified via git log):
- FOUND: a3bc0b4 (Task 1)
- FOUND: 2aecc83 (Task 2)
- FOUND: 504f656 (Task 3)

## Self-Check: PASSED

---
*Phase: 01-foundation-store-architecture*
*Completed: 2026-04-24*
