# Phase 6: E2E Validation & CI Scripts - Context

**Gathered:** 2026-04-28
**Status:** Ready for planning

<domain>
## Phase Boundary

Превратить готовое приложение (Phases 1–5 поставили все продуктовые требования) в submission, который ревьюер может верифицировать двумя командами: `pnpm test:unit` и `pnpm test:e2e`, оба зелёные на чистом checkout.

Конкретно поставляем:
- Playwright happy-path тест: app loads → Generate Program → Start → 6 раундов → Results показывает 6 таблиц (TEST-04)
- Playwright Pause/Resume continuity тест: pause mid-round, resume, ни одна лошадь не "прыгнула" (TEST-05)
- CI-ready scripts: `pnpm test:unit` и `pnpm test:e2e` определены в `package.json` и оба проходят (TEST-06)

Не входит в фазу: новые продуктовые фичи, переписывание существующих компонентов, добавление seed-режима для production, мобильная адаптация Playwright-конфига.

</domain>

<decisions>
## Implementation Decisions

### Selector strategy

- **D-01:** Стратегия выбора элементов — `data-testid` атрибуты на всех load-bearing узлах E2E-тестов. Никаких role/text-only локаторов для критических элементов (кнопки Generate/Start, runner-узлы, Results-таблицы). Обоснование: явный публичный test-контракт, иммунитет к изменениям лейблов или DOM-рефактору.
- **D-02:** Конвенция именования testid — kebab-case с префиксом области: `header-generate-button`, `header-race-button`, `race-track`, `race-runner-{horse.id}`, `program-round-{i}`, `results-round-{i}`. Префикс позволяет фильтровать по области в трейсах и грепать по коду.
- **D-03:** Playwright-селекторы централизованы в одном файле `e2e/selectors.ts` (экспортирует строковые константы — НЕ Page Object Model). Оба spec-файла импортируют из selectors.ts; переименование testid требует правки в одном месте.
- **D-04:** Existing scaffold `e2e/vue.spec.ts` (от create-vue, проверяет литерал `'You did it!'`) удаляется. Финальный `e2e/` содержит ровно два spec-файла + `selectors.ts`.

### Pause/Resume assertion (TEST-05)

- **D-05:** Позиция лошади измеряется через DOM (`getBoundingClientRect().x` элемента `[data-testid=race-runner-{id}]`). НЕ читаем Vuex store через `window.__store` — production-код не экспонирует store на window, и тест должен проверять рендер, а не internals.
- **D-06:** "No snap" формализуется как `0 ≤ Δx ≤ разумный_порог` для каждого runner: после resume + ~50ms ожидания, новая x-позиция не меньше pause-позиции (нет отката) и не больше pause-позиции + ожидаемое движение за 50ms + буфер. Конкретный численный порог планировщик выводит из RACE-06 формулы скорости (engine.ts: `60 * conditionFactor * dt / 1000` px/ms × 50ms ≈ 3px max + ~30px буфер на jitter).
- **D-07:** Пауза триггерится не по фиксированному `waitForTimeout`, а по предикату: `expect(runner-1.x).toBeGreaterThan(start_x, { timeout: 2000 })` — это гарантия, что мы в running-состоянии, не в ready-фазе. Затем click Pause. Делает тест устойчивым к speed multiplier и CI-jitter.
- **D-08:** Дополнительная проверка RACE-03/RACE-07: в paused делаем 2 замера всех `runner.x` с интервалом 200ms и утверждаем равенство. Документирует, что rAF-loop полностью отменён, не просто "замедлен". Расширяет E2E-сигнал без расширения boundary.

### E2E race speed

