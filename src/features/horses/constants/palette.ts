// src/features/horses/constants/palette.ts
// The 20-horse colour palette. Mirror of $horse-palette in _tokens.scss.
// ORDER IS LOAD-BEARING: index i corresponds to horse number (i + 1).
// Any edit here MUST be reflected in _tokens.scss and vice-versa; the
// palette.spec.ts guard verifies length + uniqueness but NOT lockstep with
// SCSS (lockstep is enforced by code review).

export const HORSE_COLORS = [
  '#c0392b', // 1 crimson
  '#e55934', // 2 coral
  '#e89611', // 3 amber
  '#d4a017', // 4 gold
  '#8a8a2a', // 5 olive
  '#5aa02c', // 6 lime
  '#1f7a3c', // 7 forest
  '#0f9d7a', // 8 emerald
  '#118a8e', // 9 teal
  '#2b8cbe', // 10 sky
  '#1f5fb0', // 11 azure
  '#3b3f99', // 12 indigo
  '#6b3fa0', // 13 violet
  '#a0388c', // 14 magenta
  '#c9446c', // 15 rose
  '#8a4a2b', // 16 sienna
  '#6b4a30', // 17 mocha
  '#4a5561', // 18 slate
  '#2a2f36', // 19 charcoal
  '#5d2e5f', // 20 plum
] as const;

export type HorseColor = (typeof HORSE_COLORS)[number];
