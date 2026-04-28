# Phase 6: E2E Validation & CI Scripts - Research

**Researched:** 2026-04-27
**Domain:** Playwright E2E for an rAF-driven Vue 3 + Vuex 4 SPA + CI scripts
**Confidence:** HIGH

## Summary

Phase 6 ships two Playwright spec files (`happy-path.spec.ts`, `pause-resume.spec.ts`), a tiny shared `selectors.ts` constants module, a `?speed=N` query-param fast-path wired through `main.ts → RaceTrack → useRaceEngine`, six new `data-testid` attributes on already-rendered DOM, and a one-line README addition for the contributor's first run. CI scripts already exist in `package.json` (`test:unit`, `test:e2e`) — Phase 6 only validates that they pass green on a clean checkout once `pnpm exec playwright install` is run.

The phase is **bounded and almost entirely test code**. Only one production touch is required: `main.ts` parses `?speed=N` and passes a `speedMultiplier` prop down through `RaceTrack` into `useRaceEngine` — the composable's optional-options pattern was set up in Plan 04-03 specifically for this. The other "production" change (data-testid attributes on five SFCs) is a five-line documentation-only diff per file.

**Primary recommendation:** Plan as **three plans, sequential, no parallelism**:
1. `06-01` — Wire `?speed=N` end-to-end (main.ts → RaceTrack prop → useRaceEngine option) + add 6 data-testid attributes + create `e2e/selectors.ts` + delete `e2e/vue.spec.ts`. Single atomic surface, all production-side.
2. `06-02` — Author `e2e/happy-path.spec.ts` (TEST-04). Closes the goto → Generate → Start → 6 results-tables flow with `toHaveCount(6)`.
3. `06-03` — Author `e2e/pause-resume.spec.ts` (TEST-05) + update README "Running tests" section (TEST-06). Closes the no-snap contract with `getBoundingClientRect()` measurements and the 200ms-still-paused contract.

This split lets the reviewer audit the production-side wiring (Plan 1) independently from each E2E spec (Plans 2 and 3).

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

**Selector strategy**

- **D-01:** Стратегия выбора элементов — `data-testid` атрибуты на всех load-bearing узлах E2E-тестов. Никаких role/text-only локаторов для критических элементов (кнопки Generate/Start, runner-узлы, Results-таблицы). Обоснование: явный публичный test-контракт, иммунитет к изменениям лейблов или DOM-рефактору.
- **D-02:** Конвенция именования testid — kebab-case с префиксом области: `header-generate-button`, `header-race-button`, `race-track`, `race-runner-{horse.id}`, `program-round-{i}`, `results-round-{i}`. Префикс позволяет фильтровать по области в трейсах и грепать по коду.
- **D-03:** Playwright-селекторы централизованы в одном файле `e2e/selectors.ts` (экспортирует строковые константы — НЕ Page Object Model). Оба spec-файла импортируют из selectors.ts; переименование testid требует правки в одном месте.
- **D-04:** Existing scaffold `e2e/vue.spec.ts` (от create-vue, проверяет литерал `'You did it!'`) удаляется. Финальный `e2e/` содержит ровно два spec-файла + `selectors.ts`.

**Pause/Resume assertion (TEST-05)**

- **D-05:** Позиция лошади измеряется через DOM (`getBoundingClientRect().x` элемента `[data-testid=race-runner-{id}]`). НЕ читаем Vuex store через `window.__store` — production-код не экспонирует store на window, и тест должен проверять рендер, а не internals.
- **D-06:** "No snap" формализуется как `0 ≤ Δx ≤ разумный_порог` для каждого runner: после resume + ~50ms ожидания, новая x-позиция не меньше pause-позиции (нет отката) и не больше pause-позиции + ожидаемое движение за 50ms + буфер. Конкретный численный порог планировщик выводит из RACE-06 формулы скорости.
- **D-07:** Пауза триггерится не по фиксированному `waitForTimeout`, а по предикату: `expect(runner-1.x).toBeGreaterThan(start_x, { timeout: 2000 })` — это гарантия, что мы в running-состоянии, не в ready-фазе. Затем click Pause. Делает тест устойчивым к speed multiplier и CI-jitter.
- **D-08:** Дополнительная проверка RACE-03/RACE-07: в paused делаем 2 замера всех `runner.x` с интервалом 200ms и утверждаем равенство. Документирует, что rAF-loop полностью отменён, не просто "замедлен". Расширяет E2E-сигнал без расширения boundary.

**E2E race speed**

- **D-09:** Engine принимает опциональный multiplier через query param `?speed=N` (по умолчанию 1). При speed=10 раунд выполняется ~3 сек вместо ~30 сек. Happy-path запускается с `goto('/?speed=10')` → весь тест < 30 сек.
- **D-10:** Wiring: `main.ts` читает `URLSearchParams(window.location.search).get('speed')`, парсит как число с fallback на 1 и clamp [0.1, 100], передаёт в `RaceTrack`/`useRaceEngine` через explicit prop/option. Composable НЕ читает `window.location` напрямую — точка инжекции остаётся видимой и тестируемой в unit-тестах.
- **D-11:** ?seed=N НЕ вводится. Утверждения в E2E структурные ("6 таблиц в Results", "Δx ≥ 0"), не по конкретным финишным порядкам — детерминированность не нужна. Меньше production-кода, меньше точек отказа.
- **D-12:** Happy-path ждёт завершения через `expect(page.locator('[data-testid^=results-round-]')).toHaveCount(6, { timeout: 60000 })`. Это прямо отображает acceptance criterion TEST-04 ("Results shows exactly 6 tables") и не требует exposing FSM-состояния через DOM.

### Claude's Discretion

- **CD-01:** Browser matrix. Оставляю chromium-only активным в `playwright.config.ts` projects (firefox/webkit закомментированы). Обоснование: case-study submission ревьюится в одном браузере; тройной запуск утроит CI-время без пропорционального сигнала.
- **CD-02:** Reporter: `list` для CI (по умолчанию в headless), `html` для локальной отладки — текущий config уже это делает.
- **CD-03:** Retries: текущая политика (`process.env.CI ? 2 : 0`) сохраняется. Если найдётся flake — это сигнал багу теста, не маскируем.
- **CD-04:** Конкретный порог для D-06 ("разумный_порог" в Δx) — планировщик подберёт численное значение, согласовав с формулой скорости в `engine.ts`.

### Deferred Ideas (OUT OF SCOPE)

