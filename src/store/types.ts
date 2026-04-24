// src/store/types.ts
// NOTE: the four module state interfaces are inline PLACEHOLDERS.
// Plan 03 replaces them with real imports from `@/features/*/store/types`.
// This keeps plan 02 green without depending on files plan 03 creates.

// --- BEGIN PLACEHOLDER (plan 03 will delete this block) ---
export interface HorsesState {
  list: ReadonlyArray<unknown>
}
export interface ProgramState {
  rounds: ReadonlyArray<unknown>
}
export interface RaceState {
  status: import('@/types').RaceStatus
  currentRoundIndex: number
  positions: ReadonlyArray<unknown>
}
export interface ResultsState {
  finished: ReadonlyArray<unknown>
}
// --- END PLACEHOLDER ---

export interface RootState {
  horses: HorsesState
  program: ProgramState
  race: RaceState
  results: ResultsState
}
