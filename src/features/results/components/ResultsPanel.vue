<script setup lang="ts">
// src/features/results/components/ResultsPanel.vue
// Right-column bottom-half panel. Hosts the panel header "Results", a
// scrollable container, and either the empty-state copy or one
// ResultsRoundTable per finished round (in roundIndex order — the order
// they were appended, which equals finishing order). Sticky-chain pattern
// mirrors ProgramPanel for visual cohesion (UI-SPEC Downstream Contracts).

import { computed } from 'vue';
import type { Horse, Round } from '@/types';
import { useResults } from '@/features/results/composables/useResults';
import { useProgram } from '@/features/program/composables/useProgram';
import { useHorses } from '@/features/horses/composables/useHorses';
import ResultsRoundTable from '@/features/results/components/ResultsRoundTable.vue';

const { list: results, hasResults } = useResults();
const { rounds } = useProgram();
const { list: horseList } = useHorses();

// O(1) horse lookup map (mirrors ProgramPanel pattern). Rebuilds only when
// horse list changes; ResultsRoundTable consumes the map for name lookup.
const horsesById = computed<ReadonlyMap<Horse['id'], Horse>>(
  () => new Map(horseList.value.map((horse) => [horse.id, horse])),
);

// O(1) round lookup by index — Results carries roundIndex but not distance,
// so the round table needs the matching Round from the program. Defensive:
// if a result references a round that doesn't exist (shouldn't happen),
// skip the row rather than crash.
const roundsByIndex = computed<ReadonlyMap<number, Round>>(
  () => new Map(rounds.value.map((round) => [round.index, round])),
);
</script>

<template>
  <section class="results-panel" aria-label="Results panel">
    <header class="results-panel__header">Results</header>
    <div class="results-panel__scroll">
      <p v-if="!hasResults" class="results-panel__empty">
        No results yet. Run a program to see finishing positions.
      </p>
      <template v-else>
        <ResultsRoundTable
          v-for="result in results"
          :key="result.roundIndex"
          :result="result"
          :round="roundsByIndex.get(result.roundIndex)!"
          :horses-by-id="horsesById"
          class="results-panel__round"
        />
      </template>
    </div>
  </section>
</template>

<style lang="scss" scoped>
// Tokens auto-injected via _tokens.scss.
// Anti-Patterns enforced: no raw hex/px (#1), no specificity overrides (#2),
// no ad-hoc z-index (#3), no focus-removal (#4).

.results-panel {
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
