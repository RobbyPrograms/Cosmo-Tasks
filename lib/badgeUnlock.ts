import type { SupabaseClient } from '@supabase/supabase-js';
import { PATCH_TYPES } from './badges';

const LABELS: Record<string, string> = {
  [PATCH_TYPES.FIRST_LAUNCH]: 'First Launch',
  [PATCH_TYPES.ORBIT_LOCKED]: 'Orbit Locked',
  [PATCH_TYPES.DEEP_SPACE]: 'Deep Space',
  [PATCH_TYPES.CENTURION]: 'Centurion',
  [PATCH_TYPES.SPEED_RUN]: 'Speed Run',
};

function utcDayBounds(): { start: string; end: string } {
  const now = new Date();
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 1);
  return { start: start.toISOString(), end: end.toISOString() };
}

/**
 * Inserts any newly earned patches (idempotent per patch_type).
 */
export async function syncPatches(
  supabase: SupabaseClient,
  astronautId: string
): Promise<void> {
  const { data: astro, error: aErr } = await supabase
    .from('astronauts')
    .select('streak_days')
    .eq('id', astronautId)
    .maybeSingle();
  if (aErr || !astro) return;

  const { count: totalDone, error: c1 } = await supabase
    .from('missions')
    .select('*', { count: 'exact', head: true })
    .eq('astronaut_id', astronautId)
    .not('completed_at', 'is', null);
  if (c1) return;

  const { start, end } = utcDayBounds();
  const { count: completedToday, error: c2 } = await supabase
    .from('missions')
    .select('*', { count: 'exact', head: true })
    .eq('astronaut_id', astronautId)
    .not('completed_at', 'is', null)
    .gte('completed_at', start)
    .lt('completed_at', end);
  if (c2) return;

  const { data: existing, error: e3 } = await supabase
    .from('patches')
    .select('patch_type')
    .eq('astronaut_id', astronautId);
  if (e3) return;

  const unlocked = new Set((existing ?? []).map((r) => r.patch_type));
  const rows: {
    astronaut_id: string;
    patch_type: string;
    label: string;
  }[] = [];

  const add = (key: string) => {
    if (unlocked.has(key)) return;
    const label = LABELS[key];
    if (!label) return;
    rows.push({ astronaut_id: astronautId, patch_type: key, label });
    unlocked.add(key);
  };

  if ((totalDone ?? 0) >= 1) add(PATCH_TYPES.FIRST_LAUNCH);
  if ((totalDone ?? 0) >= 100) add(PATCH_TYPES.CENTURION);
  if (astro.streak_days >= 7) add(PATCH_TYPES.ORBIT_LOCKED);
  if (astro.streak_days >= 30) add(PATCH_TYPES.DEEP_SPACE);
  if ((completedToday ?? 0) >= 5) add(PATCH_TYPES.SPEED_RUN);

  if (rows.length === 0) return;

  await supabase.from('patches').insert(rows);
}
