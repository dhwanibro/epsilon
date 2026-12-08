# Epsilon — handoff for Claude Code

Personal fitness app for Venz (and a few friends). Tracks lifts with progressive overload, runs/squash,
food macros, steps, weight, menstrual cycle, and cut/maintenance phases, with calorie targets that adapt.
Primary user is the owner; it must still work for any signed-up user (everything is scoped per user).

## How the owner wants changes made
- Keep the current UI and look ("Ballet": pink → plum, editorial serif). Don't redesign unless asked.
- No emojis in the UI. Short labels and little text. Don't clutter screens; prefer one clear number over several.
- Before calling anything done: `npm run lint && npm test && npm run build`, then check the UI in demo mode (below).
- Schema changes go in `supabase/schema.sql` (idempotent: `create table if not exists`, `add column if not exists`,
  `drop policy if exists`…) and the owner re-runs the whole file in Supabase → SQL Editor. Keep the
  `notify pgrst, 'reload schema';` line at the end. Tell her when she needs to re-run it.

## Stack
- React 19 + Vite 7 + Tailwind 3, recharts (Progress tab is lazy-loaded), lucide-react icons,
  fonts Fraunces (serif headings) + DM Sans via @fontsource. Capacitor wrappers in `ios/`, `android/`.
- Supabase: Postgres + Auth (email/password), Row Level Security `user_id = auth.uid()` on every table.
- Vercel: static app + one serverless function `api/ai.js` (Google Gemini, free tier).
  `vercel.json` rewrites all non-/api paths to index.html. In dev, vite.config.js middleware serves /api.
- `legacy/` is the old app. Ignore it.

## Environment (.env / Vercel env vars) — see .env.example
- `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`
- `GEMINI_API_KEY` (server only). Optional `GEMINI_MODEL`; otherwise `api/_lib/gemini.js` picks the best
  available flash model via ListModels (Google renames models; this avoids 404s).
- `VITE_DEMO=true` runs fully offline with a localStorage backend (key `peak-demo-db`, user `demo-user`).
  The value must be exactly `true`.

## Run / test
```
npm install
npm run dev                       # real Supabase from .env
VITE_DEMO=true npx vite           # offline demo
npm run lint && npm test && npm run build
```
Tests are plain Node scripts in `tests/` (each prints `X OK`); they run with TZ=Asia/Kolkata.
`tests/seed.mjs` exports `seed()`, realistic demo data (lifts, runs, food, weigh-ins, periods, a cut phase).
Load it into demo mode for UI checks, e.g. with Playwright `addInitScript` writing
`localStorage['peak-demo-db']`. `tests/ui.mjs` is a screenshot helper.

