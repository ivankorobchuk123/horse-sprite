// e2e/selectors.ts
// Centralised data-testid constants for Playwright E2E (D-03). All testids are
// declared in src/* templates with the kebab-case area-prefix convention (D-02).
// Indexed selectors are zero-based (round 0..5) matching props.round.index and
// props.result.roundIndex on the source SFCs.
//
// Renaming a testid: edit ONE constant here + ONE template binding in src/*.

export const sel = {
  // Header — sticky top bar
  headerGenerate: '[data-testid=header-generate-button]',
  headerRace: '[data-testid=header-race-button]',

  // Race track
  raceTrack: '[data-testid=race-track]',
  raceRunner: (horseId: string): string => `[data-testid=race-runner-${horseId}]`,
  raceRunnerAll: '[data-testid^=race-runner-]',

  // Program panel
  programRound: (index: number): string => `[data-testid=program-round-${index}]`,
  programRoundAll: '[data-testid^=program-round-]',

  // Results panel
  resultsRound: (index: number): string => `[data-testid=results-round-${index}]`,
  resultsRoundAll: '[data-testid^=results-round-]',
} as const;
