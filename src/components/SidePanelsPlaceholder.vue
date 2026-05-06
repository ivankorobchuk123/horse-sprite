<script setup lang="ts">
// src/components/SidePanelsPlaceholder.vue
// Right-column container. Phase 3 plan 03 swapped the top half from a
// dashed placeholder to <ProgramPanel>. Phase 5 plan 02 (this plan) swaps
// the bottom half from a dashed Results placeholder to <ResultsPanel>.
// Component name retained (not renamed to "SidePanels") to avoid touching
// App.vue/AppLayout.vue imports — this is purely a final-state stable
// container; renaming is deferred to a future cleanup pass.

import ProgramPanel from '@/features/program/components/ProgramPanel.vue';
import ResultsPanel from '@/features/results/components/ResultsPanel.vue';
</script>

<template>
  <div class="side-panels-placeholder">
    <ProgramPanel />
    <ResultsPanel />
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
}
</style>
