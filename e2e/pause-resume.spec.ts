// e2e/pause-resume.spec.ts
// TEST-05: pause mid-round, resume, verify no horse snapped position.
// Also asserts D-08 (RACE-07 contract): 2 measurements 200ms apart in paused
// state are equal (proves rAF loop fully cancelled, not just slowed).

import { test, expect } from '@playwright/test';
import { sel } from './selectors';

// Numeric tolerance derived from src/features/race/lib/engine.ts speed formula:
//   BASE_SPEED_MPS=60 × CONDITION_CEIL=1.0 × (1 + NOISE_RANGE=0.25) = 75 m/s max
// At ?speed=10, 50ms wall-clock window = 500ms effective dt → max forward 37.5m
// On a 1400px-wide track surface (Playwright Desktop Chrome 1280×720 → centre
// column ≈ 800–1000px; widest plausible viewport ≈ 1440px → surface ≈ 1400px),
// pxPerMeter ≈ 1.15 → max Δx ≈ 43px. With 40% safety margin → 60px.
// See .planning/phases/06-e2e-validation-ci-scripts/06-RESEARCH.md §Threshold Derivation.
const MAX_DELTA_X_PX = 60;

test.describe('pause/resume continuity', () => {
  test('horses do not snap on resume', async ({ page }) => {
    await page.goto('/?speed=10');

    // Generate + start (label is "Start" in FSM ready state per UI-SPEC).
    await page.locator(sel.headerGenerate).click();
    await page.locator(sel.headerRace).click();

    // 10 runners mount once round 0 begins.
    const allRunners = page.locator(sel.raceRunnerAll);
    await expect(allRunners).toHaveCount(10);

    // Capture initial x positions (before any meaningful movement).
    const initialXs = await allRunners.evaluateAll((els) =>
      els.map((el) => el.getBoundingClientRect().x),
    );

    // D-07: predicate-based wait — confirm we're truly in `running` state by
    // observing forward motion, NOT a fixed `waitForTimeout`. Tolerates CI jitter.
    await expect
      .poll(
        async () => {
          const xs = await allRunners.evaluateAll((els) =>
            els.map((el) => el.getBoundingClientRect().x),
          );
          return xs.some((x, i) => x > initialXs[i] + 5);
        },
        { timeout: 5_000, message: 'race never started moving' },
      )
      .toBe(true);

    // Click Pause — race button now reads "Pause" (testid stable per D-01).
    await page.locator(sel.headerRace).click();

    // Snapshot A: positions immediately after pause.
    const snapA = await allRunners.evaluateAll((els) =>
      els.map((el) => el.getBoundingClientRect().x),
    );

    // D-08 / RACE-07: 200ms later, positions must be unchanged.
    // The 200ms wait IS the contract being asserted (rAF cancelled, not slowed),
    // not a synchronisation primitive — eslint-plugin-playwright suppression below
    // is intentional and points to the source-of-truth decision.
    // eslint-disable-next-line playwright/no-wait-for-timeout
    await page.waitForTimeout(200);
    const snapB = await allRunners.evaluateAll((els) =>
      els.map((el) => el.getBoundingClientRect().x),
    );
    expect(snapB).toEqual(snapA);

    // Click Resume — race button now reads "Resume" (testid stable per D-01).
    await page.locator(sel.headerRace).click();

    // Allow ~50ms of motion at speed=10 (effective 500ms dt).
    // Same justification as the 200ms wait — this 50ms IS part of D-06's contract,
    // not a sync primitive.
    // eslint-disable-next-line playwright/no-wait-for-timeout
    await page.waitForTimeout(50);
    const snapC = await allRunners.evaluateAll((els) =>
      els.map((el) => el.getBoundingClientRect().x),
    );

    // D-06: for each runner, 0 ≤ (snapC[i] − snapA[i]) ≤ MAX_DELTA_X_PX.
    snapC.forEach((after, i) => {
      const delta = after - snapA[i];
      expect(delta, `runner ${i} rolled backward (Δx = ${delta})`).toBeGreaterThanOrEqual(0);
      expect(
        delta,
        `runner ${i} snapped forward (Δx = ${delta} > ${MAX_DELTA_X_PX}px)`,
      ).toBeLessThanOrEqual(MAX_DELTA_X_PX);
    });
  });
});
