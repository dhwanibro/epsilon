# Epsilon

A personal training app: lifts with automatic progressive-overload suggestions, runs & squash, AI food logging, cycle sync, weight trend, and a calendar of everything. Works for you plus a few friends — each person signs in and only ever sees their own data.

**Stack:** React + Vite + Tailwind · Supabase (database + login) · Vercel (hosting + one serverless function for AI) · Google Gemini free tier.

## Screenshots

<table>
<tr>
<td align="center"><img src="docs/screenshots/home.png" width="200" alt="Home: cut progress, morning check, readiness"><br><sub>Home: cut progress, morning check, readiness</sub></td>
<td align="center"><img src="docs/screenshots/home-2.png" width="200" alt="Today: macros left, energy over the week"><br><sub>Today: macros left, energy over the week</sub></td>
<td align="center"><img src="docs/screenshots/calendar.png" width="200" alt="Calendar: sessions, steps, kcal, cycle, phases"><br><sub>Calendar: sessions, steps, kcal, cycle, phases</sub></td>
<td align="center"><img src="docs/screenshots/log-food.png" width="200" alt="Log anything: paste macros from ChatGPT"><br><sub>Log anything: paste macros from ChatGPT</sub></td>
</tr>
<tr>
<td align="center"><img src="docs/screenshots/train.png" width="200" alt="Build a session by muscle group"><br><sub>Build a session by muscle group</sub></td>
<td align="center"><img src="docs/screenshots/progress-strength.png" width="200" alt="Strength: weekly sets, lift trends"><br><sub>Strength: weekly sets, lift trends</sub></td>
<td align="center"><img src="docs/screenshots/progress-running.png" width="200" alt="Running: VO2max, race times, paces"><br><sub>Running: VO2max, race times, paces</sub></td>
<td align="center"><img src="docs/screenshots/phase.png" width="200" alt="Phases: cut taper and maintenance weeks"><br><sub>Phases: cut taper and maintenance weeks</sub></td>
</tr>
</table>

---

## Setup (about 15 minutes, all free)

### 1. Database — Supabase
1. Open your Supabase project (or create one at supabase.com).
2. **SQL Editor → New query →** paste all of `supabase/schema.sql` → **Run**.
   Safe to re-run. It doesn't touch the old v1 tables (`workout_logs`, `scheduled_workouts`, …) — delete those yourself later if you like.
3. **Authentication → Sign In / Providers → Email:** keep it on. For friends-only use you can turn **Confirm email** off so sign-up is instant.
4. **Project Settings → API:** copy the *Project URL* and the *anon public* key.

### 2. AI — Gemini (free, no credit card)
1. Go to https://aistudio.google.com/apikey → **Create API key**.
2. That key goes in `GEMINI_API_KEY`. It is only ever used server-side.

### 3. Run locally
```bash
cp .env.example .env      # fill in the 3 values
npm install
npm run dev               # http://localhost:5173 — the AI endpoint runs too
```
No keys yet? `VITE_DEMO=true npm run dev` runs everything off your browser's storage.

### 4. Host — Vercel
1. Push this folder to a GitHub repo (`.env` is git-ignored — never commit it).
2. vercel.com → **Add New Project** → import the repo. Framework is detected (Vite).
3. **Environment Variables:** add `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `GEMINI_API_KEY`.
4. Deploy. Then in Supabase **Authentication → URL Configuration**, set *Site URL* to your Vercel URL (needed for password-reset emails).
5. On your phone: open the URL → Share → **Add to Home Screen**. It opens full-screen like an app.

---

## How the smart bits work

**Progressive overload (double progression)** — `src/engines/progression.js`
- Each exercise has a rep range (e.g. 3×8–12) and a smallest jump (e.g. 5 kg hip thrust, 1 kg lateral raises).
- Hit the top of the range on every set → go up one jump and restart at the bottom.
- In range → same weight, beat your weakest set by a rep.
- Under the bottom of the range 2 sessions running (3 while cutting) → back off ~10%.
- Flags a plateau when estimated 1RM is flat for ~6 sessions — and in a deficit tells you that holding strength *is* the win.
- Supports bodyweight (+kg) and assisted (−kg) movements. Dumbbell weights are per dumbbell.

**Food** — type a meal or your whole day in plain language ("200g greek yogurt + scoop of whey, 2 rotis dal bhindi"). Gemini splits it into items with macros, and you can fix anything before saving. Meals you repeat become one-tap **quick-add** chips, and mentioning one by name ("my yogurt bowl") makes the AI use your exact saved numbers.

**Targets** — Mifflin-St Jeor × activity, minus your deficit. Protein 2 g/kg when cutting. After ~2 weeks of logging + weigh-ins, Progress shows your *measured* maintenance (from what you actually ate vs how your trend weight moved). One tap in Settings sets your target from it.

**Weight trend** — a smoothed trend line, so daily water swings don't mislead you. Warns if you're losing faster than ~1% bodyweight a week.

**Cycle sync** — tap *Period started* each cycle. The app learns your average length and predicts phases (shaded on the calendar). The research shows only small, individual strength effects across the cycle, so the tips stay modest — the most useful part during a cut is the heads-up that late-luteal/period water retention can hide fat loss.

**AI coach** — sends a compact summary (trends, not raw logs) of your last 4 weeks to Gemini and returns 3–5 specific tips. Rule-based insights on the Today screen work without AI.

**Strava** — Strava's API now needs a paid developer subscription and its terms ban AI use of API data, so the app imports your own export instead: strava.com → Settings → My Account → *Download or Delete Your Account* → *Request your archive* → upload `activities.csv` in Settings. Re-imports skip duplicates; weight-training entries are skipped.

---

## Project layout
```
api/ai.js                 Vercel function: food parsing + coach (checks the user's Supabase login)
supabase/schema.sql       The whole database + row-level security
src/engines/              Pure logic: progression, cycle, body/targets, insights, Strava CSV
src/views/                Screens: Today, Train, Session, Food, Calendar, Progress, Settings
src/lib/db.js             Data layer (Supabase, or browser storage in demo mode)
tests/                    npm test (engines + API); tests/ui.mjs is a Playwright walkthrough
legacy/                   The old v1 app, docs and SQL — not built, kept for reference
ios/, android/            Old Capacitor shells (untouched; `npm run cap:ios` still works)
```

## Free-tier limits worth knowing
- **Gemini free tier** has per-minute and per-day request caps. Food parsing uses one request per "Work out macros" tap, and the coach caches its review for the day, so normal use is fine for a handful of people. If Google renames models, set `GEMINI_MODEL`; the server also falls back automatically.
- **Supabase free** projects pause after ~a week with no activity. Regular use keeps it awake; if it does pause, restore it from the Supabase dashboard (one click, data is kept).
