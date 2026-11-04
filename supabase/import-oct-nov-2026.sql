-- =====================================================================
-- EPSILON: import Venz's log, 4 Oct to 3 Nov 2026
-- 1. Run supabase/schema.sql first (once).
-- 2. Put YOUR app login email on the my_email line, then Run this whole file.
-- Safe to re-run: it replaces only what it imported last time.
-- =====================================================================
-- Make sure the steps table exists (same as in schema.sql), so this file works on its own
create table if not exists public.day_stats (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  date date not null,
  steps int,
  note text,
  created_at timestamptz default now(),
  unique (user_id, date)
);
alter table public.day_stats enable row level security;
drop policy if exists "day_stats_own" on public.day_stats;
create policy "day_stats_own" on public.day_stats for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

do $$
declare
  my_email text := 'YOUR-LOGIN-EMAIL@example.com';   -- <<< change this
  uid uuid;
begin
  select id into uid from auth.users where lower(email) = lower(my_email);
  if uid is null then
    raise exception 'No Epsilon account with email %. Sign up in the app first, then re-run.', my_email;
  end if;

  -- clear a previous run of this import
  delete from public.food_entries where user_id = uid and raw_text like '[import oct-2026]%';
  delete from public.workouts where user_id = uid and external_id like 'import:2026:%';
  delete from public.day_stats where user_id = uid and note like '[import]%';
  insert into public.food_entries (user_id, date, label, raw_text, items, kcal, protein, carbs, fat) values
    (uid, '2026-10-04', 'Day total', '[import oct-2026] daily summary', jsonb_build_array(jsonb_build_object('name', 'Day total', 'qty', 'whole day', 'kcal', 850, 'protein', 71, 'carbs', 57, 'fat', 38)), 850, 71, 57, 38),
    (uid, '2026-10-05', 'Day total', '[import oct-2026] daily summary', jsonb_build_array(jsonb_build_object('name', 'Day total', 'qty', 'whole day', 'kcal', 2000, 'protein', 136, 'carbs', 233, 'fat', 60)), 2000, 136, 233, 60),
    (uid, '2026-10-06', 'Day total', '[import oct-2026] daily summary', jsonb_build_array(jsonb_build_object('name', 'Day total', 'qty', 'whole day', 'kcal', 1900, 'protein', 128, 'carbs', 200, 'fat', 63)), 1900, 128, 200, 63),
    (uid, '2026-10-07', 'Day total', '[import oct-2026] daily summary', jsonb_build_array(jsonb_build_object('name', 'Day total', 'qty', 'whole day', 'kcal', 1700, 'protein', 115, 'carbs', 229, 'fat', 40)), 1700, 115, 229, 40),
    (uid, '2026-10-08', 'Day total', '[import oct-2026] daily summary', jsonb_build_array(jsonb_build_object('name', 'Day total', 'qty', 'whole day', 'kcal', 1500, 'protein', 95, 'carbs', 171, 'fat', 46)), 1500, 95, 171, 46),
    (uid, '2026-10-09', 'Day total', '[import oct-2026] daily summary', jsonb_build_array(jsonb_build_object('name', 'Day total', 'qty', 'whole day', 'kcal', 3000, 'protein', 158, 'carbs', 300, 'fat', 90)), 3000, 158, 300, 90),
    (uid, '2026-10-10', 'Day total', '[import oct-2026] daily summary', jsonb_build_array(jsonb_build_object('name', 'Day total', 'qty', 'whole day', 'kcal', 1000, 'protein', 110, 'carbs', 160, 'fat', 17)), 1000, 110, 160, 17),
    (uid, '2026-10-11', 'Day total', '[import oct-2026] daily summary', jsonb_build_array(jsonb_build_object('name', 'Day total', 'qty', 'whole day', 'kcal', 2200, 'protein', 100, 'carbs', 237, 'fat', 97)), 2200, 100, 237, 97),
    (uid, '2026-10-12', 'Day total', '[import oct-2026] daily summary', jsonb_build_array(jsonb_build_object('name', 'Day total', 'qty', 'whole day', 'kcal', 1800, 'protein', 134, 'carbs', 188, 'fat', 63)), 1800, 134, 188, 63),
    (uid, '2026-10-13', 'Day total', '[import oct-2026] daily summary', jsonb_build_array(jsonb_build_object('name', 'Day total', 'qty', 'whole day', 'kcal', 1600, 'protein', 116, 'carbs', 186, 'fat', 50)), 1600, 116, 186, 50),
    (uid, '2026-10-14', 'Day total', '[import oct-2026] daily summary', jsonb_build_array(jsonb_build_object('name', 'Day total', 'qty', 'whole day', 'kcal', 1800, 'protein', 120, 'carbs', 210, 'fat', 52)), 1800, 120, 210, 52),
    (uid, '2026-10-15', 'Day total (estimate)', '[import oct-2026] Fat estimated', jsonb_build_array(jsonb_build_object('name', 'Day total (estimate)', 'qty', 'whole day', 'kcal', 2200, 'protein', 0, 'carbs', 0, 'fat', 150)), 2200, 0, 0, 150),
    (uid, '2026-10-16', 'Day total', '[import oct-2026] daily summary', jsonb_build_array(jsonb_build_object('name', 'Day total', 'qty', 'whole day', 'kcal', 2000, 'protein', 105, 'carbs', 273, 'fat', 61)), 2000, 105, 273, 61),
    (uid, '2026-10-17', 'Day total (estimate)', '[import oct-2026] Carbs estimated', jsonb_build_array(jsonb_build_object('name', 'Day total (estimate)', 'qty', 'whole day', 'kcal', 1500, 'protein', 86, 'carbs', 180, 'fat', 0)), 1500, 86, 180, 0),
    (uid, '2026-10-18', 'Day total', '[import oct-2026] daily summary', jsonb_build_array(jsonb_build_object('name', 'Day total', 'qty', 'whole day', 'kcal', 1800, 'protein', 110, 'carbs', 171, 'fat', 62)), 1800, 110, 171, 62),
    (uid, '2026-10-19', 'Day total', '[import oct-2026] daily summary', jsonb_build_array(jsonb_build_object('name', 'Day total', 'qty', 'whole day', 'kcal', 2000, 'protein', 133, 'carbs', 214, 'fat', 63)), 2000, 133, 214, 63),
    (uid, '2026-10-20', 'Day total', '[import oct-2026] Rest day', jsonb_build_array(jsonb_build_object('name', 'Day total', 'qty', 'whole day', 'kcal', 1600, 'protein', 0, 'carbs', 0, 'fat', 0)), 1600, 0, 0, 0),
    (uid, '2026-10-21', 'Day total', '[import oct-2026] daily summary', jsonb_build_array(jsonb_build_object('name', 'Day total', 'qty', 'whole day', 'kcal', 1600, 'protein', 0, 'carbs', 0, 'fat', 0)), 1600, 0, 0, 0),
    (uid, '2026-10-22', 'Day total', '[import oct-2026] daily summary', jsonb_build_array(jsonb_build_object('name', 'Day total', 'qty', 'whole day', 'kcal', 1400, 'protein', 0, 'carbs', 0, 'fat', 0)), 1400, 0, 0, 0),
    (uid, '2026-10-23', 'Day total', '[import oct-2026] daily summary', jsonb_build_array(jsonb_build_object('name', 'Day total', 'qty', 'whole day', 'kcal', 2600, 'protein', 0, 'carbs', 0, 'fat', 0)), 2600, 0, 0, 0),
    (uid, '2026-10-24', 'Day total', '[import oct-2026] daily summary', jsonb_build_array(jsonb_build_object('name', 'Day total', 'qty', 'whole day', 'kcal', 2200, 'protein', 0, 'carbs', 0, 'fat', 0)), 2200, 0, 0, 0),
    (uid, '2026-10-25', 'Day total', '[import oct-2026] daily summary', jsonb_build_array(jsonb_build_object('name', 'Day total', 'qty', 'whole day', 'kcal', 1694, 'protein', 112.8, 'carbs', 201, 'fat', 57.6)), 1694, 112.8, 201, 57.6),
    (uid, '2026-10-26', 'Day total (estimate)', '[import oct-2026] Calories estimated', jsonb_build_array(jsonb_build_object('name', 'Day total (estimate)', 'qty', 'whole day', 'kcal', 1544, 'protein', 118, 'carbs', 181, 'fat', 38)), 1544, 118, 181, 38),
    (uid, '2026-10-27', 'Day total', '[import oct-2026] daily summary', jsonb_build_array(jsonb_build_object('name', 'Day total', 'qty', 'whole day', 'kcal', 1800, 'protein', 0, 'carbs', 0, 'fat', 0)), 1800, 0, 0, 0),
    (uid, '2026-10-28', 'Day total (estimate)', '[import oct-2026] Calories estimated', jsonb_build_array(jsonb_build_object('name', 'Day total (estimate)', 'qty', 'whole day', 'kcal', 2080, 'protein', 122, 'carbs', 285, 'fat', 57.5)), 2080, 122, 285, 57.5),
    (uid, '2026-10-29', 'Day total (estimate)', '[import oct-2026] All values estimated', jsonb_build_array(jsonb_build_object('name', 'Day total (estimate)', 'qty', 'whole day', 'kcal', 3175, 'protein', 122.6, 'carbs', 444.3, 'fat', 103.9)), 3175, 122.6, 444.3, 103.9),
    (uid, '2026-11-01', 'Day total (estimate)', '[import oct-2026] Rest day; logged as 1,770–2,000 kcal', jsonb_build_array(jsonb_build_object('name', 'Day total (estimate)', 'qty', 'whole day', 'kcal', 1800, 'protein', 76, 'carbs', 236, 'fat', 61)), 1800, 76, 236, 61),
    (uid, '2026-11-02', 'Day total', '[import oct-2026] Period day 2', jsonb_build_array(jsonb_build_object('name', 'Day total', 'qty', 'whole day', 'kcal', 2000, 'protein', 109, 'carbs', 256, 'fat', 43)), 2000, 109, 256, 43),
    (uid, '2026-11-03', 'Day total', '[import oct-2026] daily summary', jsonb_build_array(jsonb_build_object('name', 'Day total', 'qty', 'whole day', 'kcal', 1739, 'protein', 84, 'carbs', 296, 'fat', 33)), 1739, 84, 296, 33);

  insert into public.workouts (user_id, date, kind, title, split_day_id, distance_km, duration_min, source, external_id, finished) values
    (uid, '2026-10-05', 'lift', 'Push', (select id from public.split_days where user_id = uid and name = 'Push Day' and not archived limit 1), null, null, 'manual', 'import:2026:2026-10-05:0', true),
    (uid, '2026-10-06', 'lift', 'Glutes', (select id from public.split_days where user_id = uid and name = 'Leg Day 1' and not archived limit 1), null, null, 'manual', 'import:2026:2026-10-06:0', true),
    (uid, '2026-10-07', 'run', '5 km run', null, 5, null, 'manual', 'import:2026:2026-10-07:0', true),
    (uid, '2026-10-08', 'squash', 'Squash', null, null, null, 'manual', 'import:2026:2026-10-08:0', true),
    (uid, '2026-10-08', 'lift', 'Pull', (select id from public.split_days where user_id = uid and name = 'Pull Day' and not archived limit 1), null, null, 'manual', 'import:2026:2026-10-08:1', true),
    (uid, '2026-10-09', 'lift', 'Legs', null, null, null, 'manual', 'import:2026:2026-10-09:0', true),
    (uid, '2026-10-09', 'run', '3 km run', null, 3, null, 'manual', 'import:2026:2026-10-09:1', true),
    (uid, '2026-10-10', 'run', '10 km run', null, 10, null, 'manual', 'import:2026:2026-10-10:0', true),
    (uid, '2026-10-11', 'run', '5 km run', null, 5, null, 'manual', 'import:2026:2026-10-11:0', true),
    (uid, '2026-10-11', 'lift', 'Push', (select id from public.split_days where user_id = uid and name = 'Push Day' and not archived limit 1), null, null, 'manual', 'import:2026:2026-10-11:1', true),
    (uid, '2026-10-12', 'lift', 'Legs', null, null, null, 'manual', 'import:2026:2026-10-12:0', true),
    (uid, '2026-10-12', 'squash', 'Squash', null, null, null, 'manual', 'import:2026:2026-10-12:1', true),
    (uid, '2026-10-13', 'squash', 'Squash', null, null, null, 'manual', 'import:2026:2026-10-13:0', true),
    (uid, '2026-10-14', 'run', '6 km run', null, 6, null, 'manual', 'import:2026:2026-10-14:0', true),
    (uid, '2026-10-14', 'lift', 'Pull', (select id from public.split_days where user_id = uid and name = 'Pull Day' and not archived limit 1), null, null, 'manual', 'import:2026:2026-10-14:1', true),
    (uid, '2026-10-15', 'squash', 'Squash', null, null, null, 'manual', 'import:2026:2026-10-15:0', true),
    (uid, '2026-10-15', 'lift', 'Legs', null, null, null, 'manual', 'import:2026:2026-10-15:1', true),
    (uid, '2026-10-16', 'squash', 'Squash', null, null, null, 'manual', 'import:2026:2026-10-16:0', true),
    (uid, '2026-10-16', 'run', '1 km run', null, 1, null, 'manual', 'import:2026:2026-10-16:1', true),
    (uid, '2026-10-17', 'squash', 'Squash', null, null, null, 'manual', 'import:2026:2026-10-17:0', true),
    (uid, '2026-10-18', 'lift', 'Legs', null, null, null, 'manual', 'import:2026:2026-10-18:0', true),
    (uid, '2026-10-19', 'lift', 'Push', (select id from public.split_days where user_id = uid and name = 'Push Day' and not archived limit 1), null, null, 'manual', 'import:2026:2026-10-19:0', true),
    (uid, '2026-10-21', 'squash', 'Squash', null, null, null, 'manual', 'import:2026:2026-10-21:0', true),
    (uid, '2026-10-21', 'lift', 'Abs', null, null, null, 'manual', 'import:2026:2026-10-21:1', true),
    (uid, '2026-10-22', 'run', '5 km run', null, 5, null, 'manual', 'import:2026:2026-10-22:0', true),
    (uid, '2026-10-22', 'lift', 'Legs', null, null, null, 'manual', 'import:2026:2026-10-22:1', true),
    (uid, '2026-10-23', 'lift', 'Pull', (select id from public.split_days where user_id = uid and name = 'Pull Day' and not archived limit 1), null, null, 'manual', 'import:2026:2026-10-23:0', true),
    (uid, '2026-10-23', 'squash', 'Squash (2 hours)', null, null, 120, 'manual', 'import:2026:2026-10-23:1', true),
    (uid, '2026-10-24', 'run', '5 km run', null, 5, null, 'manual', 'import:2026:2026-10-24:0', true),
    (uid, '2026-10-24', 'lift', 'Legs', null, null, null, 'manual', 'import:2026:2026-10-24:1', true),
    (uid, '2026-10-25', 'run', '15 km run', null, 15, null, 'manual', 'import:2026:2026-10-25:0', true),
    (uid, '2026-10-26', 'squash', 'Squash', null, null, null, 'manual', 'import:2026:2026-10-26:0', true),
    (uid, '2026-10-26', 'lift', 'Push', (select id from public.split_days where user_id = uid and name = 'Push Day' and not archived limit 1), null, null, 'manual', 'import:2026:2026-10-26:1', true),
    (uid, '2026-10-27', 'run', '3 km run', null, 3, null, 'manual', 'import:2026:2026-10-27:0', true),
    (uid, '2026-10-27', 'lift', 'Legs', null, null, null, 'manual', 'import:2026:2026-10-27:1', true),
    (uid, '2026-10-28', 'squash', 'Light squash', null, null, null, 'manual', 'import:2026:2026-10-28:0', true),
    (uid, '2026-10-28', 'lift', 'Light pull', (select id from public.split_days where user_id = uid and name = 'Pull Day' and not archived limit 1), null, null, 'manual', 'import:2026:2026-10-28:1', true),
    (uid, '2026-10-29', 'other', 'HYROX simulation', null, null, null, 'manual', 'import:2026:2026-10-29:0', true),
    (uid, '2026-10-29', 'squash', 'Squash (2 backcourt games)', null, null, null, 'manual', 'import:2026:2026-10-29:1', true),
    (uid, '2026-10-30', 'squash', 'Squash', null, null, null, 'manual', 'import:2026:2026-10-30:0', true),
    (uid, '2026-11-02', 'lift', 'Upper body (tried, period day 2)', null, null, null, 'manual', 'import:2026:2026-11-02:0', true),
    (uid, '2026-11-03', 'run', '21 km run', null, 21, null, 'manual', 'import:2026:2026-11-03:0', true)
  on conflict (user_id, external_id) do nothing;

  insert into public.day_stats (user_id, date, steps, note) values
    (uid, '2026-10-04', 15000, '[import]'),
    (uid, '2026-10-05', 15000, '[import]'),
    (uid, '2026-10-06', 12000, '[import]'),
    (uid, '2026-10-07', 14000, '[import]'),
    (uid, '2026-10-08', 16000, '[import]'),
    (uid, '2026-10-09', 10000, '[import]'),
    (uid, '2026-10-10', 30000, '[import]'),
    (uid, '2026-10-11', 20000, '[import]'),
    (uid, '2026-10-12', 16000, '[import]'),
    (uid, '2026-10-13', 11000, '[import]'),
    (uid, '2026-10-14', 20000, '[import]'),
    (uid, '2026-10-15', 16000, '[import] Fat estimated'),
    (uid, '2026-10-16', 25000, '[import]'),
    (uid, '2026-10-17', 15000, '[import] Carbs estimated'),
    (uid, '2026-10-18', 15000, '[import]'),
    (uid, '2026-10-19', 20000, '[import]'),
    (uid, '2026-10-20', 15000, '[import] Rest day'),
    (uid, '2026-10-21', 20000, '[import]'),
    (uid, '2026-10-22', 20000, '[import]'),
    (uid, '2026-10-23', 15000, '[import]'),
    (uid, '2026-10-24', 20000, '[import]'),
    (uid, '2026-10-25', 30000, '[import]'),
    (uid, '2026-10-26', null, '[import] Calories estimated'),
    (uid, '2026-10-27', 20000, '[import]'),
    (uid, '2026-10-28', 20000, '[import] Calories estimated'),
    (uid, '2026-10-29', 25000, '[import] All values estimated'),
    (uid, '2026-10-30', 20000, '[import] Food not logged (roughly maintenance)'),
    (uid, '2026-10-31', null, '[import] Food not logged (500–1000 kcal surplus, drinks), no workout'),
    (uid, '2026-11-01', null, '[import] Rest day; logged as 1,770–2,000 kcal'),
    (uid, '2026-11-02', null, '[import] Period day 2'),
    (uid, '2026-11-03', 35000, '[import]')
  on conflict (user_id, date) do update set steps = coalesce(excluded.steps, public.day_stats.steps), note = excluded.note;

  -- period started 1 Nov (2 Nov was day 2); make sure cycle sync is on
  insert into public.periods (user_id, start_date) values (uid, '2026-11-01') on conflict (user_id, start_date) do nothing;
  update public.profiles set track_cycle = true where id = uid;

  raise notice 'Imported 29 food days, 42 sessions, 31 step/note days';
end $$;
