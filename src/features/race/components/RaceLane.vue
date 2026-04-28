<script setup lang="ts">
// src/features/race/components/RaceLane.vue
// One race-track lane: lane number on the left, positioning track on the right
// holding the runner div whose --runner-x CSS variable is written per-frame
// by useRaceEngine via a forwarded DOM ref. The HorseSwatch inside the runner
// div never re-renders during motion (anti-pattern #17 — CSS variable + direct
// DOM write, NOT a Vue reactive style binding).

import { useTemplateRef } from 'vue'
import HorseSwatch from '@/features/horses/components/HorseSwatch.vue'
import type { Horse } from '@/types'

interface Props {
  laneIndex: number // 1..10 — visible lane number
  horse: Horse // runner assigned to this lane this round
}

const props = defineProps<Props>()

// Expose the runner element via defineExpose so the parent (RaceTrack, Plan
// 04-04) can collect 10 refs into useRaceEngine().laneRunnerRefs and write
// --runner-x per frame.
const runnerEl = useTemplateRef<HTMLElement>('runnerEl')
defineExpose({ runnerEl })
</script>

<template>
  <div class="race-lane" role="row" :aria-label="`Lane ${props.laneIndex}`">
    <div class="race-lane__number">{{ props.laneIndex }}</div>
    <div class="race-lane__track">
      <div
        ref="runnerEl"
        class="race-lane__runner"
        style="--runner-x: 0px"
        :data-testid="`race-runner-${props.horse.id}`"
      >
        <HorseSwatch
          :color="props.horse.color"
          :size="24"
          :label="`${props.horse.name} — lane ${props.laneIndex}`"
        />
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
// Tokens auto-injected via _tokens.scss. Anti-Patterns enforced (UI-SPEC §13–17):
// the runner's translate3d has NO timing animation (rule #13 — rAF is the
// source of truth, not interpolation), and no per-runner reactive style
// binding (#17 — the inline `style="--runner-x: 0px"` is the INITIAL value
// only; per-frame updates happen via el.style.setProperty in useRaceEngine,
// not via Vue reactivity).

.race-lane {
  display: grid;
  grid-template-columns: $track-lane-number-width 1fr;
  align-items: center;
  height: $track-lane-height;
  background: $color-track-lane;
  border-radius: $radius-sm;
  overflow: hidden; // clip runner if it overshoots due to a frame glitch

  &__number {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
    color: $color-track-lane-number;
    font-size: $font-size-xs;
    font-weight: $font-weight-semibold;
    letter-spacing: 0.04em;
    @extend %tabular-nums;
  }

  &__track {
    position: relative; // anchor for the runner's absolute positioning
    height: 100%;
  }

  &__runner {
    position: absolute;
    top: 50%;
    left: 0;
    // The transform is what moves the horse; written by parent every rAF frame
    // via the --runner-x CSS variable. NO transition declared — see §13.
    transform: translate3d(var(--runner-x, 0px), -50%, 0);
    z-index: $z-track-runner;
    box-shadow: $track-horse-elevation;
    border-radius: $radius-full; // ensures swatch reads as a puck
  }
}
</style>
