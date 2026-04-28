---
phase: 6
slug: e2e-validation-ci-scripts
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-04-28
---

# Phase 6 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | `@playwright/test` 1.59.1 (E2E) + `vitest` 4.1.5 (unit, untouched) |
| **Config file** | `playwright.config.ts` (project root) — exists, no edits required |
| **Quick run command (E2E single)** | `pnpm test:e2e --project=chromium e2e/<spec>.spec.ts` |
| **Full E2E suite** | `pnpm test:e2e` |
| **Quick run command (unit)** | `pnpm test:unit` (uses `--passWithNoTests`) |
| **Phase gate** | `pnpm type-check && pnpm lint && pnpm test:unit && pnpm test:e2e` |
| **Estimated runtime** | unit ~3s · E2E full ~30s @ speed=10 (chromium-only) |

---

## Sampling Rate

- **After every task commit (Plan 06-01 — production wiring):** `pnpm type-check && pnpm lint && pnpm test:unit` — guarantees speed multiplier inject + data-testid additions don't regress types/lint/unit specs.
- **After every task commit (Plan 06-02 / 06-03 — spec authoring):** Run the just-written spec in isolation: `pnpm test:e2e e2e/<that-file>.spec.ts`.
- **After every plan wave:** `pnpm test:e2e` (full suite — both specs green).
- **Before `/gsd-verify-work`:** Both `pnpm test:unit` and `pnpm test:e2e` must be green.
- **Clean-checkout simulation (TEST-06 acceptance):** `rm -rf node_modules && pnpm install && pnpm exec playwright install && pnpm test:unit && pnpm test:e2e`.
- **Max feedback latency:** ~30 seconds (full E2E at speed=10, chromium-only).

---

## Per-Task Verification Map

> Filled by the planner once tasks are written. Below is the requirement-level scaffold; each plan's tasks slot into this matrix during planning.

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 6-01-XX | 06-01 | 1 | TEST-04, TEST-05 (wiring) | — | Speed multiplier opt clamped to [0.1, 100]; testids visible in rendered DOM | unit + grep | `pnpm test:unit && grep -c 'data-testid' src/components src/features` | ❌ W0 | ⬜ pending |
| 6-02-XX | 06-02 | 2 | TEST-04 | — | Happy-path spec exits 0; toHaveCount(6) for results-round-* | E2E | `pnpm test:e2e e2e/happy-path.spec.ts` | ❌ W0 | ⬜ pending |
| 6-03-XX | 06-03 | 2 | TEST-05, TEST-06 | — | Pause/resume spec exits 0; 0 ≤ Δx ≤ 60px after resume; paused stillness 200ms | E2E + docs | `pnpm test:e2e e2e/pause-resume.spec.ts && grep -q 'pnpm exec playwright install' README.md` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

Files that must exist before specs can run. All created during Phase 6 itself (no out-of-phase dependencies):

- [ ] `e2e/selectors.ts` — exported testid constants and parameterized selector functions (Plan 06-01)
- [ ] `data-testid` attributes wired into `AppHeader.vue`, `RaceTrack.vue`, `RaceLane.vue`, `ProgramRoundTable.vue`, `ResultsRoundTable.vue` (Plan 06-01)
- [ ] `?speed=N` parsing in `main.ts` + injection through `App.vue` → `AppLayout.vue` → `RaceTrack.vue` → `useRaceEngine` opts (Plan 06-01)
- [ ] `dt * speedMultiplier` line in `useRaceEngine.tick` (Plan 06-01)
- [ ] `e2e/vue.spec.ts` DELETED (Plan 06-01, per D-04)
- [ ] `e2e/happy-path.spec.ts` — TEST-04 (Plan 06-02)
- [ ] `e2e/pause-resume.spec.ts` — TEST-05 (Plan 06-03)
- [ ] `README.md` "Running tests" section — `pnpm exec playwright install` documented (Plan 06-03, satisfies TEST-06 clean-checkout requirement)
- [ ] (No new framework install — `@playwright/test` and `vitest` already pinned in package.json from Phase 1)

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Reviewer-friendly visual sanity check | UI-01..UI-04 (already covered Phase 2) | UI is decided/shipped; this phase only adds testids | After Plan 06-01: `pnpm dev`, confirm app still renders correctly with no visual regression at 1280px, 1440px viewports |
| Clean-checkout simulation in CI shape | TEST-06 | Verifies that a fresh contributor (or reviewer) can run both commands without local state assumptions | After Plan 06-03: `rm -rf node_modules && pnpm install && pnpm exec playwright install && pnpm test:unit && pnpm test:e2e` — both must exit 0 |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references (selectors.ts, both spec files, README addition)
- [ ] No watch-mode flags (`vitest` uses `run` mode; `playwright test` is one-shot)
- [ ] Feedback latency < 60s (full E2E at speed=10 well under)
- [ ] `nyquist_compliant: true` set in frontmatter after planner fills the per-task matrix and reviewer signs off

**Approval:** pending
