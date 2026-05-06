import { describe, it, expect } from 'vitest';
import { store } from '@/store';

describe('root store wiring', () => {
  it('registers the four namespaced modules', () => {
    expect(store.state).toHaveProperty('horses');
    expect(store.state).toHaveProperty('program');
    expect(store.state).toHaveProperty('race');
    expect(store.state).toHaveProperty('results');
  });
});
