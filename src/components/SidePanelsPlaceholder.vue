<script setup lang="ts">
// src/components/SidePanelsPlaceholder.vue
// Right-column container. Phase 3 plan 03 swaps the top half from a dashed
// placeholder to <ProgramPanel>. The bottom half remains a Results dashed
// placeholder until Phase 5 ships <ResultsPanel>.

import ProgramPanel from '@/features/program/components/ProgramPanel.vue'
</script>

<template>
  <div class="side-panels-placeholder">
    <ProgramPanel />
    <section
      class="side-panels-placeholder__panel"
      role="region"
      aria-label="Results panel placeholder"
    >
      <span class="side-panels-placeholder__label">Results</span>
    </section>
  </div>
</template>

<style lang="scss" scoped>
// Tokens auto-injected via _tokens.scss.

.side-panels-placeholder {
  display: grid;
  grid-template-rows: 1fr 1fr;
  gap: $space-4;
  width: $col-right-width;
  max-height: calc(100vh - #{$header-height} - 2 * #{$space-4});
  min-height: 320px;
  min-block-size: 0; // grid-rows must collapse for overflow:auto children to scroll

  &__panel {
    display: flex;
    align-items: center;
    justify-content: center;
    background: $color-surface;
    border: 1px dashed $color-border;
    border-radius: $radius-md;
    color: $color-text-dim;
  }

  &__label {
    font-size: $font-size-md;
    font-weight: $font-weight-regular;
  }
}
</style>
