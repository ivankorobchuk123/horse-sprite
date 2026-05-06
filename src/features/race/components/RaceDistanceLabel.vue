<script setup lang="ts">
// src/features/race/components/RaceDistanceLabel.vue
// Bottom-of-track text strip showing the round identifier. Pure presentational —
// the parent (RaceTrack) builds the full label string per FSM state per UI-SPEC
// §Copywriting Contract:
//   idle:     "Generate a program to ready the track."
//   ready:    "1st Lap — 1200m"
//   running:  "{Nth} Lap — {distance}m"
//   paused:   "{Nth} Lap — {distance}m · Paused"
//   complete: "{Nth} Lap — {distance}m · Complete" (during 800ms inter-round breath)
//   finished: "Series complete — Generate Program to run again"

interface Props {
  text: string;
}

defineProps<Props>();
</script>

<template>
  <div class="race-track__distance-label">{{ text }}</div>
</template>

<style lang="scss" scoped>
.race-track__distance-label {
  display: flex;
  align-items: center;
  justify-content: center;
  height: $track-distance-label-height;
  border-top: 1px solid $color-border;
  background: $color-track-surface;
  color: $color-track-distance-label;
  font-size: $font-size-md;
  font-weight: $font-weight-semibold;
  line-height: 1.2;
}
</style>
