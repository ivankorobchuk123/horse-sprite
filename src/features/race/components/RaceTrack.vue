<script setup lang="ts">
// src/features/race/components/RaceTrack.vue
// Phase 4 centrepiece — replaces TrackPlaceholder. Mounts useRaceEngine() to own
// the rAF loop, renders 10 RaceLane v-for inside .race-track__surface, plus
// the FinishLine accent strip and the RaceDistanceLabel bottom strip.
//
// Anti-Pattern #20 distinction (UI-SPEC): RaceTrack DOES read store state
// (currentRoundIndex, status, positions) — but ONLY at mount-time and on round
// transitions, NEVER inside the rAF tick. The rAF tick owns its own non-reactive
// mirror (Plan 04-03 useRaceEngine — anti-pattern #16). The reads here are for:
//   - which round to render (currentRoundIndex)
//   - the distance label string per FSM state
//   - the lane horses for the current round
// All cold-path reads. Per-frame --runner-x writes happen in useRaceEngine via
// el.style.setProperty (anti-pattern #17 — direct DOM write, not Vue reactivity).
//
// Lifecycle wiring decision (LOCKED — see plan 04-04 action notes): RaceTrack
// defineExposes start/pause/resume bound to the engine. App.vue (via the
// AppLayout trackRef chain) calls these directly from onToggleRace. This avoids
// the watch-status circular re-fire bug (Plan 04-03's useRaceEngine internally
// dispatches store actions; a status watcher here would re-fire engine.start
// after the dispatch flips status, restarting the rAF loop and snapping runners).

import { computed, toRef } from 'vue';
import { useRace } from '@/features/race/composables/useRace';
import { useRaceEngine } from '@/features/race/composables/useRaceEngine';
import { useProgram } from '@/features/program/composables/useProgram';
import { useHorses } from '@/features/horses/composables/useHorses';
import RaceLane from '@/features/race/components/RaceLane.vue';
import FinishLine from '@/features/race/components/FinishLine.vue';
import RaceDistanceLabel from '@/features/race/components/RaceDistanceLabel.vue';
import type { Horse } from '@/types';

interface Props {
  /** Forwarded down from AppLayout. E2E fast-path multiplier on dt. */
  speedMultiplier?: number;
}
const props = withDefaults(defineProps<Props>(), { speedMultiplier: 1 });

const { status, currentRoundIndex } = useRace();
const { rounds, hasProgram } = useProgram();
const { list: horseList } = useHorses();

// toRef keeps the engine's speed in sync with the prop — when AppHeader's
// slider emits a new value, App.vue updates its ref, the prop re-evaluates,
// and toRef.value tracks the change so the next tick uses the new dt scale.
const engine = useRaceEngine({ speedMultiplier: toRef(props, 'speedMultiplier') });

// Lookup map for O(1) horse-by-id during round renders.
const horsesById = computed<ReadonlyMap<string, Horse>>(
  () => new Map(horseList.value.map((horse) => [horse.id, horse])),
);

// The current round to render: idle → null (empty state); ready/running/paused → currentRound.
// In ready, currentRoundIndex is -1 — we render round 0 as the "parked at start" preview.
// In finished, currentRoundIndex is 5 (the last completed round); we keep its lanes drawn
// so the user sees the final state, but the distance label flips to "Series complete...".
const renderRound = computed(() => {
  if (!hasProgram.value) {
    return null;
  }
  const idx = currentRoundIndex.value < 0 ? 0 : currentRoundIndex.value;
  return rounds.value[idx] ?? null;
});

const lanes = computed(() => {
  const round = renderRound.value;
  if (!round) {
    return [] as Array<{ laneIndex: number; horse: Horse }>;
  }
  return round.runners
    .map((horseId, i) => {
      const horse = horsesById.value.get(horseId);
      if (!horse) {
        return null;
      }
      return { laneIndex: i + 1, horse };
    })
    .filter((entry): entry is { laneIndex: number; horse: Horse } => entry !== null);
});

