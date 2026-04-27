<script setup lang="ts">
// src/App.vue
// Composition root. Renders the sticky top bar and the three-column body.
// Phase 3 plan 03 wires AppHeader's `generate` emit to useProgram().generate
// (PROG-04 click pathway). The `toggle-race` emit remains unbound until
// Phase 4 ships the race FSM. Per UI-SPEC Phase 2 contract, the Generate
// Program button stays enabled in Phase 3; Phase 4 will add the
// :disabled="raceState === 'running'" gate.

import AppHeader from '@/components/AppHeader.vue'
import AppLayout from '@/components/AppLayout.vue'
import { useProgram } from '@/features/program/composables/useProgram'

const { generate } = useProgram()
</script>

<template>
  <div class="app-shell">
    <AppHeader @generate="generate" />
    <AppLayout />
  </div>
</template>

<style lang="scss" scoped>
// Tokens auto-injected via _tokens.scss.

.app-shell {
  display: grid;
  grid-template-rows: $header-height 1fr;
  min-height: 100vh;
  min-width: $app-min-width;
  background: $color-bg;
}
</style>
