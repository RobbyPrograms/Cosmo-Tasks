import type { Difficulty } from '../types/mission';

const FUEL_PER_RANK = 500;

/** Fuel reward by difficulty (spec). */
export function fuelForDifficulty(d: Difficulty): number {
  if (d === 'easy') return 10;
  if (d === 'normal') return 25;
  return 50;
}

const RANK_TITLES = [
  'CADET',
  'ENSIGN',
  'LIEUTENANT',
  'COMMANDER',
  'CAPTAIN',
  'ADMIRAL',
] as const;

export function getRank(fuelTotal: number): number {
  if (!Number.isFinite(fuelTotal) || fuelTotal < 0) {
    return 1;
  }
  return Math.floor(fuelTotal / FUEL_PER_RANK) + 1;
}

/** Display label e.g. "RANK: CADET" — not "Level 1" */
export function getRankTitle(rank: number): string {
  const r = Math.min(Math.max(rank, 1), RANK_TITLES.length);
  return RANK_TITLES[r - 1] ?? 'ADMIRAL';
}

export function getPlanet(rank: number): string {
  if (rank <= 1) return 'Mercury';
  if (rank === 2) return 'Venus';
  if (rank === 3) return 'Earth';
  if (rank === 4) return 'Mars';
  if (rank === 5) return 'Jupiter';
  return 'Saturn';
}

export interface FuelToNextRank {
  fuelInCurrentRank: number;
  fuelNeededForNext: number;
  progress: number;
  fuelPerRank: number;
}

export function getFuelToNextRank(fuelTotal: number): FuelToNextRank {
  const fuelPerRank = FUEL_PER_RANK;
  const safe = !Number.isFinite(fuelTotal) || fuelTotal < 0 ? 0 : fuelTotal;
  const fuelInCurrentRank = safe % fuelPerRank;
  const fuelNeededForNext =
    fuelInCurrentRank === 0 && safe > 0 ? fuelPerRank : fuelPerRank - fuelInCurrentRank;
  const progress = fuelInCurrentRank / fuelPerRank;

  return {
    fuelInCurrentRank,
    fuelNeededForNext,
    progress,
    fuelPerRank,
  };
}

/** Normalized 0–1 fuel within current rank band toward next planet */
export function getFuelProgress(fuelTotal: number): number {
  return getFuelToNextRank(fuelTotal).progress;
}
