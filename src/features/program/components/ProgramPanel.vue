<script setup lang="ts">
// src/features/program/components/ProgramPanel.vue
// Right-column top-half panel. Hosts the panel header "Program", a scrollable
// container, and either the empty-state copy or 6 stacked ProgramRoundTable
// instances. Inherits HorseList's sticky-chain pattern (UI-SPEC Downstream
// Contract for Phase 5 cohesion).

import { computed } from 'vue';
import type { Horse } from '@/types';
import { useProgram } from '@/features/program/composables/useProgram';
import { useHorses } from '@/features/horses/composables/useHorses';
import ProgramRoundTable from '@/features/program/components/ProgramRoundTable.vue';

const { rounds, hasProgram } = useProgram();
const { list: horseList } = useHorses();

// Build a Map<id, Horse> once per horse-list change. Each ProgramRoundTable
// uses it for O(1) name lookup per row — avoids the O(n) find() per cell that
// would happen on every reactivity tick.
const horsesById = computed<ReadonlyMap<Horse['id'], Horse>>(
  () => new Map(horseList.value.map((horse) => [horse.id, horse])),
);
</script>

<template>
  <section class="program-panel" aria-label="Program panel">
    <header class="program-panel__header">Program</header>
    <div class="program-panel__scroll">
      <p v-if="!hasProgram" class="program-panel__empty">
        No program generated yet. Click Generate Program to start.
      </p>
      <ProgramRoundTable
        v-for="round in rounds"
        v-else
        :key="round.index"
        :round="round"
        :horses-by-id="horsesById"
        class="program-panel__round"
      />
    </div>
  </section>
</template>

<style lang="scss" scoped>
// Tokens auto-injected via _tokens.scss.
// Anti-Patterns enforced: no raw hex/px (#1), no specificity overrides (#2),
// no ad-hoc z-index (#3 — only $z-sticky-row used inside the round tables),
// no focus-removal (#4).

.program-panel {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  background: $color-surface;
  border: 1px solid $color-border;
  border-radius: $radius-md;
  overflow: hidden;

  &__header {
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

  &__empty {
    margin: 0;
    padding: $space-6 $space-5;
    color: $color-text-dim;
    font-size: $font-size-md;
    font-weight: $font-weight-regular;
    line-height: 1.5;
    text-align: center;
  }

  &__round {
    &:not(:last-child) {
      border-bottom: 1px solid $color-border-strong;
    }
  }
}
</style>
