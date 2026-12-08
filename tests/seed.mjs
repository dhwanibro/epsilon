// Builds a realistic demo DB (6 weeks) for UI testing.
import { PRESETS } from '../src/engines/defaults.js';
import { today, addDays } from '../src/lib/dates.js';
export function seed() {
  let n = 0; const id = () => `id-${++n}`; const U = 'demo-user';
  const db = { profiles: [{ id: U, user_id: U, name: 'Venz', sex: 'female', birth_year: 2005, height_cm: 163, activity_level: 'high', goal: 'cut', deficit_kcal: 400, track_cycle: true, cycle_length: 28, period_length: 5, v2_onboarded: true }],
    split_days: [], day_stats: [], phases: [], workouts: [], lift_sets: [], food_entries: [], saved_meals: [], weigh_ins: [], periods: [] };
  PRESETS.glute4.days.forEach((d, i) => db.split_days.push({ id: id(), user_id: U, name: d.name, color: d.color, position: i, exercises: d.exercises, archived: false }));
  const T = today();
  let rot = 0;
  for (let back = 42; back >= 1; back--) {
    const date = addDays(T, -back); const dow = new Date(date).getDay();
    if ([1, 2, 4, 5].includes(dow)) {
      const day = db.split_days[rot % 4]; rot++;
      const w = { id: id(), user_id: U, date, kind: 'lift', title: day.name, split_day_id: day.id, finished: true, duration_min: 60, rpe: 7 + (back % 3 === 0 ? 1 : 0), feel: 2 + (back % 4), created_at: date + 'T10:00:00Z' };
      db.workouts.push(w);
      const prog = Math.floor((42 - back) / 7);
      day.exercises.forEach((ex) => {
        const base = ex.start_weight || ({ 'Squat': 40, 'Lat Pulldown': 30, 'Lateral Raise': 5, 'Pull Up': 0 }[ex.name] ?? 10);
        const wt = ex.name === 'Pull Up' ? 0 : base + Math.floor(prog / 2) * (ex.increment || 2.5);
        const reps = Math.min(ex.rep_max, ex.rep_min + (prog % 2) * 2 + 2);
        for (let s = 1; s <= ex.sets; s++) db.lift_sets.push({ id: id(), user_id: U, workout_id: w.id, date, exercise: ex.name, set_no: s, weight: wt, reps: ex.name === 'Hip Thrust' && back < 10 ? 12 : reps - (s === ex.sets ? 1 : 0) });
      });
    }
    if (dow === 3 || dow === 6) db.workouts.push({ id: id(), user_id: U, date, kind: 'run', title: back % 2 ? 'Tempo run' : 'Easy run', distance_km: 5 + (back % 3), duration_min: (back % 2 ? 29 : 33) + (back % 3) * 6, rpe: back % 2 ? 7 : 5, feel: 3 + (back % 2), finished: true, source: 'manual', created_at: date + 'T07:00:00Z' });
    if (dow === 0) db.workouts.push({ id: id(), user_id: U, date, kind: 'squash', title: 'Squash', duration_min: 60, finished: true, source: 'manual', created_at: date + 'T18:00:00Z' });
    if (back <= 30 && back % 6 !== 0) {
      db.food_entries.push({ id: id(), user_id: U, date, label: 'Yogurt + whey bowl', items: [{ name: 'Yogurt + whey bowl', qty: '1 bowl', kcal: 320, protein: 38, carbs: 22, fat: 7 }], kcal: 320, protein: 38, carbs: 22, fat: 7, created_at: date + 'T08:00:00Z' });
      const k = 1200 + (back * 37) % 500;
      db.food_entries.push({ id: id(), user_id: U, date, label: null, raw_text: 'lunch + dinner', items: [{ name: 'Roti', qty: '3', kcal: 300, protein: 9, carbs: 54, fat: 4 }, { name: 'Dal + sabzi', qty: '2 katori', kcal: k - 300, protein: 40, carbs: 120, fat: 35 }], kcal: k, protein: 49, carbs: 174, fat: 39, created_at: date + 'T20:00:00Z' });
    }
    if (back % 2 === 0 || back < 7) db.weigh_ins.push({ id: id(), user_id: U, date, weight_kg: Math.round((61.5 - (42 - back) * 0.045 + Math.sin(back) * 0.4) * 10) / 10 });
  }
  db.saved_meals.push({ id: id(), user_id: U, name: 'Yogurt + whey bowl', items: [{ name: 'Yogurt + whey bowl', qty: '1 bowl', kcal: 320, protein: 38, carbs: 22, fat: 7 }], kcal: 320, protein: 38, carbs: 22, fat: 7, uses: 20 });
  db.saved_meals.push({ id: id(), user_id: U, name: 'Black coffee', items: [], kcal: 5, protein: 0, carbs: 1, fat: 0, uses: 3 });
  db.workouts.push({ id: id(), user_id: U, date: addDays(T, -2), kind: 'lift', title: 'Legs', split_day_id: null, finished: true, created_at: addDays(T, -2) + 'T09:00:00Z' });
  for (let i = 1; i < 20; i++) db.day_stats.push({ id: id(), user_id: U, date: addDays(T, -i), steps: 12000 + (i * 1300) % 15000, sleep_h: 6 + (i % 3), energy: 2 + (i % 4) });
  db.phases.push({ id: id(), user_id: U, kind: 'cut', start_date: addDays(T, -27), end_date: addDays(T, 28), kcal_start: 2000, kcal_end: 1800, step_weeks: 2 });
  db.periods.push({ id: id(), user_id: U, start_date: addDays(T, -40), end_date: addDays(T, -36) }, { id: id(), user_id: U, start_date: addDays(T, -12) });
  return db;
}
