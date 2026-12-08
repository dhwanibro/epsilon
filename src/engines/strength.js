// Strength analytics: strength trend per lift, strength-to-bodyweight, weekly sets per muscle,
// and coach-style suggestions (volume gaps, stalls, deload timing).
import { addDays } from '../lib/dates.js';
import { e1rm, sessionsFromSets, bestE1rm } from './progression.js';

// Which muscles an exercise trains: [primary…], [secondary…]. Name-keyword based so custom lifts work too.
const MAP = [
  [/hip thrust|glute bridge/, ['glutes'], ['hamstrings']],
  [/kickback|glute ext|abduct/, ['glutes'], []],
  [/romanian|rdl|stiff|good morning/, ['hamstrings', 'glutes'], ['back']],
  [/deadlift/, ['glutes', 'hamstrings'], ['back', 'quads']],
  [/bulgarian|split squat|lunge|step.?up/, ['quads', 'glutes'], []],
  [/squat|leg press|hack/, ['quads'], ['glutes']],
  [/leg ext/, ['quads'], []],
  [/leg curl|hamstring curl|nordic/, ['hamstrings'], []],
  [/calf/, ['calves'], []],
  [/pull.?up|chin.?up|pulldown|\blat\b/, ['back'], ['biceps']],
  [/row/, ['back'], ['biceps', 'rear delts']],
  [/rear delt|face pull|reverse fly/, ['rear delts'], []],
  [/lateral raise|side raise/, ['side delts'], []],
  [/shoulder press|overhead press|military|arnold/, ['front delts'], ['triceps', 'side delts']],
  [/bench|chest press|push.?up|fly|dip/, ['chest'], ['triceps', 'front delts']],
  [/incline/, ['chest'], ['front delts', 'triceps']],
  [/press/, ['chest'], ['triceps', 'front delts']],
  [/tricep|pushdown|skull|overhead (tricep )?ext/, ['triceps'], []],
  [/curl/, ['biceps'], []],
  [/crunch|plank|ab |abs|leg raise/, ['core'], []],
];
export function musclesOf(name) {
  const n = ` ${String(name).toLowerCase()} `;
  for (const [re, p, s] of MAP) if (re.test(n)) return { primary: p, secondary: s };
  return { primary: [], secondary: [] };
}

// Weekly hard-set ranges (evidence-based hypertrophy ranges; glutes/side delts raised as priorities).
export const SET_TARGETS = {
  glutes: [12, 20], quads: [10, 16], hamstrings: [8, 14], back: [10, 18], chest: [6, 12],
  'side delts': [12, 20], 'rear delts': [6, 12], 'front delts': [0, 8], biceps: [6, 12], triceps: [6, 12], calves: [6, 12], core: [0, 10],
};

export function weeklySets(sets, date) {
  const from = addDays(date, -6);
  const out = Object.fromEntries(Object.keys(SET_TARGETS).map((k) => [k, 0]));
  for (const s of sets) {
    if (s.date < from || s.date > date) continue;
    const m = musclesOf(s.exercise);
    for (const p of m.primary) out[p] = (out[p] || 0) + 1;
    for (const q of m.secondary) out[q] = (out[q] || 0) + 0.5;
  }
  return Object.entries(out).map(([muscle, n]) => ({ muscle, sets: Math.round(n * 10) / 10, range: SET_TARGETS[muscle] }));
}

/** Per-lift strength trend: best e1RM in last 21 days vs the 3 weeks before that. */
export function liftTrends(sets, date) {
  const byEx = new Map();
  for (const s of sets) {
    if (!byEx.has(s.exercise)) byEx.set(s.exercise, []);
    byEx.get(s.exercise).push(s);
  }
  const out = [];
  for (const [ex, rows] of byEx) {
    const hist = sessionsFromSets(rows);
    const now = hist.filter((h) => h.date > addDays(date, -21));
    const before = hist.filter((h) => h.date <= addDays(date, -21) && h.date > addDays(date, -49));
    const a = now.length ? Math.max(...now.map(bestE1rm)) : null;
    const b = before.length ? Math.max(...before.map(bestE1rm)) : null;
    const best = Math.max(...hist.map(bestE1rm));
    out.push({ exercise: ex, now: a && Math.round(a * 10) / 10, before: b && Math.round(b * 10) / 10, change: a && b ? Math.round(((a - b) / b) * 1000) / 10 : null, best: Math.round(best * 10) / 10, sessions: hist.length, last: hist[0]?.date });
  }
  return out.sort((x, y) => y.sessions - x.sessions);
}

