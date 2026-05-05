export type MissionCategory =
  | 'Deep Space'
  | 'Home Base'
  | 'Orbit Run'
  | 'Star Chart'
  | 'Free Float';

export type Difficulty = 'easy' | 'normal' | 'hard';

export interface Mission {
  id: string;
  title: string;
  category: MissionCategory;
  difficulty: Difficulty;
  fuel_reward: number;
  due_date: string;
  /** HH:mm — calendar / notifications (optional) */
  due_time?: string | null;
  completed_at: string | null;
  calendar_event_id?: string | null;
}
