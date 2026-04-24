---
phase: 1
slug: foundation-store-architecture
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-04-24
---

# Phase 1 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest 4.x (installed in Wave 0) + `@vue/test-utils 2.x` |
| **Config file** | `vitest.config.ts` (merges with `vite.config.ts`) — Wave 0 |
| **Quick run command** | `pnpm test:unit` (Vitest run mode, exits on completion) |
| **Full suite command** | `pnpm lint && pnpm type-check && pnpm test:unit && pnpm build` |
| **Estimated runtime** | ~30 seconds total (2-20s per gate) |

Phase 1 validation is primarily **type-check / lint / build gates**. The one unit test is a ≤10-line smoke spec proving the four namespaced store modules are wired.

---

## Sampling Rate

- **After every task commit:** `pnpm lint && pnpm type-check` (fast gates, ~10s total)
- **After every plan wave:** `pnpm lint && pnpm type-check && pnpm test:unit && pnpm build` (~30s total)
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 1-XX-YY | TBD | 0 | FOUND-01 | — | N/A | smoke | `pnpm dev & sleep 3 && curl -fsS http://localhost:5173 \| grep -q 'id="app"' && kill %1` | ❌ W0 | ⬜ pending |
| 1-XX-YY | TBD | 0 | FOUND-02 | — | N/A | integration | `pnpm lint && pnpm format --check` | ❌ W0 | ⬜ pending |
| 1-XX-YY | TBD | 0 | FOUND-03 | — | N/A | build | `pnpm build && grep -q '#' dist/assets/*.css` (a component style must resolve a token variable at build time) | ❌ W0 | ⬜ pending |
| 1-XX-YY | TBD | 0 | FOUND-04 | — | N/A | structural | `for d in src/features/horses/store src/features/program/store src/features/race/store src/features/results/store src/components src/composables src/store src/types; do test -d "$d" \|\| exit 1; done` | ❌ W0 | ⬜ pending |
| 1-XX-YY | TBD | 0 | FOUND-05 | — | N/A | type-check | `pnpm type-check && grep -q 'export interface Horse' src/types/index.ts` | ❌ W0 | ⬜ pending |
| 1-XX-YY | TBD | 1 | STATE-01 | — | N/A | integration | `grep -q '"vuex": "^4' package.json && grep -q 'createStore' src/store/index.ts` | ❌ W0 | ⬜ pending |
| 1-XX-YY | TBD | 1 | STATE-02 | — | N/A | unit | `pnpm test:unit src/store/store.spec.ts` (smoke spec asserts `store.state.horses`, `store.state.program`, `store.state.race`, `store.state.results` all present) | ❌ W0 | ⬜ pending |
| 1-XX-YY | TBD | 1 | STATE-03 | — | N/A | structural | `! grep -rnE 'store\.state\.[a-z]+\s*=' src/` (zero direct assignments to store.state); plus Vuex `strict: import.meta.env.DEV` runtime guardrail | ❌ W0 | ⬜ pending |

*Task IDs will be filled in by the planner. Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

Files that MUST exist before later waves can run their verify commands:

- [ ] `package.json` — scripts: `dev`, `build`, `preview`, `type-check`, `lint`, `format`, `test:unit`
- [ ] `vite.config.ts` — `@/` alias (or `resolve.tsconfigPaths: true`), SCSS preprocessor opts with `sass-embedded`, `api: 'modern-compiler'`, `silenceDeprecations: ['legacy-js-api']`
- [ ] `vitest.config.ts` — merges vite config, `environment: 'jsdom'`
- [ ] `tsconfig.json` + `tsconfig.app.json` + `tsconfig.node.json` — project references layout extending `@vue/tsconfig/tsconfig.dom.json`
- [ ] `eslint.config.ts` — flat config, `eslint-plugin-vue` flat/recommended + `@vue/eslint-config-typescript`
- [ ] `.prettierrc.json` + `.editorconfig`
- [ ] `env.d.ts` — shim for `*.vue` imports + `import.meta.env`
- [ ] `src/types/index.ts` — `Horse`, `Round`, `Program`, `RaceResult`, `RunnerPosition`, `RaceStatus`
- [ ] `src/store/store.spec.ts` — ≤10-line smoke spec verifying the four modules are wired
- [ ] `src/store/index.ts` — `createStore` with `InjectionKey`, four namespaced modules, `strict: import.meta.env.DEV`

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Visual sanity check of `pnpm dev` | FOUND-01 | Browser render is inherently visual; automated HTTP smoke covers server-up, not paint | Open `http://localhost:5173` — confirm no console errors and the page is a blank-but-styled shell |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies declared
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all ❌ file-existence dependencies above
- [ ] No `--watch` flags in any verify command
- [ ] Feedback latency < 30s
- [ ] `nyquist_compliant: true` set in frontmatter (flipped by planner when plan tasks map 1:1 to the rows above)

**Approval:** pending
