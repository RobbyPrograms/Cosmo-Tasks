import type { User } from '@supabase/supabase-js';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { syncPatches } from '../../lib/badgeUnlock';
import type { MissionRow } from '../../lib/db';
import { PATCH_TYPES } from '../lib/badges';
import { fuelForDifficulty, getPlanet, getRank } from '../lib/xp';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { seedTodayMissionsIfEmpty } from '../../lib/seedMissions';
import type { Difficulty, Mission, MissionCategory } from '../types/mission';

export type CompleteMissionResult = {
  leveledUp: boolean;
  newRank: number;
  planetName: string;
  streakDays: number;
};

export type MissionUpsert = {
  title: string;
  category: MissionCategory;
  difficulty: Difficulty;
  due_date: string;
  due_time: string | null;
};

type PatchView = { patch_type: string; label: string; earned_at: string };

type AstronautView = {
  callsign: string;
  fuelTotal: number;
  streakDays: number;
  homePlanet: string;
  rank: number;
};

type CosmoContextValue = {
  mode: 'guest' | 'live';
  ready: boolean;
  astronaut: AstronautView | null;
  missions: Mission[];
  patches: PatchView[];
  refreshing: boolean;
  refresh: () => Promise<void>;
  selectedDueDate: string;
  setSelectedDueDate: (isoDate: string) => void;
  createMission: (payload: MissionUpsert) => Promise<void>;
  updateMission: (id: string, payload: MissionUpsert) => Promise<void>;
  deleteMission: (id: string) => Promise<void>;
  completeMission: (mission: Mission) => Promise<CompleteMissionResult>;
  signOut: () => Promise<void>;
};

const CosmoContext = createContext<CosmoContextValue | null>(null);

const GUEST_START_FUEL = 120;

function isoToday(): string {
  return new Date().toISOString().slice(0, 10);
}

const GUEST_MISSIONS: Mission[] = [
  {
    id: 'g1',
    title: 'Deploy weekly telemetry packet',
    category: 'Deep Space',
    difficulty: 'normal',
    fuel_reward: 25,
    due_date: isoToday(),
    due_time: '09:00',
    completed_at: null,
  },
  {
    id: 'g2',
    title: 'EVA: cardio circuit',
    category: 'Orbit Run',
    difficulty: 'easy',
    fuel_reward: 10,
    due_date: isoToday(),
    due_time: null,
    completed_at: null,
  },
  {
    id: 'g3',
    title: 'Stellar cartography lab',
    category: 'Star Chart',
    difficulty: 'hard',
    fuel_reward: 50,
    due_date: isoToday(),
    due_time: '18:00',
    completed_at: null,
  },
];

function mapMissionRow(
  row: MissionRow & { due_time?: string | null; calendar_event_id?: string | null }
): Mission {
  return {
    id: row.id,
    title: row.title,
    category: row.category as MissionCategory,
    difficulty: row.difficulty as Difficulty,
    fuel_reward: row.fuel_reward,
    due_date: row.due_date,
    due_time: row.due_time ?? null,
    completed_at: row.completed_at,
    calendar_event_id: row.calendar_event_id ?? null,
  };
}

