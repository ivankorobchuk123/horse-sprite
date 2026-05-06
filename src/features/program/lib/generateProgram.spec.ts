import { describe, it, expect } from 'vitest';
import type { Horse } from '@/types';
import { generateProgram, ROUND_DISTANCES } from '@/features/program/lib/generateProgram';

// Deterministic 32-bit PRNG for tests. NOT exported from production code — lives
// in the spec because production seeds with Math.random by default. Mulberry32
// is a tiny, well-known seedable PRNG (no external dep).
function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return function (): number {
    state = (state + 0x6d2b79f5) >>> 0;
    let result = state;
    result = Math.imul(result ^ (result >>> 15), result | 1);
    result ^= result + Math.imul(result ^ (result >>> 7), result | 61);
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
  };
}

function makeHorses(count: number): Horse[] {
  return Array.from(
    { length: count },
    (_, i): Horse => ({
      id: `horse-${i + 1}`,
      name: `Horse ${i + 1}`,
      color: `#${i.toString(16).padStart(6, '0')}`,
      condition: ((i * 7) % 100) + 1,
    }),
  );
}

function setsEqual<T>(a: Set<T>, b: Set<T>): boolean {
  if (a.size !== b.size) {
    return false;
  }
  for (const value of a) {
    if (!b.has(value)) {
      return false;
    }
  }
  return true;
}

describe('generateProgram contract — PROG-01 + PROG-02 (TEST-03)', () => {
  it('produces exactly 6 rounds with indices 0..5', () => {
    const program = generateProgram(makeHorses(20), mulberry32(42));
    expect(program.length).toBe(6);
    expect(program.map((round) => round.index)).toEqual([0, 1, 2, 3, 4, 5]);
  });

  it('uses the locked distance sequence [1200, 1400, 1600, 1800, 2000, 2200]', () => {
    const program = generateProgram(makeHorses(20), mulberry32(42));
    expect(program.map((round) => round.distance)).toEqual([1200, 1400, 1600, 1800, 2000, 2200]);
  });

  it('every round has exactly 10 runners', () => {
    const program = generateProgram(makeHorses(20), mulberry32(42));
    for (const round of program) {
      expect(round.runners.length).toBe(10);
    }
  });

  it('every round has 10 unique horses (no within-round duplicates)', () => {
    const program = generateProgram(makeHorses(20), mulberry32(42));
    for (const round of program) {
      expect(new Set(round.runners).size).toBe(10);
    }
  });

  it('every runner id originates from the input horse pool', () => {
    const horses = makeHorses(20);
    const program = generateProgram(horses, mulberry32(42));
    const pool = new Set(horses.map((horse) => horse.id));
    for (const round of program) {
      for (const id of round.runners) {
        expect(pool.has(id)).toBe(true);
      }
    }
  });

  it('round composition varies — not all 6 rounds share the same 10 horses', () => {
    const program = generateProgram(makeHorses(20), mulberry32(42));
    const sets = program.map((round) => new Set(round.runners));
    let anyDiffer = false;
    for (let i = 0; i < 6 && !anyDiffer; i++) {
      for (let j = i + 1; j < 6; j++) {
        if (!setsEqual(sets[i], sets[j])) {
          anyDiffer = true;
          break;
        }
      }
    }
    expect(anyDiffer).toBe(true);
  });

  it('is pure — same horses + same seed produces identical Program', () => {
    const horses = makeHorses(20);
    const a = generateProgram(horses, mulberry32(42));
    const b = generateProgram(horses, mulberry32(42));
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });

  it('different seeds produce different Programs', () => {
    const horses = makeHorses(20);
    const a = generateProgram(horses, mulberry32(1));
    const b = generateProgram(horses, mulberry32(2));
    expect(JSON.stringify(a)).not.toBe(JSON.stringify(b));
  });

  it('throws when fewer than 10 horses are supplied', () => {
    expect(() => generateProgram(makeHorses(9))).toThrow(/at least 10/i);
  });
});

describe('ROUND_DISTANCES constant', () => {
  it('is the locked sequence [1200, 1400, 1600, 1800, 2000, 2200]', () => {
    expect(ROUND_DISTANCES).toEqual([1200, 1400, 1600, 1800, 2000, 2200]);
  });

  it('is frozen at runtime', () => {
    expect(Object.isFrozen(ROUND_DISTANCES)).toBe(true);
  });
});