- **D-09:** Engine принимает опциональный multiplier через query param `?speed=N` (по умолчанию 1). При speed=10 раунд выполняется ~3 сек вместо ~30 сек. Happy-path запускается с `goto('/?speed=10')` → весь тест < 30 сек.
- **D-10:** Wiring: `main.ts` читает `URLSearchParams(window.location.search).get('speed')`, парсит как число с fallback на 1 и clamp [0.1, 100], передаёт в `RaceTrack`/`useRaceEngine` через explicit prop/option. Composable НЕ читает `window.location` напрямую — точка инжекции остаётся видимой и тестируемой в unit-тестах.
- **D-11:** ?seed=N НЕ вводится. Утверждения в E2E структурные ("6 таблиц в Results", "Δx ≥ 0"), не по конкретным финишным порядкам — детерминированность не нужна. Меньше production-кода, меньше точек отказа.
- **D-12:** Happy-path ждёт завершения через `expect(page.locator('[data-testid^=results-round-]')).toHaveCount(6, { timeout: 60000 })`. Это прямо отображает acceptance criterion TEST-04 ("Results shows exactly 6 tables") и не требует exposing FSM-состояния через DOM.

### Claude's Discretion

- **CD-01:** Browser matrix. Оставляю chromium-only активным в `playwright.config.ts` projects (firefox/webkit закомментированы). Обоснование: case-study submission ревьюится в одном браузере; тройной запуск утроит CI-время без пропорционального сигнала. Если ревьюер запускает в другом браузере — playwright.config уже знает, как.
- **CD-02:** Reporter: `list` для CI (по умолчанию в headless), `html` для локальной отладки — текущий config уже это делает (`reporter: 'html'` всегда + Playwright auto-uses list в CI). Не меняю.
- **CD-03:** Retries: текущая политика (`process.env.CI ? 2 : 0`) сохраняется. Если найдётся flake — это сигнал багу теста, не маскируем.
- **CD-04:** Конкретный порог для D-06 ("разумный_порог" в Δx) — планировщик подберёт численное значение, согласовав с формулой скорости в `engine.ts`. Декларативно: max forward expected at speed=10 для самой быстрой лошади (condition=100) за ~50ms + 50% safety margin.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Phase requirements
- `.planning/REQUIREMENTS.md` §Testing — TEST-04, TEST-05, TEST-06 определения
- `.planning/ROADMAP.md` §"Phase 6: E2E Validation & CI Scripts" — success criteria
- `.planning/PROJECT.md` §Constraints — `requestAnimationFrame` обязательно, никаких anim-libs

### Race engine internals (для wiring speed multiplier)
- `src/features/race/lib/engine.ts` — формула скорости, экспорт mulberry32, dt-based step
- `src/features/race/composables/useRaceEngine.ts` — точка инжекции speed multiplier
- `src/main.ts` — bootstrap, где парсится `?speed`
- `src/features/race/lib/fsm.ts` — FSM transition table (для понимания, когда happy-path в "finished")

### Components, в которые добавляются data-testid
- `src/components/AppHeader.vue` → header-generate-button, header-race-button
- `src/features/race/components/RaceTrack.vue` → race-track
- `src/features/race/components/RaceLane.vue` → race-runner-{horse.id} (на runner-узле, не на lane)
- `src/features/program/components/ProgramRoundTable.vue` → program-round-{i}
- `src/features/results/components/ResultsRoundTable.vue` → results-round-{i}

### E2E setup
- `playwright.config.ts` — testDir=./e2e, webServer dev:5173 / preview:4173, 3 проекта (chromium активный, firefox/webkit под комментарием)
- `e2e/vue.spec.ts` — scaffold к удалению
- `package.json` scripts — `test:unit` и `test:e2e` уже есть

### Prior phase context (для согласованности)
- `.planning/phases/04-race-engine-track/04-UI-SPEC.md` — Race FSM Display Contract, лейблы кнопок Start/Pause/Resume
- `.planning/phases/02-horse-roster-app-shell/02-UI-SPEC.md` — Layout structure (3-column grid, sticky top bar)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- **Playwright уже установлен** (`@playwright/test ^1.59.1`) + `eslint-plugin-playwright`. Browser binaries требуют `pnpm exec playwright install` на чистом checkout — упомянуть в README/contributor docs.
- **`mulberry32`** экспортируется из `src/features/race/lib/engine.ts` (Plan 04-02) — был промотан из spec-local в production специально для E2E использования. В этой фазе НЕ используется (D-11 отказывается от seed), но остаётся доступным для будущих v2-тестов.
- **`useRaceEngine`** уже принимает optional rng injection (Plan 04-02 решение). Speed multiplier добавляется как ещё один optional opt — паттерн уже установлен.

