<script setup lang="ts">
// src/features/results/components/ResultsRoundTable.vue
// One labelled finished-round table inside the Results panel. Header shows
// the locked "Nth Lap — Xm" format (em-dash U+2014, lowercase ordinal, no
// space before m — same as ProgramRoundTable). 10 data rows, each with
// Position (1..10) and Name in finishing order. Sticky POSITION/NAME header
// row, sticky chain inherited from ResultsPanel's scroll container — only
// the currently-visible round table's header is pinned at any time.

import { computed } from 'vue';
import type { Horse, RaceResult, Round } from '@/types';

interface Props {
  result: RaceResult;
  /** Round at the same index — provides distance for the heading. */
  round: Round;
  /** Map runner id → Horse for O(1) name lookup. Built once by ResultsPanel. */
  horsesById: ReadonlyMap<Horse['id'], Horse>;
}

const props = defineProps<Props>();

// Locked "Nth Lap — Xm" copy per UI-SPEC §Copywriting. Em-dash U+2014, lowercase suffix.
const ORDINAL_SUFFIXES: readonly ['1st', '2nd', '3rd', '4th', '5th', '6th'] = [
  '1st',
  '2nd',
  '3rd',
  '4th',
  '5th',
  '6th',
];

const heading = computed<string>(() => {
  const ord = ORDINAL_SUFFIXES[props.result.roundIndex];
  return `${ord} Lap — ${props.round.distance}m`;
});

interface DisplayFinisher {
  position: number;
  name: string;
}

// Position is 1-indexed; Name comes from horsesById via the order array
// (which is the finishing-order list of horse ids).
const finishers = computed<DisplayFinisher[]>(() =>
  props.result.order.map((id, i) => ({
    position: i + 1,
    name: props.horsesById.get(id)?.name ?? '—',
  })),
);
</script>

<template>
  <section
    class="results-round-table"
    :aria-label="heading"
    :data-testid="`results-round-${props.result.roundIndex}`"
  >
    <header class="results-round-table__heading">{{ heading }}</header>
    <div class="results-round-table__table" role="table">
      <div class="results-round-table__header-row" role="row">
        <span class="results-round-table__col-label" role="columnheader">POSITION</span>
        <span class="results-round-table__col-label" role="columnheader">NAME</span>
      </div>
      <div class="results-round-table__rows" role="rowgroup">
        <div
          v-for="finisher in finishers"
          :key="finisher.position"
          class="results-round-table__row"
          role="row"
        >
          <span class="results-round-table__cell results-round-table__cell--position" role="cell">{{
            finisher.position
          }}</span>
          <span class="results-round-table__cell results-round-table__cell--name" role="cell">{{
            finisher.name
          }}</span>
        </div>
      </div>
    </div>
  </section>
</template>

<style lang="scss" scoped>
// Tokens auto-injected via _tokens.scss.
// Anti-Patterns enforced (UI-SPEC §Anti-Patterns): no raw hex/px (#1), no
// specificity overrides (#2), no ad-hoc z-index (#3 — only $z-sticky-row),
// no focus-removal (#4).

.results-round-table {
  display: flex;
  flex-direction: column;

  &__heading {
    padding: $space-3 $space-5;
    background: $color-surface;
    color: $color-text;
    font-size: $font-size-md;
    font-weight: $font-weight-semibold;
    line-height: 1.2;
    border-bottom: 1px solid $color-border;
  }

  &__table {
    display: flex;
    flex-direction: column;
  }

  &__header-row {
    position: sticky;
    top: 0;
    z-index: $z-sticky-row;
    display: grid;
    grid-template-columns: 56px 1fr;
    align-items: center;
    gap: $space-2;
    padding: $space-3 $space-5;
    background: $color-surface-alt;
    color: $color-text-dim;
    font-size: $font-size-xs;
    font-weight: $font-weight-semibold;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    border-bottom: 1px solid $color-border-strong;
  }

  &__rows {
    display: flex;
    flex-direction: column;
  }

  &__row {
    display: grid;
    grid-template-columns: 56px 1fr;
    align-items: center;
    gap: $space-2;
    height: $row-height;
    padding: 0 $space-5;
    background: $color-surface;
    color: $color-text;
    font-size: $font-size-sm;
    font-weight: $font-weight-regular;

    &:not(:last-child) {
      border-bottom: 1px solid $color-border;
    }
  }

  &__cell {
    &--position {
      @extend %tabular-nums;
    }

    &--name {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
}
</style>
