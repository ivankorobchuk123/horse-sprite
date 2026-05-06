<script setup lang="ts">
// src/App.vue
// Composition root. Renders the sticky top bar and the three-column body.
// Phase 4 wiring (this version):
//   - useRace().status drives 3 FSM-derived computeds for AppHeader (verbatim
//     per UI-SPEC §Race FSM Display Contract): raceLabel ('Start'|'Pause'|
//     'Resume'), raceDisabled (idle|finished), generateDisabled (running|paused)
//   - onToggleRace dispatches into RaceTrack's defineExposed start/pause/resume
//     via the AppLayout exposed trackRef (two-layer defineExpose chain)
//   - @generate="generate" preserved unchanged from Phase 3 (PROG-04 click path)
//
// Why the trackRef chain instead of useRace().toggle():
// The race-engine composable (Plan 04-03) internally dispatches the matching
// race/start|pause|resume action. If we used useRace().toggle() here AND the
// engine watched status to drive its loop, the status flip would re-fire the
// watcher → re-call the engine entry → restart the loop → snap. Calling the
// engine's methods directly via the trackRef chain keeps the data flow
// uni-directional (user click → engine → store dispatch + render loop) and
// the engine's internal FSM guards absorb double-clicks.

import { computed, ref } from 'vue';
import type { Ref } from 'vue';
import AppHeader from '@/components/AppHeader.vue';
import AppLayout from '@/components/AppLayout.vue';
import { useProgram } from '@/features/program/composables/useProgram';
import { useRace } from '@/features/race/composables/useRace';

interface RaceTrackApi {
  start: () => void;
  pause: () => void;
  resume: () => void;
}

interface AppLayoutApi {
  trackRef: Ref<RaceTrackApi | null>;
}

interface Props {
  /** Initial multiplier on dt. Parsed from ?speed=N in main.ts (URL fast-path
   *  for E2E + power users). The header speed slider takes over from here:
   *  liveSpeed seeds from this prop and the slider mutates it live.
   *  See .planning/phases/06-e2e-validation-ci-scripts/06-CONTEXT.md D-09/D-10. */
  speedMultiplier?: number;
}
const props = withDefaults(defineProps<Props>(), { speedMultiplier: 1 });

// Live speed — seeded from the URL fast-path, then driven by the AppHeader
// slider. Same clamp range as main.ts ([0.1, 100]) so URL and UI agree on
// boundaries. Reactive: useRaceEngine reads .value per tick via toRef chain.
const liveSpeed = ref<number>(props.speedMultiplier);
function onSpeedChange(value: number): void {
  liveSpeed.value = Math.min(100, Math.max(0.1, value));
}

const { generate } = useProgram();
const { status: raceStatus } = useRace();

// Function-style template ref bypasses Vue 3.5's `useTemplateRef('layoutRef')`
// + `ref="layoutRef"` quirk that landed the ref on instance.refs but left the
// returned Ref undefined. This pattern is also stable on older Vue 3 minors.
const appLayoutApi = ref<AppLayoutApi | null>(null);
function bindAppLayout(el: unknown): void {
  appLayoutApi.value = (el as AppLayoutApi | null) ?? null;
}

// UI-SPEC §Race FSM Display Contract — verbatim computeds.
const raceLabel = computed<'Start' | 'Pause' | 'Resume'>(() => {
  switch (raceStatus.value) {
    case 'running':
      return 'Pause';
    case 'paused':
      return 'Resume';
    default:
      return 'Start'; // idle, ready, finished
  }
});

const raceDisabled = computed<boolean>(
  () => raceStatus.value === 'idle' || raceStatus.value === 'finished',
);

// PROG-04 second half — disable Generate while race is running OR paused.
const generateDisabled = computed<boolean>(
  () => raceStatus.value === 'running' || raceStatus.value === 'paused',
);

function onToggleRace(): void {
  const layout = appLayoutApi.value;
  // The exposed `trackRef` is a Ref<RaceTrackApi | null>; the parent's template-ref
  // proxy auto-unwraps refs in Vue 3, so `.trackRef` here yields the unwrapped API
  // when one was wired, or undefined when AppLayout's child <RaceTrack> is unmounted.
  const trackField = layout?.trackRef as unknown;
  const track =
    trackField && typeof (trackField as RaceTrackApi).start === 'function'
      ? (trackField as RaceTrackApi)
      : ((trackField as { value?: RaceTrackApi | null } | undefined)?.value ?? null);
  if (!track) {
    return;
  }
  switch (raceStatus.value) {
    case 'ready':
      track.start();
      break;
    case 'running':
      track.pause();
      break;
    case 'paused':
      track.resume();
      break;
    // idle, finished — no-op (button disabled per FSM display contract)
  }
}
</script>

<template>
  <div class="app-shell">
    <AppHeader
      :race-label="raceLabel"
      :race-disabled="raceDisabled"
      :generate-disabled="generateDisabled"
      :speed-multiplier="liveSpeed"
      @generate="generate"
      @toggle-race="onToggleRace"
      @update:speed-multiplier="onSpeedChange"
    />
    <AppLayout :ref="bindAppLayout" :speed-multiplier="liveSpeed" />
  </div>
</template>

<style lang="scss" scoped>
// Tokens auto-injected via _tokens.scss.

.app-shell {
  display: grid;
  grid-template-rows: $header-height 1fr;
  min-height: 100vh;
  min-width: $app-min-width;
  background: $color-bg;
}
</style>
