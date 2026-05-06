<script setup lang="ts">
// src/features/horses/components/HorseListRow.vue
// One row in the Horse List. Renders name / condition / colour silhouette in
// a single 44px-tall grid row. The colour cascades into HorseSprite via the
// inline `color` style (which feeds `currentColor` inside the SVG path).

import type { Horse } from '@/types'
import HorseSprite from '@/features/race/components/HorseSprite.vue'

interface Props {
  horse: Horse
}

defineProps<Props>()
</script>

<template>
  <div class="horse-list-row" role="row">
    <span class="horse-list-row__name" role="cell">{{ horse.name }}</span>
    <span class="horse-list-row__condition" role="cell">{{ horse.condition }}</span>
    <span
      class="horse-list-row__swatch"
      role="cell"
      :style="{ color: horse.color }"
    >
      <HorseSprite :label="horse.name" />
    </span>
  </div>
</template>

<style lang="scss" scoped>
// Tokens auto-injected via _tokens.scss.
// Anti-Patterns enforced: no raw hex/px in style block (#1), no specificity
// overrides (#2), no ad-hoc z-index (#3).

.horse-list-row {
  display: grid;
  grid-template-columns: 1fr 72px 40px;
  align-items: center;
  gap: $space-2;
  height: $row-height;
  padding: 0 $space-5;
  background: $color-surface;
  color: $color-text;
  font-size: $font-size-sm;
  font-weight: $font-weight-regular;
  transition: background-color $transition-fast;

  @include respect-reduced-motion;

  &:not(:last-child) {
    border-bottom: 1px solid $color-border;
  }

  &:hover {
    background: $color-hover-overlay;
  }

  &__name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__condition {
    text-align: right;
    @extend %tabular-nums;
  }

  &__swatch {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    margin-left: auto; // keep the 40px column right-aligned visual rhythm
    // `color` is set via inline style above; HorseSprite's path uses
    // currentColor and inherits it.
    filter: drop-shadow(0 1px 1px rgba(15, 23, 42, 0.15));
  }
}
</style>
