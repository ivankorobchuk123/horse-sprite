<script setup lang="ts">
// src/features/horses/components/HorseList.vue
// Scrollable left-column panel showing all 20 horses with a pinned header row.
// Consumes state exclusively via useHorses() — no direct store access. The
// outer panel clips the rounded corners around the scrollable region; the
// inner scroll container hosts the sticky header row + the row list.

import { useHorses } from '@/features/horses/composables/useHorses';
import HorseListRow from '@/features/horses/components/HorseListRow.vue';

const { list } = useHorses();
</script>

<template>
  <section class="horse-list">
    <header class="horse-list__panel-header">Horse List (1–20)</header>
    <div class="horse-list__scroll">
      <div class="horse-list__header-row" role="row">
        <span class="horse-list__col-label" role="columnheader">NAME</span>
        <span class="horse-list__col-label horse-list__col-label--right" role="columnheader"
          >CONDITION</span
        >
        <span class="horse-list__col-label horse-list__col-label--center" role="columnheader"
          >COLOR</span
        >
      </div>
      <div class="horse-list__rows" role="rowgroup">
        <HorseListRow v-for="horse in list" :key="horse.id" :horse="horse" />
      </div>
    </div>
  </section>
</template>

<style lang="scss" scoped>
// Tokens auto-injected via _tokens.scss.
// Anti-Patterns enforced: no raw hex/px (#1), no specificity overrides (#2),
// no ad-hoc z-index (#3 — only $z-sticky-row used), no focus-removal (#4).
// calc(...) with SCSS vars uses #{} interpolation so SCSS does not try to
// arithmetic-fold mixed-unit expressions before CSS sees them.

.horse-list {
  display: flex;
  flex-direction: column;
  width: $col-left-width;
  max-height: calc(100vh - #{$header-height} - 2 * #{$space-4});
  background: $color-surface;
  border: 1px solid $color-border;
  border-radius: $radius-md;
  overflow: hidden;

  &__panel-header {
    padding: $space-4 $space-5;
    background: $color-surface;
    color: $color-text;
    font-size: $font-size-lg;
    font-weight: $font-weight-semibold;
    line-height: 1.2;
    border-bottom: 1px solid $color-border;
  }

  &__scroll {
    flex: 1 1 auto;
    overflow-y: auto;
    overscroll-behavior: contain;
  }

  &__header-row {
    position: sticky;
    top: 0;
    z-index: $z-sticky-row;
    display: grid;
    grid-template-columns: 1fr 72px 40px;
    align-items: center;
    gap: $space-2;
    padding: $space-3 $space-5;
    background: $color-surface-alt;
    color: $color-text-dim;
    font-size: $font-size-xs;
    font-weight: $font-weight-semibold;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    border-bottom: 1px solid $color-border-strong;
  }

  &__col-label {
    &--right {
      text-align: right;
    }

    &--center {
      text-align: center;
    }
  }

  &__rows {
    display: flex;
    flex-direction: column;
  }
}
</style>