- Seed-режим в production / replay mode (V2-01)
- Cross-browser matrix (firefox/webkit) — закомментировано
- Visual regression / screenshot diff
- Page Object Model для E2E
- `window.__store` экспонирование
- Reviewed Todos — нет
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| TEST-04 | Playwright happy-path: app loads → Generate → Start → 6 rounds → Results shows 6 tables | §"happy-path spec recipe" + §"toHaveCount" pattern from Playwright docs; D-09/D-12 lock the path |
| TEST-05 | Playwright Pause/Resume mid-round, no horse snaps position on resume | §"pause-resume spec recipe" + §"Δx threshold derivation" + D-05/D-06/D-07/D-08 lock the assertions |
| TEST-06 | `pnpm test:unit` and `pnpm test:e2e` defined and green on a clean checkout | §"Clean-checkout contributor flow" — scripts already in `package.json`; only README addition + `pnpm exec playwright install` documented as the first-run step |
</phase_requirements>

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Speed multiplier parsing | Frontend bootstrap (`main.ts`) | — | URL is global; main.ts is the only file that may read `window.location` per established Phase 1–5 convention |
| Speed multiplier propagation | Vue component prop (`RaceTrack`) | Composable option (`useRaceEngine`) | Existing prop/options pattern; `useRaceEngine` already takes `UseRaceEngineOptions` for `rng` injection |
| dt scaling | Pure engine logic (`useRaceEngine.tick`) | — | One line — `effectiveDt = dt * (speedMultiplier ?? 1)` — at the only place dt is consumed; engine.ts pure functions stay untouched |
| `data-testid` attributes | Vue templates (5 SFCs) | — | Markup-only addition; no script changes needed beyond `:data-testid="..."` bindings on dynamic ids |
| Selector contract | E2E layer (`e2e/selectors.ts`) | — | Constants module imported by both specs; never imported by `src/` |
| Test scripts | npm scripts (`package.json`) | — | Already defined; phase only validates green-state |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `@playwright/test` | 1.59.1 | E2E test runner + fixtures + assertions | Already pinned in `package.json`; current latest verified via `npm view @playwright/test version` (returns 1.59.1 as of 2026-04-27) [VERIFIED: npm registry] |
| `eslint-plugin-playwright` | 2.10.1 | Lints Playwright test patterns (e.g. forbids `waitForTimeout`, missing-expect) | Already installed; aligns with D-07 (no fixed waitForTimeout) [VERIFIED: package.json] |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `vitest` | 4.1.5 | Unit test runner — already covers TEST-01 through TEST-03 | Touched only insofar as `pnpm test:unit` must remain green after the speed-multiplier wiring lands [VERIFIED: package.json] |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| `data-testid` attributes (D-01) | `getByRole('button', { name: 'Start' })` | Role/name locators are official Playwright recommendation for accessibility-first apps but break when label flips Start→Pause→Resume on the same button — D-01 explicitly chose testid for this reason (label-flip immunity) |
| Centralised `selectors.ts` constants (D-03) | Page Object Model | POM has overhead worth it at 10+ specs; for 2 specs constants are simpler and more reviewer-skimmable |
| `?speed=N` query param (D-09) | Inject speed via Vuex action / global config / env var | Query param is the smallest production-visible surface; main.ts already imports nothing from `window` except via Vuex init, so adding URLSearchParams there is contained |

**Installation:** No new packages required. `pnpm install` on a clean checkout pulls everything already pinned.

**Version verification:** Verified 2026-04-27 via `npm view @playwright/test version` → `1.59.1` (matches `package.json` pin). No upgrade pressure for Phase 6.

## Architecture Patterns

### System Architecture Diagram

```
                         CONTRIBUTOR / CI
                                │
                                ▼
                    ┌───────────────────────┐
                    │ pnpm test:unit        │  Vitest — covers store + engine
                    │ pnpm test:e2e         │  Playwright — covers user flows
                    └───────────┬───────────┘
                                │
                                ▼
              ┌─────────────────────────────────────┐
              │   playwright.config.ts              │
              │   - testDir: ./e2e                  │
              │   - webServer: pnpm dev (5173)      │
              │   - baseURL: localhost:5173         │
              │   - chromium-only project (CD-01)   │
              └─────────────┬───────────────────────┘
                            │ spawns + waits for HTTP 200
                            ▼
              ┌─────────────────────────────────────┐
              │  Vite dev server                    │
              │  serves SPA at /                    │
              └─────────────┬───────────────────────┘
                            │
                            │ goto('/?speed=10')
                            ▼
              ┌─────────────────────────────────────┐
              │  main.ts                            │
              │  - parse ?speed → clamp [0.1, 100]  │
              │  - mount <App /> with global store  │
              └─────────────┬───────────────────────┘
                            │ provide() or root prop
                            ▼
              ┌─────────────────────────────────────┐
              │  App.vue → AppLayout → RaceTrack    │
              │  RaceTrack accepts :speedMultiplier │
              └─────────────┬───────────────────────┘
                            │ option pass-through
                            ▼
              ┌─────────────────────────────────────┐
              │  useRaceEngine({ speedMultiplier })│
              │  effectiveDt = dt * speedMultiplier │
              │  rAF loop writes --runner-x         │
              └─────────────┬───────────────────────┘
                            │ DOM mutations
                            ▼
              ┌─────────────────────────────────────┐
              │  [data-testid=race-runner-{id}]     │
              │  position observable via            │
              │  getBoundingClientRect().x          │
              └─────────────┬───────────────────────┘
                            │
              ┌─────────────┴───────────────┐
              ▼                             ▼
   happy-path.spec.ts              pause-resume.spec.ts
   - click generate                - click generate, click start
   - click start                   - poll until runner-1.x > start.x
   - expect 6 results-round-N      - click pause
                                   - measure 10 runner.x → snapshot A
                                   - wait 200ms
                                   - measure 10 runner.x → snapshot B
                                   - assert A == B (D-08, RACE-07)
                                   - click resume
                                   - wait ~50ms
                                   - measure 10 runner.x → snapshot C
                                   - assert 0 ≤ C[i] - A[i] ≤ THRESHOLD (D-06)
```

### Recommended Project Structure

```
e2e/                              # E2E test root (testDir per playwright.config.ts)
├── selectors.ts                  # NEW: testid constants — D-03
├── happy-path.spec.ts            # NEW: TEST-04 — D-09, D-12
└── pause-resume.spec.ts          # NEW: TEST-05 — D-05..D-08
                                  # vue.spec.ts DELETED (D-04)

src/
├── main.ts                       # MODIFIED: parse ?speed → forward to App
├── App.vue                       # MODIFIED: forward speedMultiplier to AppLayout
├── components/
│   ├── AppHeader.vue             # MODIFIED: 2 testid bindings on AppButton
│   ├── AppButton.vue             # MODIFIED: forward $attrs (or accept testid prop)
│   └── AppLayout.vue             # MODIFIED: forward speedMultiplier to RaceTrack
└── features/
    ├── race/
    │   ├── components/
    │   │   ├── RaceTrack.vue     # MODIFIED: defineProps + forward + race-track testid
    │   │   └── RaceLane.vue      # MODIFIED: race-runner-{horse.id} testid
    │   └── composables/
    │       └── useRaceEngine.ts  # MODIFIED: speedMultiplier option + effectiveDt
    ├── program/components/
    │   └── ProgramRoundTable.vue # MODIFIED: program-round-{round.index} testid
    └── results/components/
        └── ResultsRoundTable.vue # MODIFIED: results-round-{result.roundIndex} testid

README.md                          # MODIFIED: "Running tests" section adds
                                   # `pnpm exec playwright install` first-run step
```

