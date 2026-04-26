<script setup lang="ts">
// src/features/race/components/TrackPlaceholder.vue
// Phase 2 placeholder for the centre column. Phase 4 deletes this file and
// ships <RaceTrack> in its place. The dashed outline + neutral label signal
// "reserved space" without attempting to mock a real track.
</script>

<template>
  <div class="track-placeholder" role="region" aria-label="Track area placeholder">
    <span class="track-placeholder__label">Track area</span>
  </div>
</template>

<style lang="scss" scoped>
// Tokens auto-injected via _tokens.scss.

.track-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: $col-min-center;
  height: 100%;
  min-height: 320px;
  background: $color-surface;
  border: 1px dashed $color-border;
  border-radius: $radius-md;
  color: $color-text-dim;

  &__label {
    font-size: $font-size-md;
    font-weight: $font-weight-regular;
  }
}
</style>
