<script setup lang="ts">
// src/features/program/components/ProgramRoundTable.vue
// One labelled round table inside the Program panel. Header shows the locked
// "Nth Lap — Xm" format (em-dash, lowercase ordinal, no space before m).
// 10 data rows, each with Position (1..10) and Name. Sticky column-header row
// inside the parent's scroll container — multiple round tables stacked, only
// the currently-visible one's column header is pinned thanks to the sticky
// chain inside ProgramPanel's single scroll viewport.

import { computed } from 'vue';
import type { Round, Horse } from '@/types';

interface Props {
  round: Round;
  /** Map runner id → Horse for O(1) name lookup. Built once by ProgramPanel. */
  horsesById: ReadonlyMap<Horse['id'], Horse>;
}

const props = defineProps<Props>();

// Locked "Nth Lap — Xm" copy per UI-SPEC. Em-dash (U+2014), lowercase suffix.
const ORDINAL_SUFFIXES: readonly ['1st', '2nd', '3rd', '4th', '5th', '6th'] = [
  '1st',
  '2nd',
  '3rd',
  '4th',
  '5th',
  '6th',
];

const heading = computed<string>(() => {
  const ord = ORDINAL_SUFFIXES[props.round.index];
  return `${ord} Lap — ${props.round.distance}m`;
});

// Resolve runner ids to display rows. Position is 1-indexed; Name comes from
// the horsesById map. Unknown ids fall back to a marker — should never happen
// in normal operation (the generator pulls ids out of the same horses list).
interface DisplayRunner {
  position: number;
  name: string;
}

const runners = computed<DisplayRunner[]>(() =>
  props.round.runners.map((id, i) => ({
    position: i + 1,
    name: props.horsesById.get(id)?.name ?? '—',
  })),
);
</script>

<template>
  <section
    class="program-round-table"
    :aria-label="heading"
    :data-testid="`program-round-${props.round.index}`"
  >
    <header class="program-round-table__heading">{{ heading }}</header>
    <div class="program-round-table__table" role="table">
      <div class="program-round-table__header-row" role="row">
        <span class="program-round-table__col-label" role="columnheader">POSITION</span>
        <span class="program-round-table__col-label" role="columnheader">NAME</span>
      </div>
      <div class="program-round-table__rows" role="rowgroup">
        <div
          v-for="runner in runners"
          :key="runner.position"
          class="program-round-table__row"
          role="row"
        >
          <span class="program-round-table__cell program-round-table__cell--position" role="cell">{{
            runner.position
          }}</span>
          <span class="program-round-table__cell program-round-table__cell--name" role="cell">{{
            runner.name
          }}</span>
        </div>
      </div>
    </div>
  </section>
</template>

<style lang="scss" scoped>
// Tokens auto-injected via _tokens.scss.
// Anti-Patterns enforced: no raw hex/px (#1), no specificity overrides (#2),
// no ad-hoc z-index (#3 — only $z-sticky-row used), no focus-removal (#4).

.program-round-table {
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
