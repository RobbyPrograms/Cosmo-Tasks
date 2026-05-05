-- Cosmo — run this in Supabase SQL Editor (Dashboard → SQL → New query).
-- Creates tables, RLS, signup trigger, and atomic mission completion.
--
-- If `execute procedure` errors on your Postgres version, try:
--   execute function public.handle_new_user();

-- ---------- helpers ----------
create or replace function public.planet_name_for_rank(r integer)
returns text
language sql
immutable
as $$
  select case
    when r <= 1 then 'Mercury'
    when r = 2 then 'Venus'
    when r = 3 then 'Earth'
    when r = 4 then 'Mars'
    when r = 5 then 'Jupiter'
    else 'Saturn and beyond'
  end;
$$;

-- ---------- tables ----------
create table if not exists public.astronauts (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  callsign text not null default 'Cadet',
  fuel_total integer not null default 0,
  rank integer not null default 1,
  streak_days integer not null default 0,
  last_active_date date,
  home_planet text not null default 'Mercury'
);

create table if not exists public.missions (
  id uuid primary key default gen_random_uuid(),
  astronaut_id uuid not null references public.astronauts (id) on delete cascade,
  title text not null,
  category text not null,
  difficulty text not null,
  fuel_reward integer not null,
  due_date date not null,
  due_time time,
  calendar_event_id text,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists missions_astronaut_due_idx
  on public.missions (astronaut_id, due_date);

create table if not exists public.patches (
  id uuid primary key default gen_random_uuid(),
  astronaut_id uuid not null references public.astronauts (id) on delete cascade,
  patch_type text not null,
  label text not null,
  earned_at timestamptz not null default now(),
  planet_unlocked text,
  unique (astronaut_id, patch_type)
);

-- ---------- RLS ----------
alter table public.astronauts enable row level security;
alter table public.missions enable row level security;
alter table public.patches enable row level security;

drop policy if exists "astronauts_own" on public.astronauts;
create policy "astronauts_own"
  on public.astronauts
  for all
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

drop policy if exists "missions_own" on public.missions;
create policy "missions_own"
  on public.missions
  for all
  using (astronaut_id = (select auth.uid()))
  with check (astronaut_id = (select auth.uid()));

drop policy if exists "patches_own" on public.patches;
create policy "patches_own"
  on public.patches
  for all
  using (astronaut_id = (select auth.uid()))
  with check (astronaut_id = (select auth.uid()));

-- ---------- new user → astronaut row ----------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.astronauts (id, email, callsign)
  values (
    new.id,
    new.email,
    coalesce(nullif(split_part(new.email, '@', 1), ''), 'Cadet')
  )
  on conflict (id) do nothing;
  return NEW;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute procedure public.handle_new_user();

-- ---------- complete mission (atomic fuel + streak + mission row) ----------
create or replace function public.complete_mission(p_mission_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  m public.missions%rowtype;
  a public.astronauts%rowtype;
  new_fuel int;
  old_rank int;
  new_rank int;
  today date := (timezone('utc', now()))::date;
  last_active date;
  new_streak int;
  cur_fuel int;
  cur_rank int;
begin
  if uid is null then
    return jsonb_build_object('ok', false, 'error', 'not_authenticated');
  end if;

  select * into m
  from public.missions
  where id = p_mission_id and astronaut_id = uid
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'mission_not_found');
  end if;

  if m.completed_at is not null then
    select fuel_total, rank into cur_fuel, cur_rank from public.astronauts where id = uid;
    return jsonb_build_object(
      'ok', true,
      'already', true,
      'fuel_total', cur_fuel,
      'old_rank', cur_rank,
      'new_rank', cur_rank,
      'streak_days', (select streak_days from public.astronauts where id = uid)
    );
  end if;

  select * into a from public.astronauts where id = uid for update;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'no_astronaut');
  end if;

  old_rank := a.rank;
  new_fuel := a.fuel_total + m.fuel_reward;
  new_rank := (new_fuel / 500) + 1;
  last_active := a.last_active_date;

  if last_active is null then
    new_streak := 1;
  elsif last_active = today then
    new_streak := a.streak_days;
  elsif last_active = (today - 1) then
    new_streak := a.streak_days + 1;
  else
    new_streak := 1;
  end if;

  update public.missions
  set completed_at = timezone('utc', now())
  where id = p_mission_id;

  update public.astronauts
  set
    fuel_total = new_fuel,
    rank = new_rank,
    home_planet = public.planet_name_for_rank(new_rank),
    streak_days = new_streak,
    last_active_date = today
  where id = uid
  returning * into a;

  return jsonb_build_object(
    'ok', true,
    'already', false,
    'fuel_total', a.fuel_total,
    'old_rank', old_rank,
    'new_rank', a.rank,
    'streak_days', a.streak_days,
    'home_planet', a.home_planet
  );
end;
$$;

revoke all on function public.complete_mission(uuid) from public;
grant execute on function public.complete_mission(uuid) to authenticated;

-- Optional: backfill astronauts for existing auth users (run once after schema if you already have users)
-- insert into public.astronauts (id, email, callsign)
-- select id, email, coalesce(nullif(split_part(email, '@', 1), ''), 'Cadet') from auth.users
-- on conflict (id) do nothing;
