// Energy targets + weight trend.
import { diffDays, addDays } from '../lib/dates.js';

const ACTIVITY = { sedentary: 1.2, light: 1.375, moderate: 1.55, high: 1.725, very_high: 1.9 };
export const ACTIVITY_LABELS = {
  sedentary: 'Desk job, little exercise',
  light: '1–3 sessions/week',
  moderate: '3–5 sessions/week',
  high: '6–7 sessions/week',
  very_high: 'Twice a day / athlete',
};

export function bmr({ weight, height_cm, birth_year, sex }) {
  if (!weight || !height_cm || !birth_year) return null;
  const age = new Date().getFullYear() - birth_year;
  const s = sex === 'male' ? 5 : sex === 'female' ? -161 : -78;
  return 10 * weight + 6.25 * height_cm - 5 * age + s;
}

/** Targets: profile overrides win; otherwise Mifflin-St Jeor × activity ± goal. */
export function targets(profile, weight, measuredTdee = null) {
  const b = bmr({ ...profile, weight });
  const formulaTdee = b ? b * (ACTIVITY[profile?.activity_level] || 1.55) : null;
  const tdee = measuredTdee || formulaTdee;
  const adj = profile?.goal === 'cut' ? -(profile?.deficit_kcal ?? 400) : profile?.goal === 'gain' ? (profile?.deficit_kcal ?? 250) : 0;
  const autoKcal = tdee ? Math.round((tdee + adj) / 10) * 10 : 1800;
  const kcal = profile?.kcal_target || autoKcal;
  const w = weight || 60;
  const protein = profile?.protein_target || Math.round(w * (profile?.goal === 'cut' ? 2.0 : 1.8));
  const fat = profile?.fat_target || Math.round(Math.max(w * 0.8, (kcal * 0.25) / 9));
  const carbs = profile?.carbs_target || Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
  return {
    kcal, protein, carbs, fat,
    bmr: b ? Math.round(b) : null,
    tdee: tdee ? Math.round(tdee) : null,
    formulaTdee: formulaTdee ? Math.round(formulaTdee) : null,
    measured: !!measuredTdee,
    belowBmr: b ? kcal < b : false,
    auto: !profile?.kcal_target,
  };
}

/** Exponentially-smoothed trend weight (daily, fills gaps). weighIns: [{date, weight_kg}] */
export function trend(weighIns, alpha = 0.1) {
  const rows = [...weighIns].sort((a, b) => (a.date < b.date ? -1 : 1));
  if (!rows.length) return [];
  const byDate = new Map(rows.map((r) => [r.date, Number(r.weight_kg)]));
  const out = [];
  let t = Number(rows[0].weight_kg);
  for (let d = rows[0].date; d <= rows[rows.length - 1].date; d = addDays(d, 1)) {
    const raw = byDate.get(d);
    if (raw !== undefined) t = t + alpha * (raw - t);
    out.push({ date: d, trend: Math.round(t * 100) / 100, raw: raw ?? null });
  }
  return out;
}

/** kg/week change of the trend over the last `days` days (least squares). */
export function weeklyRate(tr, days = 14) {
  const pts = tr.slice(-days);
  if (pts.length < 7) return null;
  const xs = pts.map((p, i) => i), ys = pts.map((p) => p.trend);
  const mx = xs.reduce((a, b) => a + b) / xs.length, my = ys.reduce((a, b) => a + b) / ys.length;
  let num = 0, den = 0;
  xs.forEach((x, i) => { num += (x - mx) * (ys[i] - my); den += (x - mx) ** 2; });
  return Math.round((num / den) * 7 * 100) / 100;
}

/**
 * Measured TDEE from what you actually ate vs how your trend weight moved.
 * Needs ≥14 days with both food logs and weigh-ins in the last 28 days.
 * food: [{date, kcal}] (already summed per day)
 */
export function measuredTdee(dailyKcal, tr, end, days = 28) {
  const start = addDays(end, -days + 1);
  const logged = dailyKcal.filter((d) => d.date >= start && d.date <= end && d.kcal > 600);
  const inRange = tr.filter((p) => p.date >= start && p.date <= end);
  if (logged.length < 14 || inRange.length < 14) return null;
  const first = inRange[0], last = inRange[inRange.length - 1];
  const span = diffDays(last.date, first.date);
  if (span < 13) return null;
  const avgIntake = logged.reduce((a, d) => a + d.kcal, 0) / logged.length;
  const kgPerDay = (last.trend - first.trend) / span;
  return Math.round((avgIntake - kgPerDay * 7700) / 10) * 10;
}
