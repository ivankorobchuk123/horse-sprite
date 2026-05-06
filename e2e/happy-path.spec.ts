// e2e/happy-path.spec.ts
// TEST-04: app loads → Generate Program → Start → 6 rounds finish → Results shows 6 tables.
// Speed multiplier ?speed=10 (D-09) compresses ~30s/round into ~3s/round → series < 30s.

import { test, expect } from '@playwright/test';
import { sel } from './selectors';

test.describe('happy path: Generate → Start → 6 results tables', () => {
  // Defence in depth — series at speed=10 takes ~18s; allow 60s for CI jitter.
  // Default per-test timeout is 30s (playwright.config.ts:16); this override
  // covers the worst-case 6 × 3s effective + 5 × 800ms inter-round breaths.
  test.setTimeout(60_000);

  test('completes the full 6-round series and renders 6 results tables', async ({ page }) => {
    await page.goto('/?speed=10');

    // Empty Results panel before Generate (sanity)
    await expect(page.locator(sel.resultsRoundAll)).toHaveCount(0);

    // Click Generate Program — Race button transitions idle → ready
    await page.locator(sel.headerGenerate).click();

    // 6 program-round tables appear in Program panel
    await expect(page.locator(sel.programRoundAll)).toHaveCount(6);

    // Click Start — race button label flips to "Pause" via FSM (UI-SPEC §FSM Display)
    await page.locator(sel.headerRace).click();

    // D-12: wait for all 6 results tables to appear; web-first assertion auto-retries.
    await expect(page.locator(sel.resultsRoundAll)).toHaveCount(6, { timeout: 60_000 });
  });
});
