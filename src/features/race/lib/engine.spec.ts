import { describe, it, expect } from 'vitest';
import type { Horse, RunnerPosition } from '@/types';
import {
  BASE_SPEED_MPS,
  CONDITION_FLOOR,
  CONDITION_CEIL,
  NOISE_RANGE,
  computeSpeed,
  advancePosition,
  detectFinish,
  mulberry32,
} from '@/features/race/lib/engine';

// Test-fixture builder — minimal Horse with just `condition` (other fields irrelevant to engine math).
function makeHorse(condition: number): Horse {
  return { id: `h-${condition}`, name: `Horse-${condition}`, color: '#000000', condition };
}

// Test-fixture builder for RunnerPosition arrays.
function makePositions(distances: number[]): ReadonlyArray<RunnerPosition> {
  return distances.map(
    (distance, i): RunnerPosition => ({
      horseId: `h-${i}`,
      lane: i + 1,
      distance,
    }),
  );
}

describe('computeSpeed — RACE-06 weighted random', () => {
  it('condition=100 with rng=0.5 (noise=0) yields exactly BASE_SPEED_MPS', () => {
    expect(computeSpeed(makeHorse(100), () => 0.5)).toBeCloseTo(60, 6);
  });

  it('condition=1 with rng=0.5 (noise=0) yields BASE * (FLOOR + 0.01 * (CEIL-FLOOR))', () => {
    // 60 * (0.5 + 0.01 * 0.5) * 1 = 60 * 0.505 = 30.3
    expect(computeSpeed(makeHorse(1), () => 0.5)).toBeCloseTo(30.3, 6);
  });

  it('condition=50 with rng=0 (noise=-NOISE_RANGE) yields BASE * 0.75 * 0.75 = 33.75', () => {
    expect(computeSpeed(makeHorse(50), () => 0)).toBeCloseTo(33.75, 6);
  });

  it('condition=50 with rng=1 (noise=+NOISE_RANGE) yields BASE * 0.75 * 1.25 = 56.25', () => {
    expect(computeSpeed(makeHorse(50), () => 1)).toBeCloseTo(56.25, 6);
  });

  it('deterministic by seed — two mulberry32(42) sequences yield identical speeds', () => {
    const rng1 = mulberry32(42);
    const rng2 = mulberry32(42);
    const horse = makeHorse(70);
    for (let i = 0; i < 10; i++) {
      expect(computeSpeed(horse, rng1)).toBe(computeSpeed(horse, rng2));
    }
  });

  it('bounded — 100 samples with random condition all stay within theoretical [22, 76] m/s', () => {
    const rng = mulberry32(123);
    const minTheoretical =
      BASE_SPEED_MPS *
      (CONDITION_FLOOR + 0.01 * (CONDITION_CEIL - CONDITION_FLOOR)) *
      (1 - NOISE_RANGE);
    const maxTheoretical = BASE_SPEED_MPS * CONDITION_CEIL * (1 + NOISE_RANGE);
    for (let i = 0; i < 100; i++) {
      const condition = (i % 100) + 1;
      const speed = computeSpeed(makeHorse(condition), rng);
      expect(speed).toBeGreaterThanOrEqual(minTheoretical);
      expect(speed).toBeLessThanOrEqual(maxTheoretical);
    }
  });
});

describe('advancePosition — RACE-07 framerate-independent delta time', () => {
  it('basic advance: (100, 30, 1.0, 1200) → 130', () => {
    expect(advancePosition(100, 30, 1.0, 1200)).toBe(130);
  });

  it('clamps at the finish line: (1190, 30, 1.0, 1200) → 1200 (not 1220)', () => {
    expect(advancePosition(1190, 30, 1.0, 1200)).toBe(1200);
  });

  it('60 frames at 16ms each ≈ 1 frame at 1.0s (framerate independence within 0.01)', () => {
    let pos60fps = 0;
    for (let i = 0; i < 60; i++) {
      pos60fps = advancePosition(pos60fps, 60, 1 / 60, 10000);
    }
    const pos1Hz = advancePosition(0, 60, 1.0, 10000);
    expect(pos60fps).toBeCloseTo(pos1Hz, 2);
  });

  it('zero dt is a no-op: (500, 60, 0, 1200) → 500', () => {
    expect(advancePosition(500, 60, 0, 1200)).toBe(500);
  });

  it('zero speed is a no-op: (500, 0, 0.016, 1200) → 500', () => {
    expect(advancePosition(500, 0, 0.016, 1200)).toBe(500);
  });
});

describe('detectFinish — RACE-08 all-or-nothing', () => {
  it('empty positions array → false', () => {
    expect(detectFinish([], 1200)).toBe(false);
  });

  it('all distances >= roundDistance → true', () => {
    expect(
      detectFinish(
        makePositions([1200, 1200, 1200, 1200, 1200, 1200, 1200, 1200, 1200, 1200]),
        1200,
      ),
    ).toBe(true);
  });

  it('over-distance still counts as finished (clamping happens upstream): all 1300 with round 1200 → true', () => {
    expect(detectFinish(makePositions(Array(10).fill(1300)), 1200)).toBe(true);
  });

  it('one runner short of the finish line → false', () => {
    const distances = Array(10).fill(1200);
    distances[3] = 1199;
    expect(detectFinish(makePositions(distances), 1200)).toBe(false);
  });
});

describe('mulberry32 — deterministic seedable PRNG', () => {
  it('same seed yields identical sequence (first 5 numbers byte-identical)', () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    for (let i = 0; i < 5; i++) {
      expect(a()).toBe(b());
    }
  });

  it('different seeds yield different first values', () => {
    expect(mulberry32(1)()).not.toBe(mulberry32(2)());
  });

  it('output is in [0, 1) — 100-sample bounds check', () => {
    const rng = mulberry32(99);
    for (let i = 0; i < 100; i++) {
      const value = rng();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });
});
