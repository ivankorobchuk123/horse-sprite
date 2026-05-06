<script setup lang="ts">
// src/components/AppLayout.vue
// Three-column desktop body grid. Fixed left (280) + flex centre (min 640) +
// fixed right (360). Consumed by App.vue; hosts HorseList + RaceTrack +
// SidePanelsPlaceholder. Phase 4 swaps the Phase 2 centre-column placeholder
// for the real RaceTrack and exposes trackRef so App.vue's onToggleRace
// handler can call RaceTrack's defineExposed start/pause/resume API per the
// FSM display contract.

import { useTemplateRef } from 'vue';
import HorseList from '@/features/horses/components/HorseList.vue';
import RaceTrack from '@/features/race/components/RaceTrack.vue';
import SidePanelsPlaceholder from '@/components/SidePanelsPlaceholder.vue';

interface RaceTrackApi {
  start: () => void;
  pause: () => void;
  resume: () => void;
}

interface Props {
  /** Forwarded down from App.vue. See D-09/D-10. Default 1. */
  speedMultiplier?: number;
}
const props = withDefaults(defineProps<Props>(), { speedMultiplier: 1 });

const trackRef = useTemplateRef<RaceTrackApi>('trackRef');

defineExpose({ trackRef });
</script>

<template>
  <main class="app-layout">
    <div class="app-layout__region region-roster">
      <HorseList />
    </div>
    <div class="app-layout__region region-track">
      <RaceTrack ref="trackRef" :speed-multiplier="props.speedMultiplier" />
    </div>
    <div class="app-layout__region region-side-panels">
      <SidePanelsPlaceholder />
    </div>
  </main>
</template>

<style lang="scss" scoped>
// Tokens auto-injected via _tokens.scss.
// PHASE 4: no grid changes — only the centre-column component swap.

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
