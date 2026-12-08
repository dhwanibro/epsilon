-- =====================================================================
-- EPSILON — clean schema (v2)
-- Paste the whole file into Supabase → SQL Editor → New query → Run.
-- Safe to run more than once. Does NOT touch or delete the old v1 tables
-- (workout_logs, exercise_sets, scheduled_workouts, …) — drop those later
-- yourself once you're happy.
--
-- Every table has Row Level Security: a signed-in user can only ever see
-- and change their own rows. The browser uses the public anon key, so
-- these policies are what keep friends' data separate.
-- =====================================================================

-- ---------- profiles (one row per user; exists from v1, extended) ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.profiles
  add column if not exists name text,
  add column if not exists sex text,                      -- 'female' | 'male' | 'other'
  add column if not exists birth_year int,
  add column if not exists resting_kcal int,               -- optional: your resting burn (e.g. from a watch); replaces the BMR formula
  add column if not exists height_cm numeric(5,1),
  add column if not exists activity_level text default 'moderate', -- sedentary|light|moderate|high|very_high
  add column if not exists goal text default 'cut',       -- cut | maintain | gain
  add column if not exists deficit_kcal int default 400,  -- used when goal = cut (surplus when gain)
  add column if not exists kcal_target int,               -- null = auto-calculated
  add column if not exists protein_target int,
  add column if not exists carbs_target int,
  add column if not exists fat_target int,
  add column if not exists track_cycle boolean default false,
  add column if not exists cycle_length int default 28,
  add column if not exists period_length int default 5,
  add column if not exists v2_onboarded boolean default false,
  add column if not exists dynamic_targets boolean default true,  -- target moves with steps & sessions
  add column if not exists activity_factor numeric(3,2),           -- how much exercise burn to count (null = 0.85)
  add column if not exists auto_calibrate boolean default true;   -- calibrate maintenance to your weight trend

alter table public.profiles enable row level security;
drop policy if exists "profiles_own" on public.profiles;
create policy "profiles_own" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

-- Auto-create an empty profile row when someone signs up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', ''))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- split days (your training templates) ----------
-- exercises: [{ name, sets, rep_min, rep_max, increment, kind: 'weighted'|'bodyweight'|'assisted',
--               start_weight, alt: "Cable kickbacks" }]
create table if not exists public.split_days (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  position int not null default 0,
  color text default 'violet',
  exercises jsonb not null default '[]',
  archived boolean not null default false,
  created_at timestamptz default now()
);

-- ---------- workouts (one row per session: lift, run, squash, …) ----------
create table if not exists public.workouts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  date date not null,
  kind text not null default 'lift',        -- lift | run | squash | walk | ride | other
  title text not null,
  split_day_id uuid references public.split_days(id) on delete set null,
  duration_min numeric(6,1),
  distance_km numeric(7,2),
  kcal int,
  avg_hr int,
  rpe smallint check (rpe between 1 and 10),
  notes text,
  source text not null default 'manual',    -- manual | strava_csv
  external_id text,                          -- Strava activity id (dedupe on re-import)
  finished boolean not null default true,
  created_at timestamptz default now()
);
-- plain (non-partial) unique index so upsert(onConflict) works; NULLs never collide
create unique index if not exists workouts_user_external_uq
  on public.workouts (user_id, external_id);
create index if not exists workouts_user_date on public.workouts (user_id, date desc);

-- ---------- sets ----------
create table if not exists public.lift_sets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  workout_id uuid not null references public.workouts(id) on delete cascade,
  date date not null,
  exercise text not null,
  set_no smallint not null,
  weight numeric(6,2) not null default 0,   -- kg (for 'assisted' = assistance kg)
  reps smallint not null,
  rir smallint,                              -- reps in reserve (optional)
  created_at timestamptz default now()
);
create index if not exists lift_sets_user_ex on public.lift_sets (user_id, exercise, date desc);
create index if not exists lift_sets_workout on public.lift_sets (workout_id);

-- ---------- food ----------
-- items: [{ name, qty, kcal, protein, carbs, fat }]
create table if not exists public.food_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  date date not null,
  label text,                                -- e.g. "Breakfast" or saved-meal name
  raw_text text,                             -- what you typed
  items jsonb not null default '[]',
  kcal int not null default 0,
  protein numeric(6,1) not null default 0,
  carbs numeric(6,1) not null default 0,
  fat numeric(6,1) not null default 0,
  created_at timestamptz default now()
);
create index if not exists food_user_date on public.food_entries (user_id, date);

create table if not exists public.saved_meals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  items jsonb not null default '[]',
  kcal int not null default 0,
  protein numeric(6,1) not null default 0,
  carbs numeric(6,1) not null default 0,
  fat numeric(6,1) not null default 0,
  uses int not null default 0,
  created_at timestamptz default now()
);

-- ---------- body weight ----------
create table if not exists public.weigh_ins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  date date not null,
  weight_kg numeric(5,2) not null,
  created_at timestamptz default now(),
  unique (user_id, date)
);

-- ---------- cycle ----------
create table if not exists public.periods (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  start_date date not null,
  end_date date,
  created_at timestamptz default now(),
  unique (user_id, start_date)
);

-- ---------- daily stats (steps, day note) ----------
create table if not exists public.day_stats (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  date date not null,
  steps int,
  note text,
  created_at timestamptz default now(),
  unique (user_id, date)
);

-- ---------- check-ins (v2.2) ----------
alter table public.workouts  add column if not exists feel smallint check (feel between 1 and 5);    -- how the session felt
alter table public.day_stats add column if not exists sleep_h numeric(3,1);                          -- sleep the night before
alter table public.day_stats add column if not exists energy smallint check (energy between 1 and 5); -- morning energy

-- ---------- phases (cut / maintenance / build) with a stepped calorie taper ----------
create table if not exists public.phases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind text not null check (kind in ('cut','maintain','gain')),
  start_date date not null,
  end_date date,
  kcal_start int,
  kcal_end int,
  step_weeks smallint default 2,
  notes text,
  created_at timestamptz default now()
);

-- ---------- RLS for every user-owned table ----------
do $$
declare t text;
begin
  foreach t in array array['split_days','workouts','lift_sets','food_entries','saved_meals','weigh_ins','periods','day_stats','phases']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "%s_own" on public.%I', t, t);
    execute format('create policy "%s_own" on public.%I for all using (auth.uid() = user_id) with check (auth.uid() = user_id)', t, t);
  end loop;
end $$;

-- Make the API pick up new columns immediately (fixes "could not find … in the schema cache")
notify pgrst, 'reload schema';
