// Running science: VDOT (Jack Daniels' running-economy model) from your actual run times.
// VDOT ≈ the VO2max your race-pace performance implies — the number Strava/Garmin-style
// "VO2max" estimates approximate, but from pace alone (no heart rate needed).
// It only reads true from runs where you pushed; easy runs make it read low, so we use your best efforts.
import { addDays, diffDays, startOfWeek } from '../lib/dates.js';

const vo2At = (v) => -4.6 + 0.182258 * v + 0.000104 * v * v;                      // v in m/min
const fracAt = (t) => 0.8 + 0.1894393 * Math.exp(-0.012778 * t) + 0.2989558 * Math.exp(-0.1932605 * t); // t in min
const velFor = (vo2) => (-0.182258 + Math.sqrt(0.182258 ** 2 + 4 * 0.000104 * (vo2 + 4.6))) / (2 * 0.000104);

export function vdotOf(km, minutes) {
  if (!km || !minutes || km < 1.5 || minutes < 6) return null;
  const v = (km * 1000) / minutes;
  if (v < 120 || v > 450) return null; // walking or bad data
  return Math.round((vo2At(v) / fracAt(minutes)) * 10) / 10;
}

/** Race time (minutes) a VDOT predicts for a distance. */
export function predictTime(vdot, km) {
  let lo = 5, hi = 600;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    const v = (km * 1000) / mid;
    if (vo2At(v) / fracAt(mid) > vdot) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}