const RATIO_LIFTS = [/hip thrust/, /romanian|rdl/, /^squat|back squat/, /bulgarian/];
export function bodyweightRatios(trends, weight) {
  if (!weight) return [];
  return trends.filter((t) => RATIO_LIFTS.some((re) => re.test(t.exercise.toLowerCase())) && t.best).map((t) => ({ exercise: t.exercise, ratio: Math.round((t.best / weight) * 100) / 100 }));
}

/** Coach suggestions for lifting. */
export function strengthReport({ sets, workouts, date, weight, inDeficit }) {
  const trends = liftTrends(sets, date);
  const volume = weeklySets(sets, date);
  const tips = [];

  const priority = ['glutes', 'side delts'];
  for (const v of volume) {
    const [lo] = v.range;
    if (lo && v.sets < lo * 0.75 && sets.some((s) => s.date >= addDays(date, -28))) {
      const add = Math.ceil(lo - v.sets);
      tips.push({ title: `${cap(v.muscle)}: ${v.sets} sets this week`, detail: `Aim for ${v.range[0]}–${v.range[1]}. Add ${add} set${add > 1 ? 's' : ''}${priority.includes(v.muscle) ? ' — it\'s a priority area' : ''}.`, weight: priority.includes(v.muscle) ? 2 : 1 });
    }
  }
  const up = trends.filter((t) => t.change !== null && t.change >= 2);
  const down = trends.filter((t) => t.change !== null && t.change <= -4);
  if (up.length) tips.push({ title: `Stronger: ${up.slice(0, 3).map((t) => t.exercise).join(', ')}`, detail: up.slice(0, 3).map((t) => `${t.exercise} +${t.change}%`).join(' · '), weight: 0 });
  if (down.length) tips.push({ title: `Weaker: ${down.slice(0, 2).map((t) => t.exercise).join(', ')}`, detail: inDeficit ? 'Small dips are normal when cutting. If it continues 2 more weeks, eat more on lifting days.' : 'Check sleep and recovery; consider a lighter week.', weight: 2 });

  // deload timing: weeks of hard training without a lighter week, or high effort with falling performance
  const lifts = workouts.filter((w) => w.kind === 'lift' && w.finished && w.date >= addDays(date, -56));
  const rpes = lifts.filter((w) => w.rpe && w.date >= addDays(date, -14)).map((w) => w.rpe);
  const highEffort = rpes.length >= 3 && rpes.reduce((a, b) => a + b, 0) / rpes.length >= 8.5;
  const weeklyCounts = Array.from({ length: 8 }, (_, i) => lifts.filter((w) => w.date > addDays(date, -7 * (i + 1)) && w.date <= addDays(date, -7 * i)).length);
  const solidWeeks = weeklyCounts.findIndex((c) => c < 2);
  const streakWeeks = solidWeeks === -1 ? 8 : solidWeeks;
  if ((highEffort && down.length) || streakWeeks >= 7) tips.push({ title: 'Deload week due', detail: `${streakWeeks >= 7 ? `${streakWeeks}+ hard weeks in a row. ` : ''}Same lifts, ~60% of the sets, weights 10% lighter, for one week.`, weight: 3 });
  else if (highEffort) tips.push({ title: 'Sessions are feeling very hard', detail: 'Average effort 8.5+. Leave 1–2 reps in reserve on most sets.', weight: 1 });

  // push/pull balance
  const v = Object.fromEntries(volume.map((x) => [x.muscle, x.sets]));
  const push = (v.chest || 0) + (v['front delts'] || 0), pull = (v.back || 0) + (v['rear delts'] || 0);
  if (push + pull >= 10 && pull < push * 0.8) tips.push({ title: 'More pushing than pulling', detail: 'Add 2–3 sets of rows or rear-delt work for shoulder health.', weight: 1 });

  return { trends, volume, ratios: bodyweightRatios(trends, weight), tips: tips.sort((a, b) => b.weight - a.weight), e1rm };
}
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
