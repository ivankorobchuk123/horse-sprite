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
  /** Live race-speed multiplier driven by the in-header range slider. */
  speedMultiplier?: number
}

withDefaults(defineProps<Props>(), {
  raceLabel: 'Start',
  raceDisabled: false,
  generateDisabled: false,
  speedMultiplier: 1,
})

const emit = defineEmits<{
  (e: 'generate'): void
  (e: 'toggle-race'): void
  (e: 'update:speed-multiplier', value: number): void
}>()

function onSpeedInput(event: Event): void {
  const target = event.target as HTMLInputElement
  const next = Number(target.value)
  if (Number.isFinite(next)) emit('update:speed-multiplier', next)
}
</script>

<template>
  <header class="app-header">
    <h1 class="app-header__title">Horse Racing</h1>
    <div class="app-header__actions">
      <label class="app-header__speed">
        <span class="app-header__speed-label">Speed</span>
        <input
          class="app-header__speed-slider"
          type="range"
          min="0.5"
          max="20"
          step="0.5"
          :value="speedMultiplier"
          aria-label="Race speed multiplier"
          data-testid="header-speed-slider"
          @input="onSpeedInput"
        />
        <span
          class="app-header__speed-value"
          aria-live="polite"
          data-testid="header-speed-value"
          >{{ speedMultiplier.toFixed(1) }}×</span
        >
      </label>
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
    align-items: center;
    gap: $space-3;
  }

  &__speed {
    display: inline-flex;
    align-items: center;
    gap: $space-2;
    margin-right: $space-2;
    cursor: pointer;
    user-select: none;
  }

  &__speed-label {
    font-size: $font-size-xs;
    font-weight: $font-weight-semibold;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: $color-text-dim;
  }

  &__speed-slider {
    appearance: none;
    width: 120px;
    height: 4px;
    background: $color-border;
    border-radius: $radius-full;
    outline: none;
    transition: background 120ms ease;

    &:focus-visible {
      box-shadow: 0 0 0 3px $color-accent-ring;
    }

    // Track is the bar above; thumb is the draggable knob.
    &::-webkit-slider-thumb {
      appearance: none;
      width: 14px;
      height: 14px;
      background: $color-accent;
      border: 2px solid $color-surface;
      border-radius: $radius-full;
      cursor: grab;
      box-shadow: 0 1px 2px rgba(15, 23, 42, 0.18);
      transition:
        transform 120ms ease,
        background 120ms ease;
    }

    &::-webkit-slider-thumb:hover {
      transform: scale(1.1);
      background: $color-accent-hover;
    }

    &::-webkit-slider-thumb:active {
      cursor: grabbing;
      background: $color-accent-active;
    }

    &::-moz-range-thumb {
      width: 14px;
      height: 14px;
      background: $color-accent;
      border: 2px solid $color-surface;
      border-radius: $radius-full;
      cursor: grab;
      box-shadow: 0 1px 2px rgba(15, 23, 42, 0.18);
    }
  }

  &__speed-value {
    min-width: 3ch;
    font-size: $font-size-xs;
    font-weight: $font-weight-semibold;
    color: $color-text;
    @extend %tabular-nums;
  }
}
</style>
