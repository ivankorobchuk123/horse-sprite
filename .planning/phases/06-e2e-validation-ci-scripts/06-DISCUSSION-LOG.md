# Phase 6: E2E Validation & CI Scripts - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-04-28
**Phase:** 06-e2e-validation-ci-scripts
**Areas discussed:** Selector strategy, Pause/Resume assertion, E2E race speed
**Areas deferred to Claude's discretion:** Browser matrix

---

## Selector strategy

### Q1: Основная стратегия выбора элементов

| Option | Description | Selected |
|--------|-------------|----------|
| data-testid везде (Recommended) | Явный test-контракт. data-testid на ~6-10 узлах. Иммунитет к изменениям лейблов/локализации/DOM. | ✓ |
| Hybrid: role/text + testid только где нужно | Минимум правок, role/text для кнопок, testid только для runner-узлов и лейнов. | |
| role/text только | Не трогаем компоненты. Хрупко к любым правкам вёрстки. | |

**User's choice:** data-testid везде

### Q2: Конвенция именования testid

| Option | Description | Selected |
|--------|-------------|----------|
| kebab-case с префиксом области (Recommended) | `header-generate-button`, `race-runner-{id}`, `results-round-{i}`. Грепабельно, фильтруется. | ✓ |
| feature.element.qualifier (точки) | `race.runner.5`, `header.generate`. Структурировано, но точки в attr-выражениях. | |
| Плоское имя | `generate`, `runner-5`. Коротко, но риск коллизий. | |

**User's choice:** kebab-case с префиксом области

### Q3: Где живут селекторы

| Option | Description | Selected |
|--------|-------------|----------|
| `e2e/selectors.ts` — централизовано (Recommended) | Один файл со строковыми константами/функциями. Переименование — одно место. | ✓ |
| Page Object Model (`e2e/pages/*.ts`) | AppPage class с методами `generateProgram()`, etc. Масштабируется, overhead для 2 тестов. | |
| Inline строки в тестах | `page.locator('[data-testid=...]')` прямо в spec. Дублирование между тестами. | |

**User's choice:** `e2e/selectors.ts` — централизовано

### Q4: Что делаем со scaffold `e2e/vue.spec.ts`

| Option | Description | Selected |
|--------|-------------|----------|
| Удалить (Recommended) | `e2e/` содержит ровно 2 spec-файла + selectors.ts. Чистый сигнал ревьюеру. | ✓ |
| Переименовать в smoke-test | Оставить как 3-й тест с реальной проверкой. Не в boundary. | |
| Оставить как есть | Тест сразу фейлит — TEST-06 требует зелёный pnpm test:e2e. | |

**User's choice:** Удалить

---

## Pause/Resume assertion

### Q1: Из чего считаем позицию лошади

| Option | Description | Selected |
|--------|-------------|----------|
| DOM: `getBoundingClientRect().x` (Recommended) | Не трогаем production-код, не экспонируем store. Проверяем рендер. | ✓ |
| Store via `window.__store` | Точнее, но обходит рендер и требует exposing store. | |
| Оба | DOM-утверждение + store-снапшот в логах при фейле. Больше кода. | |

**User's choice:** DOM: `getBoundingClientRect`

### Q2: Как формализуем 'no snap'

| Option | Description | Selected |
|--------|-------------|----------|
| `0 ≤ Δx ≤ разумный_порог` (Recommended) | Pause-позиция → resume → ~50ms → новая позиция в окне [0, expected_movement + buffer]. Snap = большой скачок. | ✓ |
| Строго: первый frame post-resume ≈ pause-позиция | Без ожидания. Риск timing-флейков на CI. | |
| Монотонность серии замеров | 3 до pause / 3 в paused / 3 после resume. Изящно, сложнее в отладке. | |

**User's choice:** `0 ≤ Δx ≤ разумный_порог`

### Q3: Как триггерим паузу mid-round

| Option | Description | Selected |
|--------|-------------|----------|
| После подтверждения, что ≥1 лошадь сдвинулась (Recommended) | `expect(runner.x).toBeGreaterThan(start)` → click Pause. Гарантия mid-round. | ✓ |
| `page.waitForTimeout(N)` | Просто ждём, привязка к скорости. | |
| По достижению ~30% трека | Семантично, но больше кода. | |

**User's choice:** После подтверждения, что ≥1 лошадь сдвинулась

### Q4: Проверяем ли, что в paused лошади стоят (RACE-03)

| Option | Description | Selected |
|--------|-------------|----------|
| Да: 2 замера всех runner.x с интервалом 200ms (Recommended) | Дополнительный контракт на RACE-07 (rAF полностью отменён). | ✓ |
| Нет — только pause→resume непрерывность | Держим scope строго TEST-05. RACE-03 уже покрыт unit. | |

**User's choice:** Да: 2 замера

---

## E2E race speed

### Q1: Общая стратегия скорости

| Option | Description | Selected |
|--------|-------------|----------|
| Speed multiplier `?speed=N` (Recommended) | Engine домножает dt при ?speed=10. Раунд ~3 сек. Happy path < 30 сек. 3-5 строк в engine. | ✓ |
| Production speed + большой timeout | `test.setTimeout(360000)`. Не трогаем код, но 6 мин CI на тест. | |
| Speed + seed (`?speed=10&seed=42`) | + детерминизм через mulberry32. Хрупко к изменениям формулы скорости. | |

**User's choice:** Speed multiplier через `?speed=N`

### Q2: Как engine читает ?speed

| Option | Description | Selected |
|--------|-------------|----------|
| `URLSearchParams` в `main.ts` → inject (Recommended) | Видимая точка инжекции. Composable не зависит от window. | ✓ |
| `useRaceEngine` сам читает `location.search` | Скрытая зависимость от window в composable. | |
| Vite env `VITE_E2E_SPEED` | Отдельный build для E2E или .env.test. Больше движущихся частей. | |

**User's choice:** `URLSearchParams` в main.ts → inject

### Q3: Нужен ли ?seed для детерминированности

| Option | Description | Selected |
|--------|-------------|----------|
| Не нужен — утверждаем структуру, не имена (Recommended) | TEST-04 = "6 таблиц". TEST-05 = непрерывность. Меньше production-кода. | ✓ |
| Нужен — для воспроизводимости флейков | Облегчает отладку. Дополнительная точка инжекции. | |

**User's choice:** Не нужен

### Q4: Как happy-path ждёт завершения

| Option | Description | Selected |
|--------|-------------|----------|
| `toHaveCount(6)` для `[data-testid^=results-round-]` (Recommended) | Прямо отображает acceptance criterion TEST-04. Простое утверждение. | ✓ |
| Ждём FSM = 'finished' через data-attribute | Прямая проверка RACE-08, но требует data-state в DOM. | |
| Оба последовательно | Сначала 6 таблиц, потом disabled-кнопка. Больше покрытия, scope creep. | |

**User's choice:** `toHaveCount(6)` для results-round-

---

## Claude's Discretion

- **Browser matrix** — chromium-only активный в playwright.config, firefox/webkit под комментарием. Submission ревьюится в одном браузере.
- **Reporter / Retries** — текущий config (`reporter: 'html'`, `retries: CI ? 2 : 0`) сохраняется без изменений.
- **Threshold для Δx (D-06)** — численное значение выводится планировщиком из формулы скорости в `engine.ts`, не задано пользователем.

## Deferred Ideas

- Seed-режим / replay mode в production (V2-01)
- Cross-browser matrix
- Visual regression / screenshot diff
- Page Object Model для E2E (overhead для 2 тестов)
- `window.__store` экспонирование (отклонено в D-05)