function newGuestId(): string {
  return `g-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

type RpcPayload = {
  ok: boolean;
  already?: boolean;
  fuel_total?: number;
  old_rank?: number;
  new_rank?: number;
  streak_days?: number;
  home_planet?: string;
  error?: string;
};

async function ensureAstronautRow(user: User): Promise<void> {
  const { data, error } = await supabase
    .from('astronauts')
    .select('id')
    .eq('id', user.id)
    .maybeSingle();
  if (error) throw error;
  if (data) return;
  const handle = user.email?.split('@')[0]?.trim();
  const { error: ins } = await supabase.from('astronauts').insert({
    id: user.id,
    email: user.email,
    callsign: handle && handle.length > 0 ? handle : 'Cadet',
  });
  if (ins) throw ins;
}

function GuestCosmo({ children }: { children: ReactNode }) {
  const [callsign] = useState('Rookie');
  const [fuelTotal, setFuelTotal] = useState(GUEST_START_FUEL);
  const [allMissions, setAllMissions] = useState<Mission[]>(GUEST_MISSIONS);
  const [patches, setPatches] = useState<PatchView[]>([]);
  const [selectedDueDate, setSelectedDueDate] = useState(isoToday);

  const missions = useMemo(
    () => allMissions.filter((m) => m.due_date === selectedDueDate),
    [allMissions, selectedDueDate]
  );

  const astronaut = useMemo<AstronautView | null>(
    () => ({
      callsign,
      fuelTotal,
      streakDays: 0,
      homePlanet: getPlanet(getRank(fuelTotal)),
      rank: getRank(fuelTotal),
    }),
    [callsign, fuelTotal]
  );

  const guestEvalPatches = useCallback(
    (nextTotalDone: number, completedTodayCount: number) => {
      setPatches((prev) => {
        const have = new Set(prev.map((p) => p.patch_type));
        const add: PatchView[] = [];
        const ts = new Date().toISOString();
        const push = (type: string, label: string) => {
          if (have.has(type)) return;
          add.push({ patch_type: type, label, earned_at: ts });
          have.add(type);
        };
        if (nextTotalDone >= 1) push(PATCH_TYPES.FIRST_LAUNCH, 'First Launch');
        if (nextTotalDone >= 100) push(PATCH_TYPES.CENTURION, 'Centurion');
        if (completedTodayCount >= 5) push(PATCH_TYPES.SPEED_RUN, 'Speed Run');
        return [...prev, ...add];
      });
    },
    []
  );

  const createMission = useCallback(async (payload: MissionUpsert) => {
    const m: Mission = {
      id: newGuestId(),
      title: payload.title.trim(),
      category: payload.category,
      difficulty: payload.difficulty,
      fuel_reward: fuelForDifficulty(payload.difficulty),
      due_date: payload.due_date,
      due_time: payload.due_time,
      completed_at: null,
    };
    setAllMissions((prev) => [...prev, m]);
  }, []);

  const updateMission = useCallback(async (id: string, payload: MissionUpsert) => {
    setAllMissions((prev) =>
      prev.map((m) =>
        m.id === id
          ? {
              ...m,
              title: payload.title.trim(),
              category: payload.category,
              difficulty: payload.difficulty,
              fuel_reward: fuelForDifficulty(payload.difficulty),
              due_date: payload.due_date,
              due_time: payload.due_time,
            }
          : m
      )
    );
  }, []);

  const deleteMission = useCallback(async (id: string) => {
    setAllMissions((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const completeMission = useCallback(
    async (mission: Mission): Promise<CompleteMissionResult> => {
      if (mission.completed_at) {
        const r = getRank(fuelTotal);
        return {
          leveledUp: false,
          newRank: r,
          planetName: getPlanet(r),
          streakDays: 0,
        };
      }
      const oldFuel = fuelTotal;
      const oldRank = getRank(oldFuel);
      const newFuel = oldFuel + mission.fuel_reward;
      const newRank = getRank(newFuel);
      const at = new Date().toISOString();

      setAllMissions((prev) => {
        const next = prev.map((m) => (m.id === mission.id ? { ...m, completed_at: at } : m));
        const totalDone = next.filter((mm) => mm.completed_at).length;
        const today = isoToday();
        const completedToday = next.filter((mm) => mm.due_date === today && mm.completed_at).length;
        queueMicrotask(() => guestEvalPatches(totalDone, completedToday));
        return next;
      });
      setFuelTotal(newFuel);

      return {
        leveledUp: newRank > oldRank,
        newRank,
        planetName: getPlanet(newRank),
        streakDays: 0,
      };
    },
    [fuelTotal, guestEvalPatches]
  );

  const value: CosmoContextValue = {
    mode: 'guest',
    ready: true,
    astronaut,
    missions,
    patches,
    refreshing: false,
    refresh: async () => {},
    selectedDueDate,
    setSelectedDueDate,
    createMission,
    updateMission,
    deleteMission,
    completeMission,
    signOut: async () => {},
  };

  return <CosmoContext.Provider value={value}>{children}</CosmoContext.Provider>;
}

function LiveCosmo({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [astronaut, setAstronaut] = useState<AstronautView | null>(null);
  const [missions, setMissions] = useState<Mission[]>([]);
  const [patches, setPatches] = useState<PatchView[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [selectedDueDate, setSelectedDueDate] = useState(isoToday);

  const load = useCallback(async () => {
    const { data: sessionData } = await supabase.auth.getSession();
    const user = sessionData.session?.user;
    setUserId(user?.id ?? null);
    if (!user) {
      setAstronaut(null);
      setMissions([]);
      setPatches([]);
      return;
    }

    await ensureAstronautRow(user);
    const today = isoToday();
    if (selectedDueDate === today) {
      await seedTodayMissionsIfEmpty(supabase, user.id, today);
    }

    const [{ data: aRow, error: aErr }, { data: mRows, error: mErr }, { data: pRows, error: pErr }] =
      await Promise.all([
        supabase.from('astronauts').select('*').eq('id', user.id).single(),
        supabase
          .from('missions')
          .select('*')
          .eq('astronaut_id', user.id)
          .eq('due_date', selectedDueDate)
          .order('created_at', { ascending: true }),
        supabase
          .from('patches')
          .select('patch_type, label, earned_at')
          .eq('astronaut_id', user.id)
          .order('earned_at', { ascending: false }),
      ]);

    if (aErr) throw aErr;
    if (mErr) throw mErr;
    if (pErr) throw pErr;

    if (aRow) {
      setAstronaut({
        callsign: aRow.callsign,
        fuelTotal: aRow.fuel_total,
        streakDays: aRow.streak_days,
        homePlanet: aRow.home_planet,
        rank: aRow.rank,
      });
    } else {
      setAstronaut(null);
    }

    setMissions((mRows ?? []).map((r) => mapMissionRow(r as MissionRow)));
    setPatches((pRows ?? []) as PatchView[]);
  }, [selectedDueDate]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await load();
    } finally {
      setRefreshing(false);
    }
  }, [load]);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        await load();
      } catch {
        // pull-to-refresh / errors surfaced in UI
      } finally {
        if (alive) setReady(true);
      }
    })();
    const { data: sub } = supabase.auth.onAuthStateChange(() => {
      void load();
    });
    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, [load]);

  const createMission = useCallback(
    async (payload: MissionUpsert) => {
      if (!userId) throw new Error('Not signed in');
      const row: Record<string, unknown> = {
        astronaut_id: userId,
        title: payload.title.trim(),
        category: payload.category,
        difficulty: payload.difficulty,
        fuel_reward: fuelForDifficulty(payload.difficulty),
        due_date: payload.due_date,
      };
      if (payload.due_time) {
        row.due_time = payload.due_time.length > 5 ? payload.due_time.slice(0, 5) : payload.due_time;
      } else {
        row.due_time = null;
      }
      const { error } = await supabase.from('missions').insert(row);
      if (error) throw error;
      await load();
    },
    [load, userId]
  );

  const updateMission = useCallback(
    async (id: string, payload: MissionUpsert) => {
      if (!userId) throw new Error('Not signed in');
      const row: Record<string, unknown> = {
        title: payload.title.trim(),
        category: payload.category,
        difficulty: payload.difficulty,
        fuel_reward: fuelForDifficulty(payload.difficulty),
        due_date: payload.due_date,
      };
      if (payload.due_time) {
        row.due_time = payload.due_time.length > 5 ? payload.due_time.slice(0, 5) : payload.due_time;
      } else {
        row.due_time = null;
      }
      const { error } = await supabase
        .from('missions')
        .update(row)
        .eq('id', id)
        .eq('astronaut_id', userId);
      if (error) throw error;
      await load();
    },
    [load, userId]
  );

  const deleteMission = useCallback(
    async (id: string) => {
      if (!userId) throw new Error('Not signed in');
      const { error } = await supabase.from('missions').delete().eq('id', id).eq('astronaut_id', userId);
      if (error) throw error;
      await load();
    },
    [load, userId]
  );

  const completeMission = useCallback(
    async (mission: Mission): Promise<CompleteMissionResult> => {
      if (!userId) {
        throw new Error('Not signed in');
      }
      if (mission.completed_at) {
        return {
          leveledUp: false,
          newRank: astronaut?.rank ?? 1,
          planetName: astronaut?.homePlanet ?? 'Mercury',
          streakDays: astronaut?.streakDays ?? 0,
        };
      }

      const { data, error } = await supabase.rpc('complete_mission', {
        p_mission_id: mission.id,
      });
      if (error) throw error;

      const r = data as RpcPayload;
      if (!r.ok) {
        throw new Error(r.error ?? 'complete_mission failed');
      }

      await syncPatches(supabase, userId);
      await load();

      const newRank = r.new_rank ?? getRank(r.fuel_total ?? 0);
      const oldRank = r.old_rank ?? newRank;
      return {
        leveledUp: !r.already && newRank > oldRank,
        newRank,
        planetName: r.home_planet ?? getPlanet(newRank),
        streakDays: r.streak_days ?? 0,
      };
    },
    [astronaut?.homePlanet, astronaut?.rank, astronaut?.streakDays, load, userId]
  );

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  const value: CosmoContextValue = {
    mode: 'live',
    ready,
    astronaut,
    missions,
    patches,
    refreshing,
    refresh,
    selectedDueDate,
    setSelectedDueDate,
    createMission,
    updateMission,
    deleteMission,
    completeMission,
    signOut,
  };

  return <CosmoContext.Provider value={value}>{children}</CosmoContext.Provider>;
}

export function CosmoProvider({ children }: { children: ReactNode }) {
  if (!isSupabaseConfigured()) {
    return <GuestCosmo>{children}</GuestCosmo>;
  }
  return <LiveCosmo>{children}</LiveCosmo>;
}

export function useCosmo(): CosmoContextValue {
  const ctx = useContext(CosmoContext);
  if (!ctx) {
    throw new Error('useCosmo must be used within CosmoProvider');
  }
  return ctx;
}