### Established Patterns
- **`pnpm test:unit` использует `--passWithNoTests`** (Vitest 4 quirk, Plan 01-01). Аналогичный флаг для Playwright не нужен — Playwright не падает на пустой `e2e/`.
- **Composables не читают `window` напрямую** — main.ts парсит и инжектит. Применимо к speed multiplier (D-10).
- **Vuex strict-mode активен** (Plan 01-04). Лояльно к этому: тестовый speed multiplier инжектится через engine opts, не через mutation window-bridged state.
- **TDD конвенция фаз 2–5** — feature commits включают spec в том же коммите. В Phase 6 это инвертируется: spec ЕСТЬ feature. Каждый из двух тестов = отдельный atomic commit.

### Integration Points
- `main.ts:bootstrap` — куда добавляется парсинг `?speed`. Передача в RaceTrack через `<RaceTrack :speed-multiplier="speed">`.
- `RaceTrack.vue` defineProps — новый optional `speedMultiplier?: number`. Прокидывается дальше в `useRaceEngine({ speedMultiplier })`.
- `useRaceEngine.ts:tick` — там, где `dt` накапливается. `effectiveDt = dt * (speedMultiplier ?? 1)`.
- `RaceLane.vue` рендерит runner-элемент per-lane. data-testid="race-runner-{horse.id}" вешается на тот же узел, который двигается transform-ом или left-ом — измерение `getBoundingClientRect().x` тогда соответствует визуальной позиции.

</code_context>

<specifics>
## Specific Ideas

- **Threshold для Δx (D-06)** будет выведен численно от формулы движения в `engine.ts` × фактическое expected время между resume и замером (~50ms). Явный numeric константа в spec'е, не магическое число — комментарий объясняет вывод.
- **Two-spec файла, не один** — `e2e/happy-path.spec.ts` и `e2e/pause-resume.spec.ts`. Изоляция: failing pause-resume не блокирует диагностику happy-path и наоборот. Reviewer-friendly file naming.
- **Selector файл API** — `export const sel = { headerGenerate: '[data-testid=header-generate-button]', raceRunner: (id: number) => `[data-testid=race-runner-${id}]`, ... }`. Function-form для параметризованных selectors.
- **README обновление** — короткая секция "Running tests" с двумя командами + одной строкой `pnpm exec playwright install` для первого запуска. Это часть TEST-06 ("ready to run on a clean checkout").

</specifics>

<deferred>
## Deferred Ideas

- **Seed-режим в production / replay mode** — V2-01 в REQUIREMENTS.md, не входит в Phase 6 boundary.
- **Cross-browser matrix (firefox/webkit)** — сейчас закомментировано в playwright.config; раскомментировать может ревьюер при необходимости. Не часть submission.
- **Visual regression testing** (screenshot diff) — рассматривался как option C для TEST-05, отвергнут. Может быть future enhancement.
- **Page Object Model** для E2E — отвергнут в пользу селектор-констант. При росте сюита (десятки тестов) стоит вернуться к POM; для 2 тестов overhead не оправдан.
- **`window.__store` экспонирование** для тестового доступа — отвергнут (D-05). Если понадобится для отладки, добавить можно условно `if (import.meta.env.DEV) window.__store = store` в main.ts.
- **Reviewed Todos**: нет (`.planning/todos/pending/` пуст).

</deferred>

---

*Phase: 06-e2e-validation-ci-scripts*
*Context gathered: 2026-04-28*
