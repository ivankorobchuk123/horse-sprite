// src/features/race/composables/useRaceEngine.ts
// requestAnimationFrame-driven race loop. Owns per-frame DOM writes, the
// inter-round 800ms breath, and the series-complete handoff.
//
// Anti-patterns enforced (UI-SPEC §13–17):
//   #13 No CSS transition on the runner's transform → CSS variable + transform3d
//       only, no transition declared anywhere.
//   #14 No interval-based loop → requestAnimationFrame only. The single
//       setTimeout is reserved for the 800ms inter-round breath (one-shot
//       delay between rounds, NOT a per-frame loop).
//   #15 No animation libraries → raw rAF + raw DOM writes, zero runtime deps.
//   #16 No reading reactive state per tick → snapshot horsesById + currentRound
//       at start; the per-frame loop mutates a local positions array. Status is
//       only read on the cold path (after detectFinish), not per-frame.
//   #17 No per-runner reactive style binding → write CSS custom property via
//       el.style.setProperty('--runner-x', ...) on the parent-supplied refs.
//
// Reduced-motion exception (UI-SPEC §Reduced-Motion Contract): the race
// animation runs regardless of prefers-reduced-motion — the race IS the
// product. Documented in the Phase 4 SUMMARY for transparency.

import { ref, isRef, onBeforeUnmount } from 'vue';
import type { Ref } from 'vue';
import { useStore } from '@/composables/useTypedStore';
import type { Horse, Round, RunnerPosition } from '@/types';
import { computeSpeed, advancePosition, detectFinish } from '@/features/race/lib/engine';

/** UI-SPEC §Animation Contract — Geometry. */
const FINISH_LINE_PADDING_PX = 8; // matches $track-finish-line-padding
const HORSE_SIZE_PX = 24; // matches $track-horse-size
const INTER_ROUND_DELAY_MS = 800; // UI-SPEC §Round Completion Flow

export interface UseRaceEngineOptions {
  /** Optional seeded RNG for deterministic E2E. Defaults to Math.random. */
  rng?: () => number;
  /** Multiplier on dt; default 1. Clamp owner = caller (main.ts URL parser
   *  + AppHeader slider both clamp to [0.1, 100]).
   *
   *  Accepts a number for static configuration (E2E URL fast-path) or a
   *  Ref<number> for live updates from a UI control (AppHeader speed slider).
   *  When a Ref is passed, tick() reads `.value` per frame — this is a
   *  bounded exception to anti-pattern #16: no Vue effect is active inside
   *  the rAF callback, so the read is non-reactive (no dep tracking, no
   *  re-render trigger). The cost is one property read per frame; the value
   *  changes only on user input, so 99%+ of frames see an unchanged value. */
  speedMultiplier?: Ref<number> | number;
}

export interface UseRaceEngine {
  /** Bind to the .race-track__surface element via :ref="surfaceRef" */
  surfaceRef: Ref<HTMLElement | null>;
  /**
   * Bind to each .race-lane__runner element via v-for + :ref function.
   * Length 10 once start fires (one entry per lane, indexed 0..9 = lane 1..10).
   */
  laneRunnerRefs: Ref<Array<HTMLElement | null>>;
  /** Begin round 0. Triggers race/start dispatch + first rAF tick. */
  start: () => void;
  /**
   * Freeze the race within one frame. Triggers race/pause dispatch +
   * cancelAnimationFrame + lastTimestamp=0 (RACE-03: first frame after resume
   * re-seeds dt=0 so position never snaps).
   */
  pause: () => void;
  /**
   * Continue without snap. Triggers race/resume dispatch + new rAF.
   * First tick re-seeds lastTimestamp from === 0 — dt=0 for that frame.
   */
  resume: () => void;
}

