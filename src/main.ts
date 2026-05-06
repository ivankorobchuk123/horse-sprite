// src/main.ts
// App entry. Order matters: create the app, register the store (with its
// injection key), seed the horse roster synchronously so the first render
// already shows 20 horses, then mount.

import { createApp } from 'vue';
import App from './App.vue';
import { store, key } from '@/store';
import '@/assets/styles/main.scss';

/**
 * E2E fast-path: parse `?speed=N` from the URL.
 * Default 1, clamp to [0.1, 100]. Non-numeric or missing → 1.
 * See .planning/phases/06-e2e-validation-ci-scripts/06-CONTEXT.md D-09/D-10.
 */
function readSpeedMultiplier(): number {
  const raw = new URLSearchParams(window.location.search).get('speed');
  if (raw === null) {
    return 1;
  }
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) {
    return 1;
  }
  return Math.min(100, Math.max(0.1, parsed));
}

// One-shot seeding per HORSE-01. Synchronous action — no await needed; the
// roster is populated before the first paint.
store.dispatch('horses/seed');

createApp(App, { speedMultiplier: readSpeedMultiplier() }).use(store, key).mount('#app');
