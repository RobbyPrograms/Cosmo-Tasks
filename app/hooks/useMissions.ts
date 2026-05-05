import { useCallback, useState } from 'react';
import type { Mission } from '../types/mission';

const today = () => new Date().toISOString().slice(0, 10);

/** Three hardcoded missions — mock until Supabase is wired */
const INITIAL: Mission[] = [
  {
    id: 'm1',
    title: 'Deploy weekly telemetry packet',
    category: 'Deep Space',
    difficulty: 'normal',
    fuel_reward: 25,
    due_date: today(),
    due_time: '14:30',
    completed_at: null,
  },
  {
    id: 'm2',
    title: 'EVA: 20m cardio circuit',
    category: 'Orbit Run',
    difficulty: 'easy',
    fuel_reward: 10,
    due_date: today(),
    completed_at: null,
  },
  {
    id: 'm3',
    title: 'Stellar cartography module',
    category: 'Star Chart',
    difficulty: 'hard',
    fuel_reward: 50,
    due_date: today(),
    completed_at: null,
  },
];

export function useMissions() {
  const [missions, setMissions] = useState<Mission[]>(INITIAL);

  const completeMission = useCallback((id: string, completedAt: string) => {
    setMissions((prev) =>
      prev.map((m) => (m.id === id ? { ...m, completed_at: completedAt } : m))
    );
  }, []);

  const resetMock = useCallback(() => setMissions(INITIAL), []);

  return { missions, completeMission, resetMock };
}
