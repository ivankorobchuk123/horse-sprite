<script setup lang="ts">
import { useHorses } from '@/features/horses/composables/useHorses'

const { list } = useHorses()
</script>

<template>
  <main class="shell">
    <h1 class="shell__title">Horse Racing</h1>
    <p class="shell__status">Horses in store: {{ list.length }}</p>
  </main>
</template>

<style lang="scss" scoped>
// $color-bg, $color-text, $space-*, $font-sans, $font-size-lg come from
// _tokens.scss via vite.config.ts additionalData. Do NOT @use them again here
// (Pitfall 9 — duplicates break compilation).

.shell {
  min-height: 100vh;
  padding: $space-6;
  background: $color-bg;
  color: $color-text;
  font-family: $font-sans;

  &__title {
    margin: 0 0 $space-4;
    font-size: 24px;
  }

  &__status {
    margin: 0;
    color: $color-text-dim;
    font-size: $font-size-lg;
  }
}
</style>
