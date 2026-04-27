<script setup lang="ts">
// src/features/race/components/FinishLine.vue
// 4px accent-coloured vertical strip — the FINISH line. Absolutely positioned
// to right:0 of its containing element (the .race-track__surface). Spans the
// full lane stack height. Single accent splash inside the centre column.
//
// No props, no script logic — kept as its own SFC so future visual iteration
// (e.g. add a chequered stripe pattern) doesn't touch RaceTrack.
</script>

<template>
  <div class="race-track__finish-line" role="presentation" aria-label="Finish line" />
</template>

<style lang="scss" scoped>
.race-track__finish-line {
  position: absolute;
  top: 0;
  bottom: 0;
  right: 0;
  width: $track-finish-line-width;
  background: $color-accent;
}
</style>
