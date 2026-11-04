// Menstrual cycle phase estimation from logged period start dates.
// Honest framing: research shows cycle phase has only small, individual effects on
// strength performance. The most useful practical effects are (a) water-weight swings
// that can make a deficit look like it "stopped working", and (b) appetite/energy shifts.
import { diffDays, addDays } from '../lib/dates.js';

export function cycleStats(periods, profile) {
  const starts = [...new Set(periods.map((p) => p.start_date))].sort();
  const gaps = [];
  for (let i = 1; i < starts.length; i++) {
    const g = diffDays(starts[i], starts[i - 1]);
    if (g >= 18 && g <= 45) gaps.push(g);
  }
  const recent = gaps.slice(-6);
  const avg = recent.length ? Math.round(recent.reduce((a, b) => a + b, 0) / recent.length) : (profile?.cycle_length || 28);
  const lens = periods.filter((p) => p.end_date).map((p) => diffDays(p.end_date, p.start_date) + 1).filter((x) => x > 0 && x < 10);
  const periodLen = lens.length ? Math.round(lens.slice(-6).reduce((a, b) => a + b, 0) / lens.slice(-6).length) : (profile?.period_length || 5);
  const variability = recent.length >= 2 ? Math.max(...recent) - Math.min(...recent) : null;
  return { starts, avg, periodLen, variability, logged: starts.length };
}

const PHASES = {
  menstrual: {
    label: 'Period', short: 'Period', color: 'bg-rose-500', soft: 'bg-rose-50 text-rose-700',
    training: 'Train as normal if you feel okay — performance dips are small on average. Cramps or low energy? Keep the weights, drop a set.',
    nutrition: 'Lean on iron-rich foods (dal, spinach, eggs, red meat) + vitamin C. Bloating is water, not fat.',
  },
  follicular: {
    label: 'Follicular', short: 'Follicular', color: 'bg-emerald-500', soft: 'bg-emerald-50 text-emerald-700',
    training: 'Often the best-feeling stretch. A good time to push for rep/weight PRs.',
    nutrition: 'Appetite is usually easiest to manage now — a good week to be strict with the deficit.',
  },
  ovulatory: {
    label: 'Ovulation', short: 'Ovulation', color: 'bg-amber-500', soft: 'bg-amber-50 text-amber-700',
    training: 'Many feel strong — go for it, just warm up properly.',
    nutrition: 'Normal targets.',
  },
  luteal: {
    label: 'Luteal', short: 'Luteal', color: 'bg-violet-500', soft: 'bg-violet-50 text-violet-700',
    training: 'Body temp is a bit higher — runs may feel harder at the same pace. Hydrate.',
    nutrition: 'Metabolic rate rises slightly and hunger often goes up. Front-load protein and high-volume foods.',
  },
  late_luteal: {
    label: 'Pre-period', short: 'PMS', color: 'bg-fuchsia-500', soft: 'bg-fuchsia-50 text-fuchsia-700',
    training: 'Energy can dip. Matching last week counts as a win.',
    nutrition: 'Expect the scale to jump 0.5–2 kg from water retention. Don\'t cut calories further because of it — it drops after your period starts.',
  },
};
export const phaseInfo = (k) => PHASES[k];

/** Phase for a date. Returns null if no data. */
export function phaseOn(date, stats) {
  if (!stats || !stats.starts.length) return null;
  const L = stats.avg;
  const P = stats.periodLen;
  // find the last logged start on or before date
  let start = null;
  for (const s of stats.starts) if (s <= date) start = s;
  let predicted = false;
  if (!start) return null;
  let day = diffDays(date, start) + 1;
  // past expected length → projected cycles (prediction)
  if (day > L) {
    const lastStart = stats.starts[stats.starts.length - 1];
    if (start === lastStart) {
      predicted = true;
      day = ((day - 1) % L) + 1;
    } // else: an irregular long cycle in the past; keep raw day
  }
  const ovu = L - 14; // ovulation ~14 days before next period
  let phase;
  if (day <= P) phase = 'menstrual';
  else if (day < ovu - 1) phase = 'follicular';
  else if (day <= ovu + 1) phase = 'ovulatory';
  else if (day > L - 5) phase = 'late_luteal';
  else phase = 'luteal';
  return { day, phase, predicted, length: L, ...PHASES[phase] };
}

export function nextPeriod(stats, from) {
  if (!stats?.starts.length) return null;
  let next = addDays(stats.starts[stats.starts.length - 1], stats.avg);
  while (next < from) next = addDays(next, stats.avg);
  return { date: next, inDays: diffDays(next, from) };
}

/** Predicted period days (for calendar shading) between two dates. */
export function predictedPeriodDays(stats, from, to) {
  const out = new Set();
  if (!stats?.starts.length) return out;
  const last = stats.starts[stats.starts.length - 1];
  let s = addDays(last, stats.avg);
  while (s <= to) {
    for (let i = 0; i < stats.periodLen; i++) {
      const d = addDays(s, i);
      if (d >= from && d <= to) out.add(d);
    }
    s = addDays(s, stats.avg);
  }
  return out;
}
