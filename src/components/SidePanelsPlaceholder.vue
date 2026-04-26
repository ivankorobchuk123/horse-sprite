<script setup lang="ts">
// src/components/SidePanelsPlaceholder.vue
// Phase 2 placeholder for the right column. Top half becomes <ProgramPanel>
// in Phase 3; bottom half becomes <ResultsPanel> in Phase 5.
</script>

<template>
  <div class="side-panels-placeholder">
    <section
      class="side-panels-placeholder__panel"
      role="region"
      aria-label="Program panel placeholder"
    >
      <span class="side-panels-placeholder__label">Program</span>
    </section>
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
  height: 100%;
  min-height: 320px;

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