export function useRaceEngine(options: UseRaceEngineOptions = {}): UseRaceEngine {
  const store = useStore();
  const rng: () => number = options.rng ?? Math.random;
  // Normalise to a Ref so tick() has a single read shape regardless of whether
  // the caller passed a number (static) or a Ref (live UI control).
  const speedRef: Ref<number> = isRef(options.speedMultiplier)
    ? options.speedMultiplier
    : ref(options.speedMultiplier ?? 1);

  // DOM refs the parent component binds.
  const surfaceRef = ref<HTMLElement | null>(null);
  const laneRunnerRefs = ref<Array<HTMLElement | null>>([]);

  // Loop-local mutable state — NOT reactive. Anti-pattern #16: do not read
  // store.state.race.positions per frame; mirror locally and commit one
  // frozen snapshot per frame for any non-runtime-critical readers.
  let lastTimestamp = 0;
  let rafId = 0;
  let pxPerMeter = 0;
  let currentRound: Round | null = null;
  const positionsLocal: RunnerPosition[] = [];
  let horsesById: Map<string, Horse> = new Map();
  // RACE-08 finishing order — populated inside the per-frame loop the first
  // time a runner's distance crosses round.distance. Phase 5 Results panel
  // will consume this order via race/finishRound's payload.
  let firstCrossTimestamp: Map<string, number> = new Map();

  function recomputePxPerMeter(): void {
    const surface = surfaceRef.value;
    if (!surface || !currentRound) {
      pxPerMeter = 0;
      return;
    }
    const rect = surface.getBoundingClientRect();
    // Centre of the swatch crosses FINISH, not its trailing edge — subtract
    // half the swatch diameter so the visual cross aligns with distance ===
    // round.distance.
    const usableWidth = rect.width - FINISH_LINE_PADDING_PX - HORSE_SIZE_PX / 2;
    pxPerMeter = currentRound.distance > 0 ? usableWidth / currentRound.distance : 0;
  }

  function syncLocalFromStore(): void {
    // Snapshot the current round + positions from the store into loop-local
    // state. Called at start() and at each round handoff after race/finishRound.
    const rs = store.state.race;
    const rounds = store.state.program.rounds;
    currentRound = rounds[rs.currentRoundIndex] ?? null;
    horsesById = new Map(store.state.horses.list.map((horse: Horse) => [horse.id, horse]));
    positionsLocal.length = 0;
    for (const position of rs.positions) {
      positionsLocal.push({
        horseId: position.horseId,
        lane: position.lane,
        distance: position.distance,
      });
    }
    firstCrossTimestamp = new Map();
  }

  function tick(timestamp: number): void {
    // RACE-03: first frame after start/resume re-seeds the timestamp so dt=0
    // and position never snaps. The next frame uses a normal delta.
    if (lastTimestamp === 0) {
      lastTimestamp = timestamp;
      rafId = requestAnimationFrame(tick);
      return;
    }
    if (!currentRound) {
      return;
    }
    // speedRef.value: bounded read of a Ref's value — see anti-pattern #16
    // exception in UseRaceEngineOptions.speedMultiplier doc.
    const dtSec = ((timestamp - lastTimestamp) / 1000) * speedRef.value;
    lastTimestamp = timestamp;

    // Per-runner advance — pure JS, no reactive reads (anti-pattern #16).
    for (let i = 0; i < positionsLocal.length; i++) {
      const position = positionsLocal[i];
      if (position.distance >= currentRound.distance) {
        continue;
      }
      const horse = horsesById.get(position.horseId);
      if (!horse) {
        continue;
      }
      const speed = computeSpeed(horse, rng);
      const next = advancePosition(position.distance, speed, dtSec, currentRound.distance);
      position.distance = next;
      // RACE-08: record the first frame this runner crosses FINISH so the
      // round's finishing order reflects who actually got there first.
      if (next >= currentRound.distance && !firstCrossTimestamp.has(position.horseId)) {
        firstCrossTimestamp.set(position.horseId, timestamp);
      }
    }

    // DOM writes — bypass Vue diff (anti-pattern #17). One setProperty per
    // lane per frame — 10 writes total.
    for (let i = 0; i < positionsLocal.length; i++) {
      const x = positionsLocal[i].distance * pxPerMeter;
      const el = laneRunnerRefs.value[i];
      if (el) {
        el.style.setProperty('--runner-x', `${x}px`);
      }
    }

    if (detectFinish(positionsLocal, currentRound.distance)) {
      finishCurrentRound();
      return;
    }

    // ONE store commit per frame for any consumer reading
    // store.state.race.positions (e.g. future Results-panel previews).
    // Frozen snapshot — GC-friendly; previous frame's snapshot becomes garbage.
    store.commit(
      'race/setPositions',
      Object.freeze(positionsLocal.map((position) => Object.freeze({ ...position }))),
    );

    rafId = requestAnimationFrame(tick);
  }

  function finishCurrentRound(): void {
    // RACE-08: order = horseIds sorted by ascending firstCrossTimestamp
    // (earliest = position 1). Ties broken by lane number ascending.
    const order = positionsLocal
      .slice()
      .sort((a, b) => {
        const ta = firstCrossTimestamp.get(a.horseId) ?? Number.POSITIVE_INFINITY;
        const tb = firstCrossTimestamp.get(b.horseId) ?? Number.POSITIVE_INFINITY;
        if (ta !== tb) {
          return ta - tb;
        }
        return a.lane - b.lane;
      })
      .map((position) => position.horseId);

    store.dispatch('race/finishRound', { order });

    // Cold-path single read of store.state.race.status — acceptable per
    // anti-pattern #16 (the rule targets per-runner reactive reads, not a
    // single status check after detectFinish).
    if (store.state.race.status === 'finished') {
      // Series complete — distance label flips to "Series complete — ..."
      // via App.vue's computed. Do NOT schedule next tick.
      rafId = 0;
      lastTimestamp = 0;
      return;
    }

    // Inter-round 800ms breath, then start the next round's loop.
    // setTimeout here is a ONE-SHOT delay between rounds — explicitly
    // permitted by anti-pattern #14 (which forbids interval-based loops and
    // setTimeout-driven per-frame loops, not one-shot delays).
    setTimeout(() => {
      // Defensive: if user paused or generated a new program during the
      // breath, skip the schedule. The store's FSM-guarded actions will
      // ignore stale tick() calls anyway, but bailing here saves a frame.
      if (store.state.race.status !== 'running') {
        return;
      }
      syncLocalFromStore();
      recomputePxPerMeter();
      lastTimestamp = 0;
      rafId = requestAnimationFrame(tick);
    }, INTER_ROUND_DELAY_MS);
  }

  function start(): void {
    store.dispatch('race/start');
    // FSM guard: race/start no-ops from non-ready states. If status didn't
    // transition to running, our local snapshot would be stale — bail.
    if (store.state.race.status !== 'running') {
      return;
    }
    syncLocalFromStore();
    recomputePxPerMeter();
    lastTimestamp = 0;
    rafId = requestAnimationFrame(tick);
  }

  function pause(): void {
    if (rafId !== 0) {
      cancelAnimationFrame(rafId);
    }
    rafId = 0;
    // Critical RACE-03 guard — first frame after resume re-seeds dt=0.
    lastTimestamp = 0;
    store.dispatch('race/pause');
  }

  function resume(): void {
    store.dispatch('race/resume');
    // FSM guard: race/resume no-ops from non-paused states.
    if (store.state.race.status !== 'running') {
      return;
    }
    rafId = requestAnimationFrame(tick);
  }

  // Cleanup on unmount — tear down the loop. Critical for HMR + future route
  // changes so a stale rAF doesn't keep dispatching into a destroyed store.
  onBeforeUnmount(() => {
    if (rafId !== 0) {
      cancelAnimationFrame(rafId);
    }
    rafId = 0;
    lastTimestamp = 0;
  });

  return { surfaceRef, laneRunnerRefs, start, pause, resume };
}
