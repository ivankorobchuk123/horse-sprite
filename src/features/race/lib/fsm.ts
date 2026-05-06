// src/features/race/lib/fsm.ts
// Pure FSM transition table for the race module. Source of truth referenced by
// the race store's setStatus mutation guard and asserted by the store spec.
// STATE-04 + UI-SPEC §Race FSM Transition Table.

import type { RaceStatus } from '@/types';

/**
 * Legal transitions per STATE-04. Row is current `from`, set is the legal
 * `to` states. Self-loops are not in the set (a no-op transition is treated
 * as legal at the consumer level — the mutation guard early-returns).
 */
export const RACE_TRANSITIONS: Readonly<Record<RaceStatus, ReadonlySet<RaceStatus>>> =
  Object.freeze({
    idle: new Set<RaceStatus>(['ready']),
    ready: new Set<RaceStatus>(['idle', 'running']),
    running: new Set<RaceStatus>(['paused', 'finished']),
    paused: new Set<RaceStatus>(['running']),
    finished: new Set<RaceStatus>(['idle', 'ready']),
  });

/**
 * True iff `from` → `to` is in the transition table. Self-loops (from === to)
 * are NOT considered valid here — callers wanting "stay in current state"
 * should detect that themselves and skip the dispatch.
 *
 * Anti-pattern #19 reminder: callers MUST silently no-op on invalid
 * transitions (no throw). This helper returns a boolean; the caller decides.
 */
export function isValidTransition(from: RaceStatus, to: RaceStatus): boolean {
  return RACE_TRANSITIONS[from].has(to);
}
