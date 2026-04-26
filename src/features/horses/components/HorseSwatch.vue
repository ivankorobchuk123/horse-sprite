<script setup lang="ts">
// src/features/horses/components/HorseSwatch.vue
// Reusable colour swatch primitive. Phase 2: Horse List rows. Reusable in
// Phase 3 program panel rows (one swatch per horse name) without modification.
//
// The `color` prop is data, not chrome — this is the one place a hex value
// crosses into the template. The token-based hex (HORSE_COLORS) flows store →
// composable → row → swatch → inline style. UI-SPEC §Anti-Pattern #8 satisfied.

import { computed } from 'vue'

interface Props {
  color: string
  size?: number
  label?: string
}

const props = withDefaults(defineProps<Props>(), {
  size: 20,
  label: '',
})

const sizeCss = computed(() => `${props.size}px`)
</script>

<template>
  <span
    class="horse-swatch"
    role="img"
    :aria-label="props.label"
    :style="{ width: sizeCss, height: sizeCss, background: props.color }"
  />
</template>

<style lang="scss" scoped>
// Tokens auto-injected via _tokens.scss. Border uses $color-swatch-ring (a
// translucent dark ring) so pale future-palette swatches stay visible against
// $color-surface. Background comes from the `color` prop (inline style).

.horse-swatch {
  display: inline-block;
  border-radius: $radius-full;
  border: 1px solid $color-swatch-ring;
  flex-shrink: 0;
}
</style>