const paceFromV = (v) => 1000 / v; // min per km
export const fmtPace = (minPerKm) => {
  if (!minPerKm || !isFinite(minPerKm)) return '–';
  let m = Math.floor(minPerKm), s = Math.round((minPerKm - m) * 60);
  if (s === 60) { m++; s = 0; }
  return `${m}:${String(s).padStart(2, '0')}`;
};
export const fmtTime = (min) => {
  const h = Math.floor(min / 60), m = Math.floor(min % 60), s = Math.round((min * 60) % 60);
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(s === 60 ? 0 : s).padStart(2, '0')}` : `${m}:${String(s === 60 ? 0 : s).padStart(2, '0')}`;
};

/** Daniels training paces for a VDOT (min/km). */
export function trainingPaces(vdot) {
  const at = (f) => paceFromV(velFor(vdot * f));
  return {
    // fractions calibrated so VDOT 38 gives Daniels' published paces (E ~6:22–7:00, M ~5:40, T ~5:07, I ~4:47 /km)
    easy: [at(0.7), at(0.62)],  // fast end, slow end
    marathon: at(0.81),
    threshold: at(0.92),
    interval: at(1.0),
  };
}

// Very rough fitness bands for women in their 20s (VO2max ml/kg/min). Indicative only.
export function vo2Band(v) {
  if (v == null) return null;
  if (v >= 46) return 'Superior';
  if (v >= 41) return 'Excellent';
  if (v >= 37) return 'Good';
  if (v >= 33) return 'Average';
  return 'Below average';
}

const timed = (w) => w.kind === 'run' && w.finished !== false && Number(w.distance_km) > 0 && Number(w.duration_min) > 0;

/** Full running picture + coach-style suggestions. */
export function runReport(workouts, date) {
  const runs = workouts.filter((w) => w.kind === 'run' && w.finished !== false && w.date <= date).sort((a, b) => (a.date < b.date ? -1 : 1));
  const withTime = runs.filter(timed).map((r) => ({ ...r, km: Number(r.distance_km), min: Number(r.duration_min), pace: Number(r.duration_min) / Number(r.distance_km), vdot: vdotOf(Number(r.distance_km), Number(r.duration_min)) }));

  // VDOT: average of the 3 best efforts in the last 60 days (fallback 120)
  const pick = (days) => withTime.filter((r) => r.vdot && r.date >= addDays(date, -days)).sort((a, b) => b.vdot - a.vdot).slice(0, 3);
  let best = pick(60);
  if (!best.length) best = pick(120);
  const vdot = best.length ? Math.round((best.reduce((a, r) => a + r.vdot, 0) / best.length) * 10) / 10 : null;
  const prevBest = withTime.filter((r) => r.vdot && r.date < addDays(date, -42) && r.date >= addDays(date, -120)).sort((a, b) => b.vdot - a.vdot).slice(0, 3);
  const vdotBefore = prevBest.length ? Math.round((prevBest.reduce((a, r) => a + r.vdot, 0) / prevBest.length) * 10) / 10 : null;

  // weekly km, last 8 weeks
  const w0 = startOfWeek(date);
  const weeks = Array.from({ length: 8 }, (_, i) => {
    const s = addDays(w0, (i - 7) * 7);
    const rs = runs.filter((r) => r.date >= s && r.date < addDays(s, 7));
    return { week: s, km: Math.round(rs.reduce((a, r) => a + (Number(r.distance_km) || 0), 0) * 10) / 10, runs: rs.length, long: Math.max(0, ...rs.map((r) => Number(r.distance_km) || 0)) };
  });
  const thisWk = weeks[7], prior3 = weeks.slice(4, 7);
  const base = prior3.reduce((a, w) => a + w.km, 0) / 3;
  const last4 = runs.filter((r) => r.date >= addDays(date, -28));
  const longest = Math.max(0, ...last4.map((r) => Number(r.distance_km) || 0));
  const rpeRuns = last4.filter((r) => r.rpe);
  const easy = rpeRuns.filter((r) => r.rpe <= 5).length, hard = rpeRuns.filter((r) => r.rpe >= 7).length, grey = rpeRuns.length - easy - hard;

  const paces = vdot ? trainingPaces(vdot) : null;
  const predictions = vdot ? [['5K', 5], ['10K', 10], ['Half', 21.0975]].map(([l, km]) => ({ label: l, km, time: predictTime(vdot, km) })) : [];

  // ---- suggestions (ordered by importance)
  const tips = [];
  const untimed = last4.filter((r) => !timed(r)).length;
  if (!vdot) tips.push({ title: 'Add times to your runs', detail: 'VO2max, race predictions and paces need distance + duration. Edit runs in the calendar.' });
  else if (untimed >= 2) tips.push({ title: `${untimed} recent runs have no time`, detail: 'Add durations so pace trends stay accurate.' });
  if (base > 0 && thisWk.km > base * 1.3 && thisWk.km - base > 5) tips.push({ title: `Mileage up ${Math.round((thisWk.km / base - 1) * 100)}% this week`, detail: `Keep jumps near 10% (≈${Math.round(base * 1.1)} km) to stay injury-free.` });
  if (paces && rpeRuns.length >= 3) {
    if (grey / rpeRuns.length > 0.5) tips.push({ title: 'Most runs are medium-hard', detail: `Run easy days slower (${fmtPace(paces.easy[0])}–${fmtPace(paces.easy[1])}/km) and make one day properly hard.` });
    if (hard === 0) tips.push({ title: 'Add one threshold session a week', detail: `3 × 8 min at ${fmtPace(paces.threshold)}/km, 2 min jog between. The fastest way to lift your 5K.` });
  } else if (paces && last4.length >= 3) {
    tips.push({ title: 'Rate effort on runs', detail: 'Effort (RPE) tells easy from hard runs — needed for the 80/20 check.' });
  }
  if (thisWk.km >= 10 && longest < Math.max(...weeks.slice(4).map((w) => w.km)) * 0.25) tips.push({ title: 'Long run is short for your volume', detail: 'Stretch your longest run by ~1 km a week, easy pace.' });
  if (vdot) {
    const next = Math.floor(vdot) + 1;
    tips.push({ title: `Next milestone: VDOT ${next}`, detail: `That's a ${fmtTime(predictTime(next, 5))} 5K (now ${fmtTime(predictTime(vdot, 5))}).` });
  }

  return {
    vdot, vdotBefore, vo2Band: vo2Band(vdot), best, paces, predictions, weeks, longest,
    split: rpeRuns.length ? { easy, grey, hard, n: rpeRuns.length } : null,
    recent: withTime.slice(-10).reverse(), totalRuns: runs.length, tips,
    daysSinceRun: runs.length ? diffDays(date, runs[runs.length - 1].date) : null,
  };
}
