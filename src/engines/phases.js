// Training/diet phases: Cut, Maintenance, Build — with a stepped calorie taper for cuts.
// A shorter phase inside a longer one wins (e.g. a maintenance week in the middle of a cut).
import { addDays, diffDays } from '../lib/dates.js';

export const PHASES = {
  cut: { label: 'Cut', color: '#8e4a6b', tint: 'rgba(142,74,107,.12)', dot: 'bg-[#8e4a6b]', soft: 'bg-[#f5dde6] text-[#6b2f4c]' },
  maintain: { label: 'Maintenance', color: '#c98a2e', tint: 'rgba(201,138,46,.14)', dot: 'bg-[#c98a2e]', soft: 'bg-[#f7ebd6] text-[#7a5418]' },
  gain: { label: 'Build', color: '#1f9688', tint: 'rgba(31,150,136,.13)', dot: 'bg-[#1f9688]', soft: 'bg-[#d6efeb] text-[#145f57]' },
};

const r50 = (x) => Math.round(x / 50) * 50;

/** The phase in effect on a date (most specific wins), with where you are in it. */
export function phaseAt(phases, date) {
  const hits = (phases || []).filter((p) => p.start_date <= date && (!p.end_date || p.end_date >= date));
  if (!hits.length) return null;
  const p = [...hits].sort((a, b) => spanOf(a) - spanOf(b) || (a.start_date < b.start_date ? 1 : -1))[0];
  const day = diffDays(date, p.start_date) + 1;
  const total = p.end_date ? diffDays(p.end_date, p.start_date) + 1 : null;
  return { ...p, ...PHASES[p.kind], day, week: Math.ceil(day / 7), weeks: total ? Math.ceil(total / 7) : null, total, base: baseKcal(p, date) };
}
const spanOf = (p) => (p.end_date ? diffDays(p.end_date, p.start_date) : 9999);

/** Stepped taper: kcal_start → kcal_end, changing every `step_weeks`. */
export function baseKcal(p, date) {
  if (!p.kcal_start) return null;
  if (!p.kcal_end || !p.end_date || p.kcal_end === p.kcal_start) return p.kcal_start;
  const step = Math.max(1, p.step_weeks || 2);
  const totalWeeks = Math.max(1, Math.ceil((diffDays(p.end_date, p.start_date) + 1) / 7));
  const steps = Math.max(1, Math.ceil(totalWeeks / step) - 1);
  const k = Math.min(steps, Math.floor((diffDays(date, p.start_date) / 7) / step));
  return r50(p.kcal_start + ((p.kcal_end - p.kcal_start) * k) / steps);
}

/** Week-by-week plan for the editor's staircase preview. */
export function planWeeks(p) {
  if (!p.start_date || !p.end_date) return [];
  const n = Math.ceil((diffDays(p.end_date, p.start_date) + 1) / 7);
  return Array.from({ length: n }, (_, i) => {
    const d = addDays(p.start_date, i * 7);
    return { week: i + 1, start: d, kcal: baseKcal(p, d) };
  });
}

/**
 * Sensible cut taper from your maintenance:
 * start ~350 under (easy to stick to), finish ~600 under, never under BMR + 100.
 * A maintenance ("diet break") week is suggested every ~6 weeks on longer cuts.
 */
export function suggestCut({ maintenance, bmr, weeks = 8 }) {
  const floor = r50((bmr || 1300) + 100);
  const start = Math.max(floor, r50(maintenance - 350));
  const end = Math.max(floor, r50(maintenance - 600));
  return { kcal_start: start, kcal_end: Math.min(start, end), step_weeks: weeks >= 8 ? 2 : 1, breakEvery: weeks >= 10 ? 6 : null };
}

/** Expected weekly change for a phase at a given average intake. */
export const expectedRate = (avgIntake, maintenance) => Math.round(((avgIntake - maintenance) * 7) / 7700 * 100) / 100;
