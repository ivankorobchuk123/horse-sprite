<script setup lang="ts">
// src/App.vue
// Composition root. Renders the sticky top bar and the three-column body.
// Phase 2 ships the shell fully laid out; the header buttons emit but the
// parent does not handle them (intentionally inert — Phase 3 wires
// `generate`, Phase 4 wires `toggle-race`).

import AppHeader from '@/components/AppHeader.vue'
import AppLayout from '@/components/AppLayout.vue'
</script>

<template>
  <div class="app-shell">
    <AppHeader />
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
