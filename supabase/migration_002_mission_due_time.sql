-- Run in Supabase SQL Editor if missions table already exists without these columns.
alter table public.missions add column if not exists due_time time;
alter table public.missions add column if not exists calendar_event_id text;
