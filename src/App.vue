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

import { computed, useTemplateRef } from 'vue'
import type { Ref } from 'vue'
import AppHeader from '@/components/AppHeader.vue'
import AppLayout from '@/components/AppLayout.vue'
import { useProgram } from '@/features/program/composables/useProgram'
import { useRace } from '@/features/race/composables/useRace'

interface RaceTrackApi {
  start: () => void
  pause: () => void
  resume: () => void
}

interface AppLayoutApi {
  trackRef: Ref<RaceTrackApi | null>
}

const { generate } = useProgram()
const { status: raceStatus } = useRace()

// UI-SPEC §Race FSM Display Contract — verbatim computeds.
const raceLabel = computed<'Start' | 'Pause' | 'Resume'>(() => {
  switch (raceStatus.value) {
    case 'running':
      return 'Pause'
    case 'paused':
      return 'Resume'
    default:
      return 'Start' // idle, ready, finished
  }
})

const raceDisabled = computed<boolean>(
  () => raceStatus.value === 'idle' || raceStatus.value === 'finished',
)

// PROG-04 second half — disable Generate while race is running OR paused.
const generateDisabled = computed<boolean>(
  () => raceStatus.value === 'running' || raceStatus.value === 'paused',
)

// Capture the AppLayout exposed API so we can reach RaceTrack's start/pause/resume
// without coupling App.vue to the AppLayout grid internals.
const layoutRef = useTemplateRef<AppLayoutApi>('layoutRef')

function onToggleRace(): void {
  const track = layoutRef.value?.trackRef.value
  if (!track) return
  switch (raceStatus.value) {
    case 'ready':
      track.start()
      break
    case 'running':
      track.pause()
      break
    case 'paused':
      track.resume()
      break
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
      @generate="generate"
      @toggle-race="onToggleRace"
    />
    <AppLayout ref="layoutRef" />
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
