import type { SupabaseClient } from '@supabase/supabase-js';
import type { MissionCategory } from '../app/types/mission';

const STARTER: { title: string; category: MissionCategory; difficulty: string; fuel_reward: number }[] =
  [
    { title: 'Chart a quick course', category: 'Star Chart', difficulty: 'easy', fuel_reward: 10 },
    { title: 'Ship maintenance', category: 'Home Base', difficulty: 'normal', fuel_reward: 25 },
    { title: 'Scan the sector', category: 'Deep Space', difficulty: 'easy', fuel_reward: 10 },
  ];

/**
 * Inserts a few starter missions for “today” if the pad is empty.
 */
export async function seedTodayMissionsIfEmpty(
  supabase: SupabaseClient,
  astronautId: string,
  todayIsoDate: string
): Promise<void> {
  const { count, error } = await supabase
    .from('missions')
    .select('*', { count: 'exact', head: true })
    .eq('astronaut_id', astronautId)
    .eq('due_date', todayIsoDate);
  if (error) return;
  if ((count ?? 0) > 0) return;

  await supabase.from('missions').insert(
    STARTER.map((s) => ({
      astronaut_id: astronautId,
      title: s.title,
      category: s.category,
      difficulty: s.difficulty,
      fuel_reward: s.fuel_reward,
      due_date: todayIsoDate,
    }))
  );
}
