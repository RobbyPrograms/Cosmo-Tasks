import type { MissionCategory } from '../types/mission';

/** Retro NASA flight computer — hardcoded, no light mode */
export const C = {
  bg: '#0a0a1a',
  card: '#0f0f2a',
  hover: '#1a1a3a',
  border: '#2a2a5a',
  primary: '#378ADD',
  amber: '#EF9F27',
  complete: '#1D9E75',
  danger: '#E24B4A',
  textPrimary: '#c8d8ff',
  textSecondary: '#4a7a9b',
  textTertiary: '#2a3a5a',
} as const;

/** Legacy aliases used during migration */
export const SPACE_BG = C.bg;
export const TEXT_PRIMARY = C.textPrimary;
export const TEXT_MUTED = C.textSecondary;

/** Category — 3px left border on mission cards (spec) */
export const CATEGORY_COLORS: Record<MissionCategory, string> = {
  'Deep Space': '#378ADD',
  'Home Base': '#1D9E75',
  'Orbit Run': '#D85A30',
  'Star Chart': '#EF9F27',
  'Free Float': '#888780',
};

/** Display accents (galaxy / rank hints) */
export const RANK_PLANET_COLOR: Record<number, string> = {
  1: '#888780',
  2: '#D85A30',
  3: '#378ADD',
  4: '#D85A30',
  5: '#EF9F27',
  6: '#888780',
};
