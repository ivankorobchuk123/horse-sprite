<script setup lang="ts">
// src/components/AppLayout.vue
// Three-column desktop body grid. Fixed left (280) + flex centre (min 640) +
// fixed right (360). Consumed by App.vue; hosts HorseList + TrackPlaceholder +
// SidePanelsPlaceholder in Phase 2. Phase 3/4/5 replace the placeholders; the
// grid itself does not change.

import HorseList from '@/features/horses/components/HorseList.vue'
import TrackPlaceholder from '@/features/race/components/TrackPlaceholder.vue'
import SidePanelsPlaceholder from '@/components/SidePanelsPlaceholder.vue'
</script>

<template>
  <main class="app-layout">
    <div class="app-layout__region region-roster">
      <HorseList />
    </div>
    <div class="app-layout__region region-track">
      <TrackPlaceholder />
    </div>
    <div class="app-layout__region region-side-panels">
      <SidePanelsPlaceholder />
    </div>
  </main>
</template>

<style lang="scss" scoped>
// Tokens auto-injected via _tokens.scss.

.app-layout {
  display: grid;
  grid-template-columns: $col-left-width 1fr $col-right-width;
  gap: $space-4;
  padding: $space-4;

  @media (min-width: 1440px) {
    gap: $space-6;
    padding: $space-6;
  }

  &__region {
    min-width: 0;
    min-height: 0;
  }

  .region-track {
    display: flex;
  }
}
</style>
