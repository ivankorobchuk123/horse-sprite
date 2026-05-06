// src/features/horses/constants/names.ts
// 20 unique horse names for the roster. Neutral, readable, non-trademarked.
// Order matches HORSE_COLORS by index (horse i has name NAMES[i] + color COLORS[i]).

export const HORSE_NAMES = [
  'Thunder',
  'Silverstream',
  'Dune',
  'Willow',
  'Ember',
  'Orion',
  'Jasper',
  'Pilgrim',
  'Solstice',
  'Ridge',
  'Cedar',
  'Wren',
  'Sable',
  'Arrow',
  'Fable',
  'Whistler',
  'Tempest',
  'Mercury',
  'Forge',
  'Cascade',
] as const;

export type HorseName = (typeof HORSE_NAMES)[number];
