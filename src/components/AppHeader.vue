<script setup lang="ts">
// src/components/AppHeader.vue
// Sticky top bar: app title + two primary CTAs. Phase 2 ships inert — the
// buttons emit events no parent listens for yet. Phase 3 wires `generate`;
// Phase 4 wires `toggle-race` (and will drive label swaps: Start/Pause/Resume).

import AppButton from '@/components/AppButton.vue'

defineEmits<{
  (e: 'generate'): void
  (e: 'toggle-race'): void
}>()
</script>

<template>
  <header class="app-header">
    <h1 class="app-header__title">Horse Racing</h1>
    <div class="app-header__actions">
      <AppButton variant="primary" @click="$emit('generate')">Generate Program</AppButton>
      <AppButton variant="primary" @click="$emit('toggle-race')">Start</AppButton>
    </div>
  </header>
</template>

<style lang="scss" scoped>
// Tokens auto-injected via vite additionalData (_tokens.scss).

.app-header {
  position: sticky;
  top: 0;
  z-index: $z-header;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: $header-height;
  padding: 0 $space-6;
  background: $color-surface;
  border-bottom: 1px solid $color-border;

  &__title {
    margin: 0;
    font-size: $font-size-lg;
    font-weight: $font-weight-semibold;
    color: $color-text;
    line-height: 1.2;
  }

  &__actions {
    display: flex;
    gap: $space-3;
  }
}
</style>
