/** Row shapes from Supabase (aligned with supabase/schema.sql). */

export type AstronautRow = {
  id: string;
  email: string | null;
  callsign: string;
  fuel_total: number;
  rank: number;
  streak_days: number;
  last_active_date: string | null;
  home_planet: string;
};

export type MissionRow = {
  id: string;
  astronaut_id: string;
  title: string;
  category: string;
  difficulty: string;
  fuel_reward: number;
  due_date: string;
  due_time?: string | null;
  completed_at: string | null;
  created_at: string;
  calendar_event_id?: string | null;
};

export type PatchRow = {
  id: string;
  astronaut_id: string;
  patch_type: string;
  label: string;
  earned_at: string;
  planet_unlocked: string | null;
};
