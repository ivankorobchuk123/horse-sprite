import { describe, it, expect } from 'vitest';
import { HORSE_COLORS } from '@/features/horses/constants/palette';
import { HORSE_NAMES } from '@/features/horses/constants/names';

describe('horse palette contract', () => {
  it('exposes exactly 20 colours', () => {
    expect(HORSE_COLORS.length).toBe(20);
  });

  it('every colour is a lowercase 6-digit hex string', () => {
    const hex = /^#[0-9a-f]{6}$/;
    for (const color of HORSE_COLORS) {
      expect(color).toMatch(hex);
    }
  });

  it('every colour is unique', () => {
    expect(new Set(HORSE_COLORS).size).toBe(HORSE_COLORS.length);
  });
});

describe('horse names contract', () => {
  it('exposes exactly 20 names', () => {
    expect(HORSE_NAMES.length).toBe(20);
  });

  it('every name is a non-empty trimmed string', () => {
    for (const name of HORSE_NAMES) {
      expect(typeof name).toBe('string');
      expect(name.length).toBeGreaterThan(0);
      expect(name.trim()).toBe(name);
    }
  });

  it('every name is unique', () => {
    expect(new Set(HORSE_NAMES).size).toBe(HORSE_NAMES.length);
  });
});