## Layout
```
src/main.jsx, App.jsx    shell: 6-slot bottom nav with a center "+" (log from anywhere), sheet router
src/context.jsx          SessionProvider (auth) + AppProvider: loads profile + data bundle, computes
                         calibration, typicalBurn, tgtFor(date) / tgt (today's targets), phases, phaseToday,
                         saveProfile (drops columns the DB doesn't have yet and says to re-run schema.sql)
src/lib/
  supabase.js            client; DEMO flag
  db.js                  `db` = remote (Supabase, paged) or local (localStorage). list/insert/update/upsert/remove
  store.js               useData(key, loader) cache + invalidate(prefix) / clearCache
  queries.js             loadBundle() (last 120 days: splits, workouts, sets, food, weighIns, periods, meals,
                         days, phases), loadRange, loadExercise, refreshAll, callAi
  periods.js             logPeriodStart (moves a nearby start instead of duplicating), periodFor, logPeriodEnd
  dates.js               today(), addDays, fmt (local dates as YYYY-MM-DD strings)
src/engines/             pure logic, unit tested, no React
  progression.js         double progression (reps up within range → load up)
  library.js             exercise LIBRARY, muscle GROUPS, groupOf, sessionName, exerciseCatalog
  strength.js            musclesOf, weekly sets per muscle vs targets, lift trends, strengthReport
  running.js             Daniels VDOT, race predictions, training paces
  body.js                BMR (Mifflin, or profiles.resting_kcal if set, e.g. from her watch), weight trend (EWMA), weeklyRate, measuredEnergy (TDEE from intake
                         vs weight change, with confidence)
  energy.js              dayTarget: BMR×1.2 + steps outside sessions + session METs (lift 3.5, squash 7.3)
                         × activity factor (default 0.85) × calibration scale − deficit, floored at BMR.
                         withPhase() applies the active phase. An active phase overrides Settings (goal,
                         deficit, fixed kcal, flat targets). A cut = that week's planned number with an OK range
                         (−300/+200, low never under BMR). Days 250+ kcal above usual burn (long runs) add 60% of
                         the extra as fuel (cap 700). onPlan() in Phase.jsx uses the range
  phases.js              PHASES (cut berry #8e4a6b, maintenance gold #c98a2e, build teal #1f9688), phaseAt
                         (most specific wins, e.g. a maintenance week inside a cut), baseKcal (stepped taper),
                         planWeeks, suggestCut (start maint−350 → end maint−600, floor BMR+100)
  cycle.js               cycle phase from periods; coach.js readiness/freshness/energyWeek;
  insights.js            dailyTotals, buildContext; patterns.js "what's working" (≥4 sessions each side);
  macroParse.js          parses macros pasted from ChatGPT; stravaCsv.js Strava CSV import; defaults.js
src/views/
  Today.jsx              home: PhaseCard, morning check (sleep/energy), resume session, readiness,
                         totals + Log food, steps/maintenance/weight tiles, EnergyWeek, AI coach
  Phase.jsx              PhaseCard (week X of Y, kcal left, days on plan, streak, last-7-days dots) and
                         PhaseSheet (planned phases, maintenance-week picker, new phase with taper preview,
                         dedupe). Saving over an overlapping phase of the same kind updates it, never adds one
  Log.jsx                LogSheet tabs: Food (macro paste + quick-add saved meals), Workout, Steps, Weight, Period
  Train.jsx              "Build a session" (pick exercises by muscle group) and "Your days" (split days)
  Session.jsx            live set logging with suggestions; can be backdated; FinishSheet with effort/feel check-in
  Calendar.jsx           month grid: workouts, steps, kcal vs target, phase color bands, period; list view
  Sheets.jsx             DaySheet (tap a calendar day: totals, maintenance breakdown, add/backdate things,
                         period row), CardioSheet, WeightSheet, PeriodSheet
  Progress.jsx           tabs Running / Strength / Body / What works
  Settings.jsx           profile, targets (adaptive vs fixed), activity factor, auto-calibrate; exports DayEditor
  Food.jsx, Auth.jsx (keep the original login design, ε logo), Onboarding.jsx
src/components/ui.jsx    Button, Sheet, NumInput (selects on focus), toast, cx…; CheckIn.jsx
api/ai.js                POST /api/ai: verifies the Supabase JWT (requireUser), calls Gemini
supabase/schema.sql      all tables + RLS; import-oct-nov-2026.sql is a one-off data import
```

## Data model (Supabase, all rows have user_id)
profiles (goal, sex, birth year, height, kcal/macro targets, dynamic_targets, activity_factor,
auto_calibrate, track_cycle, resting_kcal…), split_days, workouts (date, kind lift/run/squash…, finished, feel, rpe,
distance/duration, external_id unique for imports), lift_sets, food_entries, saved_meals, weigh_ins,
periods (unique user_id+start_date), day_stats (steps, sleep_h, energy per date),
phases (kind cut/maintain/gain, start_date, end_date, kcal_start, kcal_end, step_weeks).

## Things that broke before (don't reintroduce)
- Double-counting steps that happened during runs/sessions inflated maintenance. Steps inside sessions are subtracted.
- Calibration must exclude today and blend by confidence (scale clamped 0.75–1.15) so it adapts gradually.
- A newly added profile column missing in Supabase gives a "schema cache" error. The fix is re-running
  schema.sql; saveProfile already degrades gracefully.
- Periods: logging a start a few days late must move the existing start, not create a second period.
- Phases: double taps used to save a cut twice. Save is busy-guarded, overlapping same-kind phases update,
  and context.jsx ignores duplicates in calculations.
- Dates are local YYYY-MM-DD strings. Never use toISOString().slice(0,10) for "today" (UTC shifts the day in India).
- Cut targets used to add 60% of extra activity (2000 plan showed 2200) and Settings could silently
  override phases. The owner wants the plan number exactly. Settings hides the competing fields when a phase is active.
- Strength regexes: "Flat DB press" once matched /lat/ as lats. Match whole words.

## Owner's training context (defaults/suggestions)
Split: Leg Day 1 (hip thrust, RDL, Bulgarian split squat, glute ext/cable kickback), Leg Day 2 (squat,
leg ext, leg curl, step ups, calf raises), Pull (pull ups, single-arm row, lat pulldown, rear delt fly,
DB curls), Push (incline DB, flat DB/push-ups, DB shoulder press, lateral raises (priority),
tricep pushdown, overhead tricep ext). Often mixes and matches (e.g. "Full Upper"). Also runs and squash.
Doesn't plan days in advance. Gets macros from ChatGPT and pastes them in. Usually in a cut with tapering calories.

## Deploy
Git repo in this folder only (an old stray ~/.git once made pushes include the whole home folder).
Push to GitHub → Vercel builds. Vercel env vars mirror .env.
