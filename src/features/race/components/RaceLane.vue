<script setup lang="ts">
// src/features/race/components/RaceLane.vue
// One race-track lane: lane number on the left, positioning track on the right
// holding the runner div whose --runner-x CSS variable is written per-frame
// by useRaceEngine via a forwarded DOM ref. The HorseSprite inside the runner
// div never re-renders during motion (anti-pattern #17 — CSS variable + direct
// DOM write, NOT a Vue reactive style binding). The horse colour cascades from
// the lane root via `--horse-color` and the sprite consumes it through
// `currentColor`, so per-frame updates touch only `--runner-x`.

import { computed, useTemplateRef } from 'vue';
import HorseSprite from '@/features/race/components/HorseSprite.vue';
import { useRace } from '@/features/race/composables/useRace';
import type { Horse } from '@/types';

interface Props {
  laneIndex: number; // 1..10 — visible lane number
  horse: Horse; // runner assigned to this lane this round
}

const props = defineProps<Props>();

// Drive the gallop bob from the FSM: only the running state plays the
// keyframe; idle/ready/paused/finished freeze the sprite so RACE-03
// ("Pause freezes all horse animations") is honoured visually too.
const { status } = useRace();
const isRunning = computed<boolean>(() => status.value === 'running');

// Expose the runner element via defineExpose so the parent (RaceTrack, Plan
// 04-04) can collect 10 refs into useRaceEngine().laneRunnerRefs and write
// --runner-x per frame.
const runnerEl = useTemplateRef<HTMLElement>('runnerEl');
defineExpose({ runnerEl });
</script>

<template>
  <div
    class="race-lane"
    role="row"
    :aria-label="`Lane ${props.laneIndex}`"
    :style="{ '--horse-color': props.horse.color }"
  >
    <div class="race-lane__number">{{ props.laneIndex }}</div>
    <div class="race-lane__track">
      <div
        ref="runnerEl"
        class="race-lane__runner"
        :class="{ 'race-lane__runner--running': isRunning }"
        style="--runner-x: 0px"
        :data-testid="`race-runner-${props.horse.id}`"
      >
        <HorseSprite :label="`${props.horse.name} — lane ${props.laneIndex}`" />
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
    width: 36px;
    height: 36px;
    // currentColor inside HorseSprite cascades from this `color`, fed by the
    // lane root's --horse-color (set once per round, NOT per frame).
    color: var(--horse-color, #{$color-text});
    // drop-shadow follows the silhouette outline (not the bounding box).
    // $track-horse-elevation is a box-shadow value, so we use literal drop-shadow
    // values matching $shadow-sm proportions to keep elevation visually consistent.
    filter: drop-shadow(0 1px 1.5px rgba(15, 23, 42, 0.18));
  }

  // Subtle gallop bob — vertical bounce + micro-rotation imitates running
  // gait without leg-cycle frames. Targets the sprite via :deep so the bob
  // applies to its own transform stack and does NOT interfere with the
  // runner's per-frame translate3d (#13 anti-pattern preserved). The
  // animation only plays while the FSM is in `running`; pause/idle/finished
  // freeze the sprite per RACE-03.
  :deep(.horse-sprite) {
    transform-origin: 50% 80%;
  }

  &__runner--running :deep(.horse-sprite) {
    animation: gallop-bob 0.36s ease-in-out infinite;
  }
}

@keyframes gallop-bob {
  0%,
  100% {
    transform: translateY(0) rotate(-1.5deg);
  }
  50% {
    transform: translateY(-2px) rotate(1.5deg);
  }
}
</style>