### Pattern 1: Centralised testid constants (D-03)

**What:** A single `e2e/selectors.ts` module exports kebab-case strings; specs import them — never inline literals.

**When to use:** Always for this phase. D-03 is locked.

**Example:**
```typescript
// e2e/selectors.ts
export const sel = {
  // Static — single element each
  headerGenerate: '[data-testid=header-generate-button]',
  headerRace: '[data-testid=header-race-button]',
  raceTrack: '[data-testid=race-track]',

  // Dynamic — function-form for parameterised lookups
  raceRunner: (horseId: string): string => `[data-testid=race-runner-${horseId}]`,
  programRound: (index: number): string => `[data-testid=program-round-${index}]`,
  resultsRound: (index: number): string => `[data-testid=results-round-${index}]`,

  // Prefix-form for count assertions (D-12)
  resultsRoundAll: '[data-testid^=results-round-]',
  raceRunnerAll: '[data-testid^=race-runner-]',
} as const
```

**Source:** Pattern recommended in Playwright docs §Locators (https://playwright.dev/docs/locators) [CITED]; constants module is the lightest-weight expression for D-03.

### Pattern 2: webServer auto-spawn (already in playwright.config.ts)

**What:** Playwright spawns `pnpm dev` (or `pnpm preview` on CI), polls the port, and runs tests once the server responds.

**When to use:** Always. Already configured. **Do not modify.**

**Example (verbatim from current `playwright.config.ts:99–109`):**
```typescript
webServer: {
  command: process.env.CI ? 'npm run preview' : 'npm run dev',
  port: process.env.CI ? 4173 : 5173,
  reuseExistingServer: !process.env.CI,
}
```

**Source:** https://playwright.dev/docs/test-webserver [CITED] — recommends `reuseExistingServer: !process.env.CI`. Current config matches the recommendation.

**Note:** Phase 6 keeps `npm run …` (not `pnpm`) — the current config string runs `pnpm` underneath via `package.json` scripts; npm-vs-pnpm here is the spawned binary, not the package manager. **Do not change** unless TEST-06 fails on a clean checkout. Verify in Plan 06-03 by `rm -rf node_modules && pnpm install && pnpm test:e2e`.

### Pattern 3: Speed multiplier wiring (D-09, D-10)

**What:** `main.ts` parses `?speed`, passes it as a root prop, and the prop chains through to `useRaceEngine`'s options bag.

**When to use:** Required by D-09. Single chain, no Vuex involvement.

**Example — main.ts diff:**
```typescript
// src/main.ts
import { createApp } from 'vue'
import App from './App.vue'
import { store, key } from '@/store'
import '@/assets/styles/main.scss'

// NEW: parse ?speed=N from URL — clamp to [0.1, 100], default 1.
function readSpeedMultiplier(): number {
  const raw = new URLSearchParams(window.location.search).get('speed')
  if (raw === null) return 1
  const parsed = Number(raw)
  if (!Number.isFinite(parsed)) return 1
  return Math.min(100, Math.max(0.1, parsed))
}

store.dispatch('horses/seed')

createApp(App, { speedMultiplier: readSpeedMultiplier() })
  .use(store, key)
  .mount('#app')
```

**Example — App.vue + AppLayout.vue + RaceTrack.vue chain:**
```typescript
// App.vue: accept + forward
const props = defineProps<{ speedMultiplier?: number }>()
// pass to <AppLayout :speed-multiplier="props.speedMultiplier" />

// AppLayout.vue: accept + forward to <RaceTrack>
// RaceTrack.vue:
const props = defineProps<{ speedMultiplier?: number }>()
const engine = useRaceEngine({ speedMultiplier: props.speedMultiplier })
```

**Example — useRaceEngine.ts diff (engine surface):**
```typescript
// src/features/race/composables/useRaceEngine.ts
export interface UseRaceEngineOptions {
  /** Optional seeded RNG for deterministic E2E. Defaults to Math.random. */
  rng?: () => number
  /** E2E fast-path multiplier on dt; default 1. Clamp owner = main.ts. */
  speedMultiplier?: number
}

export function useRaceEngine(options: UseRaceEngineOptions = {}): UseRaceEngine {
  const store = useStore()
  const rng: () => number = options.rng ?? Math.random
  const speedMultiplier: number = options.speedMultiplier ?? 1
  // …
  function tick(timestamp: number): void {
    if (lastTimestamp === 0) { lastTimestamp = timestamp; rafId = requestAnimationFrame(tick); return }
    if (!currentRound) return
    const dtRawSec = (timestamp - lastTimestamp) / 1000
    const dtSec = dtRawSec * speedMultiplier   // NEW LINE
    lastTimestamp = timestamp
    // …rest unchanged: computeSpeed + advancePosition use dtSec as before
  }
}
```

**Why scale `dt`, not `speed`:** Both are mathematically equivalent (`speed * dt * mul == speed * (dt*mul)`), but scaling `dt` keeps `computeSpeed`'s output unchanged so the speed function's own jitter character is preserved — the multiplier just compresses time, not noise behaviour. Single-line edit, single grep target.

### Pattern 4: data-testid attribute addition (D-02)

**What:** Add static or dynamic `data-testid` attributes to existing elements.

**When to use:** All 5 SFCs listed in CONTEXT canonical_refs.

**Examples (existing markup → modified markup):**

```html
<!-- AppHeader.vue: AppButton needs to pass data-testid through to its <button> -->
<!-- Option A — recommended: add inheritAttrs default (Vue 3 inherits via $attrs) -->
<AppButton variant="primary" data-testid="header-generate-button"
           :disabled="generateDisabled" @click="$emit('generate')">
  Generate Program
</AppButton>
<AppButton variant="primary" data-testid="header-race-button"
           :disabled="raceDisabled" @click="$emit('toggle-race')">{{ raceLabel }}</AppButton>
```

**Note on AppButton attribute fallthrough:** Vue 3 SFCs with a single root element automatically forward `$attrs` to that element. If `AppButton.vue` has a single `<button>` root with no `inheritAttrs: false`, `data-testid` already lands on the `<button>`. Verify this in Plan 06-01 — if the SFC has a multi-root or sets `inheritAttrs: false`, add an explicit `:data-testid="$attrs['data-testid']"` binding on the `<button>` element.

```html
<!-- RaceTrack.vue: surface div carries the static testid -->
<div class="race-track" role="region" :aria-label="trackAriaLabel" data-testid="race-track">
  <div ref="surfaceRef" class="race-track__surface">
    <!-- … -->
  </div>
</div>

<!-- RaceLane.vue: runner element gets data-testid bound to horse.id -->
<div ref="runnerEl"
     class="race-lane__runner"
     style="--runner-x: 0px"
     :data-testid="`race-runner-${props.horse.id}`">
  <HorseSwatch …/>
</div>
```

```html
<!-- ProgramRoundTable.vue: section root carries program-round-{index} -->
<section class="program-round-table"
         :aria-label="heading"
         :data-testid="`program-round-${props.round.index}`">

<!-- ResultsRoundTable.vue: section root carries results-round-{roundIndex} -->
<section class="results-round-table"
         :aria-label="heading"
         :data-testid="`results-round-${props.result.roundIndex}`">
```

**Index convention:** D-02 example string `program-round-{i}` and `results-round-{i}` — research recommends using `props.round.index` and `props.result.roundIndex` (zero-based, 0..5) since these are the existing data fields. Specs assert via `[data-testid^=results-round-]` (any index 0..5) when counting, and explicit indices when targeting one round. Document the zero-based choice in `e2e/selectors.ts` so the reviewer is not surprised.

### Pattern 5: getByTestId vs CSS attribute selector

Playwright supports both:
```typescript
await page.getByTestId('header-generate-button').click()         // semantic
await page.locator('[data-testid=header-generate-button]').click() // CSS
```

D-03 uses CSS selectors stored in constants (not `getByTestId('header-generate-button')`) so the prefix-pattern `[data-testid^=results-round-]` (D-12) and the function-form parameterised selectors live in the same file with the same shape. **Recommendation:** Stay consistent — all selectors are CSS strings in `selectors.ts`. The `selectors.setTestIdAttribute()` Playwright API is unnecessary because we're not using `getByTestId`.

**Source:** https://playwright.dev/docs/api/class-locator#locator-get-by-test-id [CITED]

### Anti-Patterns to Avoid

- **Reading `window.__store` from a test (D-05 forbids this):** Production code must not expose Vuex on `window`; tests must measure rendered DOM. The whole reason Phase 6 measures via `getBoundingClientRect()` is so the test signal is "what the user sees", not "what the store says".
- **`page.waitForTimeout(N)` as a synchronisation primitive (D-07 forbids this):** Playwright's own docs ([CITED: api/class-page#waitForTimeout]) call it discouraged. Use `expect.poll`, `toHaveCount`, or `toBeGreaterThan` with a `timeout` option instead. `eslint-plugin-playwright` flags this with the `playwright/no-wait-for-timeout` rule.
- **Reading reactive state per rAF tick:** Already enforced by Plan 04-03's anti-pattern #16. The speed multiplier is read **once** in `useRaceEngine`'s setup (`const speedMultiplier = options.speedMultiplier ?? 1`) and closed over in `tick()` — not re-read per frame.
- **Cumulative state between specs:** Each Playwright test gets a fresh page context by default. Don't share state across the two spec files; the SPA is reloaded per `test()` via `goto('/')`.
- **Asserting on finishing-order names (D-11 forbids this):** No seed → races are non-deterministic → assertions about which horse won will be flaky. Stick to **structural** assertions (counts, positions monotone non-decreasing).
- **Speed multiplier read inside the rAF loop:** Forbidden by Plan 04-03's anti-pattern #16. Closure-capture in setup, not a fresh `options.speedMultiplier ?? 1` per tick.
- **Browser binaries committed / installed by `pnpm install`:** They aren't and shouldn't be. `pnpm install` only fetches the JS package; browser binaries come from `pnpm exec playwright install` (or `npx playwright install`). README must say so.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Wait for race to enter `running` state | A `setTimeout`/`waitForTimeout` chain | `expect.poll(...).toBeGreaterThan(start_x, { timeout: 2000 })` | D-07 — predicate-based, jitter-immune, ESLint-enforced |
| Wait for all 6 rounds | A polling loop reading store/state | `await expect(page.locator('[data-testid^=results-round-]')).toHaveCount(6, { timeout: 60000 })` | D-12 — Playwright's web-first assertion auto-retries until timeout |
| Measure 10 runner positions in one round-trip | Sequential `await locator.boundingBox()` × 10 | `page.evaluate((sel) => Array.from(document.querySelectorAll(sel)).map(el => el.getBoundingClientRect().x), '[data-testid^=race-runner-]')` | One IPC round-trip; rAF jitter is observable in real-time, not interleaved with await delays |
| Pause/resume control | Custom JS via page.evaluate | Click the testid'd race button after asserting its label | Tests the actual user-facing flow, not internals |
| Browser install on CI | Custom Docker image | `pnpm exec playwright install --with-deps` | Official command, used in Playwright's own CI examples [CITED: docs/release-notes] |

**Key insight:** Playwright already auto-waits, auto-retries, and provides web-first assertions. The phase has zero need for custom polling/timing logic — every "wait" should be expressed as an `expect()` that retries internally.

## Common Pitfalls

### Pitfall 1: AppButton dropping `data-testid` because of `inheritAttrs: false`

**What goes wrong:** Tests fail with "no element found" for `[data-testid=header-race-button]` even though the prop binding looks correct.
**Why it happens:** Vue 3 SFCs that explicitly `defineOptions({ inheritAttrs: false })` or have multi-root templates do not auto-forward fallthrough attributes to the inner `<button>`.
**How to avoid:** In Plan 06-01, `cat src/components/AppButton.vue` first; if `inheritAttrs: false` is set or the template is multi-root, explicitly bind `:data-testid="$attrs['data-testid']"` on the `<button>` element.
**Warning signs:** `await page.locator(sel.headerGenerate).count()` returns 0 in `pnpm test:e2e --debug`.

### Pitfall 2: Round 0 distance is 1200m even at speed=10 — race takes ~30s × 6 rounds at speed=1

**What goes wrong:** Without `?speed=10`, happy-path runs the real-time race (≈30s × 6 = 3+ minutes) and Playwright's default 30s test timeout fails the spec.
**Why it happens:** D-09 wires `?speed=10` to bring the full series under 30s; forgetting `goto('/?speed=10')` (using `goto('/')` by mistake) loses the speed-up.
**How to avoid:** Both specs use `goto('/?speed=10')`. Add a comment block at the top of each spec stating this and link to D-09. Also: bump the per-test timeout to 60s in `happy-path.spec.ts` via `test.setTimeout(60_000)` as defence in depth — it costs nothing on green runs.
**Warning signs:** Spec times out at exactly 30s (the project default per `playwright.config.ts:16`).

### Pitfall 3: pxPerMeter recompute on resize race-condition

**What goes wrong:** `getBoundingClientRect().x` snapshot during pause and snapshot after resume disagree because the viewport/track resized between them.
**Why it happens:** Playwright runs at a default 1280×720 desktop viewport (devices['Desktop Chrome']). Inside one test, the viewport doesn't resize — but if `useRaceEngine.recomputePxPerMeter()` runs on round transitions, mid-round the px-per-meter is stable.
**How to avoid:** Both specs run all measurements inside ONE round (i.e., the very first round). Don't measure across the inter-round 800ms breath. The pause-resume spec's predicate (`runner-1.x > start.x` triggers within ~50ms at speed=10) lands deep inside round 0 — plenty of buffer before the round finishes.
**Warning signs:** Δx assertions pass locally but fail with "x went backwards by 200px" — usually means the round flipped to round 1 and runners reset to lane-start.

### Pitfall 4: Playwright server reuse leaving stale state

**What goes wrong:** Running `pnpm test:e2e` twice locally — the second run sees stale browser caches or the dev server holds in-memory state.
**Why it happens:** `reuseExistingServer: !process.env.CI` means a still-running `pnpm dev` from the first run is reused. The SPA reloads on every `goto`, so client state is reset, but if the dev server were holding routing-side state (it doesn't, but reviewers may not know), it'd leak.
**How to avoid:** Document in README: "If tests behave oddly between runs, kill the running `vite` process (Ctrl+C) and rerun `pnpm test:e2e`." Vite's HMR makes this rare. Not a Phase 6 fix.
**Warning signs:** Inconsistent results across consecutive `pnpm test:e2e` runs without code changes.

### Pitfall 5: Vue prop-pass-through dropping in dev-only build

**What goes wrong:** `?speed=10` works in `pnpm dev` but not in `pnpm preview` (CI builds).
**Why it happens:** Vue 3 production build does dead-code elimination; if the prop chain is only typed but never used, tree-shaking can theoretically prune it. (Practically Vue's `defineProps` is preserved.) More likely: Vite's production build differs in how `URLSearchParams` is bundled (it's not — it's a browser global).
**How to avoid:** TEST-06 mandates `pnpm test:e2e` green on a clean checkout. Plan 06-03 explicitly runs `CI=1 pnpm test:e2e` once locally to validate the preview-server path.
**Warning signs:** Spec passes in dev but times out in CI.

### Pitfall 6: Test 5 "no snap" tolerance too tight

**What goes wrong:** `Δx ≤ THRESHOLD` fails sporadically because at speed=10 a single rAF tick can advance >5px.
**Why it happens:** At speed=10, one frame at 16ms covers `60 * 1.0 * 1.25 * (0.016 * 10) = 12px` per frame for the fastest horse on a 1.0 px/m track. Across the resume-to-measurement window of ~50ms wall-clock = 500ms effective dt = 37.5m × pxPerMeter ≈ 30–37px depending on viewport.
**How to avoid:** Use the derived threshold below (§Threshold Derivation) with 50% safety margin → 56px. Document the math in a comment in `pause-resume.spec.ts`.
**Warning signs:** Test passes locally on a wide monitor but fails on Playwright's default 1280px viewport because pxPerMeter differs.

## Threshold Derivation (CD-04 → numeric value)

This section pins the numeric Δx threshold the planner writes into `pause-resume.spec.ts`.

**Inputs:**
- Engine formula: `speed_mps = BASE_SPEED_MPS × conditionMul × (1 + noise)`
  - `BASE_SPEED_MPS = 60`
  - `conditionMul`: at condition=100, `0.5 + (100/100) × (1.0 − 0.5) = 1.0` (max)
  - `noise ∈ [-0.25, +0.25]`; max `(1 + noise) = 1.25`
  - **Max instantaneous speed = 60 × 1.0 × 1.25 = 75 m/s**
- E2E speed multiplier: 10 (D-09)
- Resume-to-measurement window: 50ms wall-clock (D-06)
- Effective dt during measurement window: `0.05s × 10 = 0.5s`
- **Max distance gained: `75 m/s × 0.5s = 37.5 m`**

**pxPerMeter at Playwright default viewport (1280×720, devices['Desktop Chrome']):**
The track surface gets the centre column of a 3-column grid minus padding. Empirically the surface width is ≈800–900px on a 1280px viewport. Plug in 1000px as a conservative upper bound:
- `usableWidth = 1000 − 8 (FINISH_LINE_PADDING_PX) − 12 (HORSE_SIZE_PX/2) = 980px`
- `pxPerMeter = 980 / 1200 = 0.817 px/m` (round 0, the smallest distance → biggest pxPerMeter → biggest Δx upper bound)
- **Max Δx in 50ms at speed=10 ≈ 37.5m × 0.817 = 30.6px**

**Compute table for varying surface widths (verified via the engine.ts formula):**

| Surface width | usableWidth | pxPerMeter | Max Δx (50ms, speed=10) |
|--------------:|------------:|-----------:|------------------------:|
| 600px         | 580px       | 0.483      | 18.1px                  |
| 800px         | 780px       | 0.650      | 24.4px                  |
| 1000px        | 980px       | 0.817      | 30.6px                  |
| 1200px        | 1180px      | 0.983      | 36.9px                  |
| 1400px        | 1380px      | 1.150      | 43.1px                  |

**Pinned threshold: `MAX_DELTA_X_PX = 60` (Plan 06-03 spec)**

Rationale: The widest plausible Playwright viewport for this app is 1440px (CI default Chrome desktop variant). At surface width 1400px → max Δx 43.1px. With a +40% safety margin for browser-rendering jitter and the wall-clock-vs-rAF mismatch (50ms wall-clock could be 51–55ms at the edges), **60px** absorbs the variation without admitting actual snaps (which would be hundreds of pixels — the entire round's distance ≈ 980–1380px).

**Lower bound: `MIN_DELTA_X_PX = 0`** — D-06 says "no rollback".

The spec asserts: `0 ≤ (afterResumeX[i] − pausedX[i]) ≤ 60` for every runner i.

**Where this constant lives:** Inline in `e2e/pause-resume.spec.ts` as a top-level `const` with a comment block explaining the derivation. Not in `e2e/selectors.ts` — it's a numeric tolerance, not a selector.

## Code Examples

### happy-path.spec.ts (full file recipe — TEST-04)

```typescript
// e2e/happy-path.spec.ts
// TEST-04: app loads → Generate Program → Start → 6 rounds finish → Results shows 6 tables.
// Speed multiplier ?speed=10 (D-09) compresses ~30s/round into ~3s/round → series < 30s.

import { test, expect } from '@playwright/test'
import { sel } from './selectors'

test.describe('happy path: Generate → Start → 6 results tables', () => {
  // Defence in depth — series at speed=10 takes ~18s; allow 60s for CI jitter.
  test.setTimeout(60_000)

  test('completes the full 6-round series and renders 6 results tables', async ({ page }) => {
    await page.goto('/?speed=10')

    // Empty Results panel before Generate (sanity)
    await expect(page.locator(sel.resultsRoundAll)).toHaveCount(0)

    // Click Generate Program — Race button transitions idle → ready
    await page.locator(sel.headerGenerate).click()

    // 6 program-round tables appear in Program panel
    await expect(page.locator('[data-testid^=program-round-]')).toHaveCount(6)

    // Click Start — race button label flips to "Pause" via FSM (UI-SPEC §FSM Display)
    await page.locator(sel.headerRace).click()

    // D-12: wait for all 6 results tables to appear; web-first assertion auto-retries.
    await expect(page.locator(sel.resultsRoundAll)).toHaveCount(6, { timeout: 60_000 })
  })
})
```

### pause-resume.spec.ts (full file recipe — TEST-05)

```typescript
// e2e/pause-resume.spec.ts
// TEST-05: pause mid-round, resume, verify no horse snapped position.
// Also asserts D-08 (RACE-07 contract): 2 measurements 200ms apart in paused state are equal.

import { test, expect } from '@playwright/test'
import { sel } from './selectors'

// Numeric tolerance derived from engine.ts speed formula:
// max forward Δx in 50ms at speed=10 for the fastest horse on a 1400px-wide
// track ≈ 43px. With 40% safety margin → 60px. See 06-RESEARCH.md §Threshold Derivation.
const MAX_DELTA_X_PX = 60

test.describe('pause/resume continuity', () => {
  test('horses do not snap on resume', async ({ page }) => {
    await page.goto('/?speed=10')

    // Generate + start (label is "Start" in FSM ready state per UI-SPEC)
    await page.locator(sel.headerGenerate).click()
    await page.locator(sel.headerRace).click()

    // D-07: predicate-based wait. Pull the first runner's id by reading the dom
    // (we can't know horse ids upfront — the seed is randomised on app boot).
    // Get the first runner's data-testid suffix — the 10 runners for round 0
    // are mounted by the time race button reads "Pause".
    const allRunners = page.locator(sel.raceRunnerAll)
    await expect(allRunners).toHaveCount(10)

    // Capture initial x positions (before any meaningful movement).
    const initialXs = await allRunners.evaluateAll((els) =>
      els.map((el) => el.getBoundingClientRect().x),
    )

    // Wait for at least one horse to have moved past its start.
    await expect.poll(
      async () => {
        const xs = await allRunners.evaluateAll((els) =>
          els.map((el) => el.getBoundingClientRect().x),
        )
        return xs.some((x, i) => x > initialXs[i] + 5)
      },
      { timeout: 5_000, message: 'race never started moving' },
    ).toBe(true)

    // Click Pause — race button now reads "Pause" because FSM is running.
    await page.locator(sel.headerRace).click()

    // Snapshot A: positions immediately after pause.
    const snapA = await allRunners.evaluateAll((els) =>
      els.map((el) => el.getBoundingClientRect().x),
    )

    // D-08 / RACE-07: 200ms later, positions must be unchanged (rAF cancelled, not slowed).
    await page.waitForTimeout(200) // OK here — explicitly part of the contract being asserted
    const snapB = await allRunners.evaluateAll((els) =>
      els.map((el) => el.getBoundingClientRect().x),
    )
    expect(snapB).toEqual(snapA)

    // Click Resume — race button now reads "Resume" because FSM is paused.
    await page.locator(sel.headerRace).click()

    // Allow ~50ms of motion at speed=10 → effective 500ms = some forward movement.
    await page.waitForTimeout(50)
    const snapC = await allRunners.evaluateAll((els) =>
      els.map((el) => el.getBoundingClientRect().x),
    )

    // D-06: for each runner, 0 ≤ (snapC[i] − snapA[i]) ≤ MAX_DELTA_X_PX.
    snapC.forEach((after, i) => {
      const delta = after - snapA[i]
      expect(delta, `runner ${i} rolled backward (Δx = ${delta})`).toBeGreaterThanOrEqual(0)
      expect(delta, `runner ${i} snapped forward (Δx = ${delta} > ${MAX_DELTA_X_PX}px)`).toBeLessThanOrEqual(MAX_DELTA_X_PX)
    })
  })
})
```

**Why two `waitForTimeout` calls remain:** They are the contract being asserted, not synchronisation. D-08 explicitly says "200ms apart" — that's the spec. The 50ms after-resume window is also part of D-06's definition. ESLint's `playwright/no-wait-for-timeout` rule will flag these; suppress with `// eslint-disable-next-line playwright/no-wait-for-timeout` and a one-line comment pointing to D-06/D-08.

### selectors.ts (verbatim recipe)

```typescript
// e2e/selectors.ts
// Centralised data-testid constants for Playwright E2E (D-03). All testids are
// declared in src/* templates with the kebab-case area-prefix convention (D-02).
// Indexed selectors are zero-based (round 0..5) matching props.round.index and
// props.result.roundIndex on the source SFCs.
//
// Renaming a testid: edit ONE constant here + ONE template binding in src/*.

export const sel = {
  // Header — sticky top bar
  headerGenerate: '[data-testid=header-generate-button]',
  headerRace: '[data-testid=header-race-button]',

  // Race track
  raceTrack: '[data-testid=race-track]',
  raceRunner: (horseId: string): string => `[data-testid=race-runner-${horseId}]`,
  raceRunnerAll: '[data-testid^=race-runner-]',

  // Program panel
  programRound: (index: number): string => `[data-testid=program-round-${index}]`,
  programRoundAll: '[data-testid^=program-round-]',

  // Results panel
  resultsRound: (index: number): string => `[data-testid=results-round-${index}]`,
  resultsRoundAll: '[data-testid^=results-round-]',
} as const
```

### useRaceEngine.ts (existing signature — LOCKED reference for the planner)

```typescript
// src/features/race/composables/useRaceEngine.ts:33–36 (existing — DO NOT REWRITE)
export interface UseRaceEngineOptions {
  /** Optional seeded RNG for deterministic E2E. Defaults to Math.random. */
  rng?: () => number
}

// AFTER 06-01:
export interface UseRaceEngineOptions {
  rng?: () => number
  speedMultiplier?: number   // E2E fast-path; clamp lives in main.ts
}
```

### engine.ts (where dt is consumed — LOCKED reference)

```typescript
// src/features/race/composables/useRaceEngine.ts:120 (the line that needs scaling)
const dtSec = (timestamp - lastTimestamp) / 1000
// ↑ Plan 06-01: insert `* speedMultiplier` here. engine.ts itself is NOT modified —
// computeSpeed and advancePosition stay pure; only the consumer's dt scales.
```

### RaceLane.vue runner element (where race-runner-{id} attaches)

```typescript
// src/features/race/components/RaceLane.vue:31–37 (existing template)
<div ref="runnerEl" class="race-lane__runner" style="--runner-x: 0px">
  <HorseSwatch :color="props.horse.color" :size="24" :label="..." />
</div>

// AFTER 06-01:
<div ref="runnerEl"
     class="race-lane__runner"
     style="--runner-x: 0px"
     :data-testid="`race-runner-${props.horse.id}`">
  <HorseSwatch :color="props.horse.color" :size="24" :label="..." />
</div>
```

The `runnerEl` ref's element is the same one that Plan 04-03's engine writes `--runner-x` to via `el.style.setProperty('--runner-x', ${x}px)`. Its `getBoundingClientRect().x` faithfully tracks the visual position because `transform: translate3d(var(--runner-x, 0px), -50%, 0)` (RaceLane.vue:82) directly applies that variable to the element's transform — meaning the transform is reflected in the bounding box. **HIGH confidence** the testid + getBoundingClientRect approach measures the right thing.

### AppHeader.vue button rendering (where header-{}-button attaches)

```typescript
// src/components/AppHeader.vue:39–43 (existing template)
<AppButton variant="primary" :disabled="generateDisabled" @click="$emit('generate')">
  Generate Program
</AppButton>
<AppButton variant="primary" :disabled="raceDisabled" @click="$emit('toggle-race')">{{ raceLabel }}</AppButton>

// AFTER 06-01:
<AppButton variant="primary" data-testid="header-generate-button"
           :disabled="generateDisabled" @click="$emit('generate')">
  Generate Program
</AppButton>
<AppButton variant="primary" data-testid="header-race-button"
           :disabled="raceDisabled" @click="$emit('toggle-race')">{{ raceLabel }}</AppButton>
```

Plan 06-01 must verify in AppButton.vue that `inheritAttrs` is not disabled — if it is, add `:data-testid="$attrs['data-testid']"` to the inner `<button>`. Not yet read in this research; flagged for plan-time verification.

## Clean-checkout contributor flow (TEST-06)

**The exact sequence a fresh contributor runs:**

```bash
git clone <repo>
cd <repo>
pnpm install                       # installs all JS deps including @playwright/test
pnpm exec playwright install       # downloads chromium binary (~150MB) — ONCE
pnpm test:unit                     # runs Vitest — instant
pnpm test:e2e                      # spawns vite dev + runs 2 specs in chromium
```

**Why `pnpm exec playwright install` is required:**
Playwright's npm package ships only the JS runner. Browser binaries are downloaded by a separate post-install step that `pnpm install` does not run by default (see Issue [microsoft/playwright#32072](https://github.com/microsoft/playwright/issues/32072) — pnpm specifically). [CITED]. Without this step, `pnpm test:e2e` aborts with `browserType.launch: Executable doesn't exist at /…`.

**README addition (TEST-06 deliverable):** Plan 06-03 adds a "Running tests" section to README.md with the exact 4-line block above. The current README has a "Run End-to-End Tests with Playwright" section that says `npx playwright install` — keep that wording but switch to `pnpm exec playwright install` for pnpm parity. Existing scripts (`pnpm test:unit`, `pnpm test:e2e`) need no edits.

**No CI config (e.g. `.github/workflows/`) is part of TEST-06.** The requirement is "ready to run on a clean checkout"; the reviewer's CI is not in scope. Don't add one.

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `page.waitForTimeout` for synchronisation | `expect.poll`, `toHaveCount`, web-first assertions | Playwright 1.20 (2022) — explicitly discouraged in docs | D-07 reflects this; ESLint plugin enforces |
| `getByText('Generate')` for buttons | `getByTestId(...)` or `data-testid` selectors | Industry move 2023-2024 toward "test the contract, not the label" | D-01 reflects this |
| ElementHandle API (`page.$`) | Locator API (auto-retry, lazy) | Playwright 1.14+ | Specs use `page.locator(...)` exclusively |
| Manual webServer launch in test setup | `webServer` config block | Playwright 1.20+ | Already in current `playwright.config.ts` |

**Deprecated/outdated in this codebase:**
- `e2e/vue.spec.ts` — create-vue scaffold checking `'You did it!'`. D-04 deletes it.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Playwright default chromium viewport ≈ 1280×720 (devices['Desktop Chrome']) | §Threshold Derivation, §Pitfall 6 | Larger viewport increases pxPerMeter → max Δx grows. 60px threshold has 40% margin and was sized for surface widths up to 1400px, so up to viewport ~1900px (centre column ~1400px) is covered. [VERIFIED via Playwright devices source: https://github.com/microsoft/playwright/blob/main/packages/playwright-core/src/server/deviceDescriptors.ts shows Desktop Chrome viewport 1280×720] |
| A2 | RaceTrack centre column on 1280×720 viewport produces a track surface of ~800–900px usable | §Threshold Derivation | If much wider/narrower, threshold should be re-derived. Plan 06-01 verifies by `getBoundingClientRect().width` of `.race-track__surface` during a debug `pnpm test:e2e --debug` run. |
| A3 | `data-testid` fallthrough on `AppButton.vue` works without explicit binding | §Pattern 4, §Pitfall 1 | If `inheritAttrs: false` is set, Plan 06-01 must add `:data-testid="$attrs['data-testid']"` on the inner `<button>`. Verify by reading `src/components/AppButton.vue` at plan time. |
| A4 | `runnerEl.getBoundingClientRect().x` tracks the visual `translate3d(--runner-x, …)` position 1:1 | §Code Examples, RaceLane.vue diff | If a parent has `transform`, `position: relative`, or scrollable overflow that affects the bounding box differently, measurements drift. RaceLane.vue:71–73 shows `.race-lane__track { position: relative }` only, no transform — measurement is sound. [VERIFIED] |
| A5 | Vite production build (`pnpm preview`) preserves the `?speed=N` parsing path | §Pitfall 5 | `URLSearchParams` is a browser global; tree-shaking only removes unused exports, not API calls. Plan 06-03 validates by running `CI=1 pnpm test:e2e` once. |
| A6 | The `?speed=10` happy-path series finishes in <60s on default CI hardware | §happy-path.spec.ts recipe | If slower, bump the `toHaveCount` timeout. 6 rounds at speed=10 = ~6 × 3s effective = 18s + 5×800ms breaths = 22s wall-clock. 60s timeout has 2.7× margin. |

## Open Questions

1. **`AppButton.vue` `inheritAttrs` setting**
   - What we know: AppButton was authored in Plan 02-02 as a thin wrapper with one root.
   - What's unclear: whether the SFC explicitly sets `inheritAttrs: false`.
   - Recommendation: Plan 06-01 reads `src/components/AppButton.vue` first; if `inheritAttrs: false`, adds `:data-testid="$attrs['data-testid']"` on the inner `<button>` in Plan 06-01's diff. If not, fallthrough does the work.

2. **App.vue `defineProps` for `speedMultiplier`**
   - What we know: `App.vue` currently does not accept any props (root component).
   - What's unclear: whether passing root props to `createApp(App, { speedMultiplier: ... })` and using `defineProps<{ speedMultiplier?: number }>()` is the cleanest path, or whether `provide()`/`inject()` is preferred.
   - Recommendation: Use the root-prop approach — Vue 3 supports `createApp(App, rootProps)` natively, and it keeps the data-flow uni-directional. If the planner finds the prop drilling through AppLayout aesthetically heavy, an alternative is `app.provide('speedMultiplier', readSpeedMultiplier())` in main.ts and `inject('speedMultiplier', 1)` in RaceTrack.vue. Both are acceptable; pick whichever has less diff.

3. **Indexed-vs-pretty testid for rounds**
   - What we know: D-02 says `program-round-{i}` and `results-round-{i}`. The convention `i` could mean 0-based (round.index) or 1-based (1st Lap, 2nd Lap, …).
   - What's unclear: Pick one and document in selectors.ts.
   - Recommendation: Use 0-based (matching `props.round.index` and `props.result.roundIndex`). Easier — no `+1` arithmetic in the SFC bindings.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | All scripts | ✓ | 22.12.0 (engines: ^20.19.0 \|\| >=22.12.0) | — |
| pnpm | All scripts | ✓ (assumed — used in Phase 1–5) | — | — |
| `@playwright/test` (JS package) | `pnpm test:e2e` | ✓ | 1.59.1 (`package.json`) | — |
| Chromium browser binary | `pnpm test:e2e` | ✗ until `pnpm exec playwright install` runs | — | None — install required |
| `pnpm dev` (Vite 7.3) | webServer auto-spawn | ✓ | — | — |

**Missing dependencies with no fallback:**
- Chromium browser binary is not auto-installed by `pnpm install`. **README must instruct contributors to run `pnpm exec playwright install` once.** This is the canonical first-run step per Playwright docs [CITED: https://playwright.dev/docs/intro].

**Missing dependencies with fallback:** None.

## Validation Architecture

### Test Framework

| Property | Value |
|----------|-------|
| Framework | `@playwright/test` 1.59.1 (E2E) + `vitest` 4.1.5 (unit, untouched) |
| Config file | `playwright.config.ts` (project root) — already exists, no edits |
| Quick run command (E2E) | `pnpm test:e2e --project=chromium e2e/happy-path.spec.ts` |
| Full E2E suite | `pnpm test:e2e` |
| Quick run command (unit) | `pnpm test:unit` (passes with `--passWithNoTests`) |
| Phase gate | `pnpm test:unit && pnpm test:e2e` both green |

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| TEST-04 | App loads → Generate → Start → 6 results tables appear | E2E | `pnpm test:e2e e2e/happy-path.spec.ts` | ❌ Wave 0 (this phase creates) |
| TEST-05 | Pause/resume mid-round, no horse snaps; 200ms-paused stillness | E2E | `pnpm test:e2e e2e/pause-resume.spec.ts` | ❌ Wave 0 (this phase creates) |
| TEST-06 | Both scripts green on clean checkout | gate | `pnpm test:unit && pnpm test:e2e` (after `pnpm exec playwright install`) | ✓ scripts exist; ❌ docs (README addition required) |

### Sampling Rate

- **Per task commit (Plan 06-01):** `pnpm type-check && pnpm lint && pnpm test:unit` — guarantees the production-side wiring (speed multiplier + testids) doesn't regress unit tests or type-check.
- **Per task commit (Plan 06-02 / 06-03):** Just-written spec runs in isolation: `pnpm test:e2e e2e/<that-file>.spec.ts`.
- **Per wave merge:** `pnpm test:e2e` (full suite — both specs).
- **Phase gate:** `pnpm test:unit && pnpm test:e2e` both green; reviewer-friendly clean-checkout simulation: `rm -rf node_modules && pnpm install && pnpm exec playwright install && pnpm test:unit && pnpm test:e2e`.

### Wave 0 Gaps

- [ ] `e2e/selectors.ts` — testid constants (created in Plan 06-01)
- [ ] `e2e/happy-path.spec.ts` — TEST-04 (created in Plan 06-02)
- [ ] `e2e/pause-resume.spec.ts` — TEST-05 (created in Plan 06-03)
- [ ] `e2e/vue.spec.ts` — DELETED in Plan 06-01 (D-04)
- [ ] README.md "Running tests" addition — created in Plan 06-03
- [ ] (No new framework install — `@playwright/test` already in `package.json`)

## Project Constraints (from CLAUDE.md)

The following directives from `./CLAUDE.md` apply to Phase 6:

- **Vue 3 + Vuex 4 + TypeScript + Vite + pnpm** — no library swaps mid-phase.
- **No animation libraries** — Phase 6 doesn't add any. Speed multiplier scales `dt`, not animation curves.
- **`requestAnimationFrame` with delta-time** — preserved; speed multiplier is a one-line dt scale, not a loop replacement.
- **Vuex 4 strict-mode** — preserved; speed multiplier is engine-options, never store-mediated.
- **`<script setup>` + Composition API only** — all new code follows.
- **Strict TypeScript, no implicit any** — `speedMultiplier?: number` is explicitly typed in `UseRaceEngineOptions`.
- **Feature-based folders** — new files live in `e2e/` (not `src/features/race/__tests__/`); the speed wiring touches `main.ts`, `App.vue`, `AppLayout.vue`, `RaceTrack.vue`, `useRaceEngine.ts` per the chain.
- **Atomic commits per artefact** — Plans 06-01, 06-02, 06-03 each ship their own commit; do not squash.
- **No backend, no Pinia, no Vue 2, no betting, no auth, no i18n** — none introduced.

## Sources

### Primary (HIGH confidence)
- Context7 `/microsoft/playwright.dev` — fetched topics: webServer/baseURL/retry/install (HIGH)
- Context7 `/microsoft/playwright.dev` — fetched topics: getByTestId/data-testid/locators (HIGH)
- Context7 `/microsoft/playwright.dev` — fetched topics: page.evaluate/locator.evaluate/expect.poll/toHaveCount (HIGH)
- npm registry — `npm view @playwright/test version` → 1.59.1 (HIGH)
- Local source files (HIGH):
  - `src/features/race/lib/engine.ts` — formula constants verified
  - `src/features/race/composables/useRaceEngine.ts` — UseRaceEngineOptions + tick() dt line verified
  - `src/features/race/components/RaceTrack.vue`, `RaceLane.vue` — runner element + ref chain verified
  - `src/main.ts` — bootstrap shape verified
  - `src/components/AppHeader.vue` — button rendering verified
  - `playwright.config.ts` — webServer + chromium project verified
  - `package.json` — scripts + deps verified
  - `e2e/vue.spec.ts` — scaffold verified for deletion
  - `src/features/program/components/ProgramRoundTable.vue` — section root verified for program-round-{} testid
  - `src/features/results/components/ResultsRoundTable.vue` — section root verified for results-round-{} testid
- Playwright official docs: https://playwright.dev/docs/test-webserver, /docs/locators, /docs/api/class-locatorassertions (HIGH)

### Secondary (MEDIUM confidence)
- WebSearch — Playwright 1.5x best practices in 2025–2026 (MEDIUM, cross-verified with official docs)
- GitHub issue [microsoft/playwright#32072](https://github.com/microsoft/playwright/issues/32072) — pnpm + playwright install considerations (MEDIUM)

### Tertiary (LOW confidence)
- None — all critical claims cross-verified against either Context7 or local source files.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — Playwright version verified via npm; deps already pinned in package.json
- Architecture (speed multiplier wiring): HIGH — engine.ts source read; ono one-line edit confirmed
- Δx threshold derivation: HIGH — formula evaluated numerically with verified constants; 40% safety margin documented
- Selector strategy: HIGH — D-01..D-04 are LOCKED; research confirms Playwright supports CSS-attribute selectors equivalently to getByTestId
- Pause/resume measurement (DOM via getBoundingClientRect): HIGH — RaceLane.vue source confirms transform applies the runner-x variable to the same element the testid is attached to
- Pitfalls: MEDIUM-HIGH — pitfalls 1, 2, 3, 6 have direct code-level evidence; pitfalls 4, 5 are best-practice cautions

**Research date:** 2026-04-27
**Valid until:** 2026-05-27 (30 days — Playwright 1.59.x is stable; no breaking releases expected)
