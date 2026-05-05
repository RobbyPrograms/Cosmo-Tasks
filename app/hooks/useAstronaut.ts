import { useCallback, useMemo, useState } from 'react';
import { getPlanet, getRank, getRankTitle } from '../lib/xp';

/** Mock astronaut until Supabase is wired */
export function useAstronaut() {
  const [fuelTotal, setFuelTotal] = useState(320);
  const callsign = 'VOID-WALKER';
  const streakDays = 3;

  const rank = useMemo(() => getRank(fuelTotal), [fuelTotal]);

  const addFuel = useCallback((n: number) => {
    setFuelTotal((f) => f + n);
  }, []);

  return {
    callsign,
    fuelTotal,
    addFuel,
    rank,
    rankTitle: getRankTitle(rank),
    homePlanet: getPlanet(rank),
    streakDays,
  };
}
