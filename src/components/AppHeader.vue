<script setup lang="ts">
// src/components/AppHeader.vue
// Sticky top bar: app title + two primary CTAs. Phase 2 ships inert. Phase 3
// wires `generate`. Phase 4 (this extension) adds 3 optional props so App.vue
// can drive the second button's label + disabled state from the race FSM, and
// the first button's disabled state per PROG-04 (disable while running/paused).
//
// All 3 props default to existing Phase 2/3 behaviour ('Start' label, both
// buttons enabled) — backwards-compatible: any caller passing no props sees
// the Phase 2 inert-but-enabled top bar unchanged.

import AppButton from '@/components/AppButton.vue'

interface Props {
  /** Default-slot label for the second button. UI-SPEC FSM Display: 'Start' | 'Pause' | 'Resume'. */
  raceLabel?: string
  /** Disabled binding for the second button. UI-SPEC FSM Display: true when status === idle | finished. */
  raceDisabled?: boolean
  /** Disabled binding for the first (Generate Program) button. PROG-04: true when status === running | paused. */
  generateDisabled?: boolean
}

withDefaults(defineProps<Props>(), {
  raceLabel: 'Start',
  raceDisabled: false,
  generateDisabled: false,
})

defineEmits<{
  (e: 'generate'): void
  (e: 'toggle-race'): void
}>()
</script>

<template>
  <header class="app-header">
    <h1 class="app-header__title">Horse Racing</h1>
    <div class="app-header__actions">
      <AppButton
        variant="primary"
        data-testid="header-generate-button"
        :disabled="generateDisabled"
        @click="$emit('generate')"
      >
        Generate Program
      </AppButton>
      <!-- prettier-ignore -->
      <AppButton variant="primary" data-testid="header-race-button" :disabled="raceDisabled" @click="$emit('toggle-race')">{{ raceLabel }}</AppButton>
    </div>
  </header>
</template>

<style lang="scss" scoped>
// Tokens auto-injected via vite additionalData (_tokens.scss).
// PHASE 4 EXTENSION: no style changes — pure script + template additions
// (3 new optional props with defaults preserving Phase 2/3 behaviour).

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