// Distance label per FSM state — verbatim from UI-SPEC §Copywriting Contract.
const ORDINAL = ['1st', '2nd', '3rd', '4th', '5th', '6th'] as const;
const distanceLabelText = computed<string>(() => {
  switch (status.value) {
    case 'idle':
      return 'Generate a program to ready the track.';
    case 'finished':
      return 'Series complete — Generate Program to run again';
    case 'ready':
    case 'running':
    case 'paused': {
      const round = renderRound.value;
      if (!round) {
        return '';
      }
      const ord = ORDINAL[round.index] ?? `${round.index + 1}th`;
      const base = `${ord} Lap — ${round.distance}m`;
      return status.value === 'paused' ? `${base} · Paused` : base;
    }
    default:
      return '';
  }
});

// Aria-label for the track region — UI-SPEC §Copywriting Contract.
const trackAriaLabel = computed<string>(() => {
  const round = renderRound.value;
  if (!round) {
    return 'Race track — empty';
  }
  return `Race track — round ${round.index + 1} of 6, ${round.distance}m`;
});

// Collect lane runner refs into useRaceEngine().laneRunnerRefs so the engine can
// write --runner-x per frame via el.style.setProperty. Each <RaceLane> exposes
// its `runnerEl` via defineExpose; we capture via :ref="(el) => collectLaneRef(i, el)".
function collectLaneRef(index: number, exposed: unknown): void {
  if (!exposed) {
    engine.laneRunnerRefs.value[index] = null;
    return;
  }
  const exposedAsRecord = exposed as { runnerEl?: HTMLElement | null };
  engine.laneRunnerRefs.value[index] = exposedAsRecord.runnerEl ?? null;
}

// Re-export engine.surfaceRef as a top-level const so Vue's <script setup>
// template-ref machinery binds <div ref="surfaceRef"> to it. Without this
// re-export, the template ref name has nothing to bind to and the engine's
// surfaceRef stays null → pxPerMeter = 0 → runners never move.
const surfaceRef = engine.surfaceRef;

// Expose the engine's start/pause/resume to App.vue via defineExpose.
// App.vue's onToggleRace calls these directly per the locked-decision pattern
// (eliminates the watch-status circularity — see plan action notes).
defineExpose({
  start: engine.start,
  pause: engine.pause,
  resume: engine.resume,
});
</script>

<template>
  <div class="race-track" role="region" :aria-label="trackAriaLabel" data-testid="race-track">
    <div ref="surfaceRef" class="race-track__surface">
      <RaceLane
        v-for="(lane, i) in lanes"
        :key="lane.laneIndex"
        :ref="(el) => collectLaneRef(i, el)"
        :lane-index="lane.laneIndex"
        :horse="lane.horse"
      />
      <FinishLine v-if="lanes.length > 0" />
    </div>
    <RaceDistanceLabel :text="distanceLabelText" />
  </div>
</template>

<style lang="scss" scoped>
// Tokens auto-injected via _tokens.scss (Plan 04-03 appended Phase 4 race tokens).
// Anti-Patterns enforced (UI-SPEC §13–17 + 18 + 20):
//   #13 No timing-based motion — N/A here (no translate calls in this SFC)
//   #14 No interval-based loops — N/A (animation lives in useRaceEngine via rAF)
//   #18 No new accent colour — FinishLine reuses $color-accent
//   #20 Single-direction data flow — no button state owned here

.race-track {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-width: $col-min-center;
  max-height: calc(100vh - #{$header-height} - 2 * #{$space-4});
  background: $color-track-surface;
  border: 1px solid $color-border;
  border-radius: $radius-md;
  overflow: hidden;
  padding: $track-padding;

  &__surface {
    position: relative;
    flex: 1 1 auto;
    display: flex;
    flex-direction: column;
    gap: $track-lane-gap;
    min-height: 0;
  }
}
</style>
