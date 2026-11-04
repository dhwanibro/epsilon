-- ============================================================
-- WORKOUT LOGGER — fresh schema, paste into Supabase SQL editor
-- (Settings → SQL editor → New query → paste → Run)
-- ============================================================

-- One row per completed workout session
create table if not exists workout_logs (
  id            uuid primary key default gen_random_uuid(),
  user_id       text not null default 'dev-user',
  workout_name  text not null,
  workout_type  text,
  workout_date  date not null default current_date,
  energy        smallint check (energy between 1 and 5),
  mood          smallint check (mood between 1 and 5),
  notes         text,
  completed_at  timestamptz not null default now()
);

-- One row per set logged inside a session
create table if not exists exercise_sets (
  id            uuid primary key default gen_random_uuid(),
  log_id        uuid not null references workout_logs(id) on delete cascade,
  exercise_name text not null,
  set_number    smallint not null,
  reps          smallint,
  weight_kg     numeric(7,2),
  duration_text text,
  distance_text text,
  skipped       boolean not null default false,
  logged_at     timestamptz not null default now()
);

-- Index for fast per-exercise history lookup
create index if not exists idx_exercise_sets_name
  on exercise_sets (exercise_name, log_id);

create index if not exists idx_workout_logs_user_date
  on workout_logs (user_id, workout_date desc);

-- Disable RLS for personal use (re-enable + add policies when you add real auth)
alter table workout_logs    disable row level security;
alter table exercise_sets   disable row level security;
