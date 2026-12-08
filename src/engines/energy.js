// Day-by-day energy: what each day actually cost, so the calorie/carb target
// moves with your steps, runs, squash and lifting instead of being one flat number.
//
// Model (deliberately simple and transparent):
//   base   = BMR × 1.2   (resting + digestion + normal daily living, ~3k steps)
//   steps  = net walking cost of steps above 3k (run steps removed — runs are counted separately)
//   each session = net cost above resting (MET − 1) × kg × hours, or ~0.9 kcal/kg/km for runs
//   target = base + steps + sessions − deficit
// These are estimates (±15% is normal for any formula or watch). The trend in your
// weight over 2–3 weeks is the real judge — the Progress tab shows a "measured" maintenance.
import { bmr } from './body.js';

export const BASELINE_STEPS = 3000;
export const RUN_STEPS_PER_KM = 1250;
const STEP_KCAL_PER_KG = 0.00042; // net kcal per step per kg body weight (~0.025/step at 60 kg)
const RUN_KCAL_PER_KG_KM = 0.9;   // net running cost
// Compendium of Physical Activities: resistance training 8–15 reps ≈ 3.5 MET (rests included), squash 7.3, walking 3.5.
const MET = { lift: 3.5, squash: 7.3, walk: 3.5, ride: 6.8, other: 6 };
// Steps your phone/watch already counts *during* a session — removed from the step total so they aren't paid twice.
const SESSION_STEPS_PER_MIN = { squash: 110, walk: 110, other: 60, lift: 25, ride: 0 };
// Exercise-burn estimates run high and people move less outside training when cutting; activity is scaled by this
// unless your own logs + weight trend calibrate it (see calibration below).
export const DEFAULT_ACTIVITY_FACTOR = 0.85;
const DEFAULT_MIN = { lift: 60, squash: 60, walk: 45, ride: 60, other: 45 };

const r10 = (x) => Math.round(x / 10) * 10;

/** Net extra kcal for one session. */
export function sessionKcal(w, weight) {
  if (w.kcal) return { kcal: Math.round(w.kcal * 0.85), source: 'tracker' }; // tracker kcal include resting burn
  if (w.kind === 'run') {
    const km = Number(w.distance_km) || (w.duration_min ? w.duration_min / 6.5 : 5);
    return { kcal: Math.round(RUN_KCAL_PER_KG_KM * weight * km), source: w.distance_km ? 'distance' : 'guess' };
  }
  const light = /light|deload|easy/i.test(w.title || '');
  const met = Math.max(2.5, (MET[w.kind] || 6) - (light ? 1 : 0));
  const mins = Number(w.duration_min) || (DEFAULT_MIN[w.kind] || 45) * (light ? 0.75 : 1);
  return { kcal: Math.round((met - 1) * weight * (mins / 60)), source: w.duration_min ? 'duration' : 'typical' };
}

/** Net walking kcal from a day's total step count (runs removed). */
export function sessionSteps(workouts) {
  return workouts.reduce((a, w) => {
    if (w.kind === 'run') return a + (Number(w.distance_km) || 0) * RUN_STEPS_PER_KM;
    const mins = Number(w.duration_min) || DEFAULT_MIN[w.kind] || 45;
    return a + mins * (SESSION_STEPS_PER_MIN[w.kind] ?? 50);
  }, 0);
}

/** Net walking kcal from a day's total step count, minus steps already covered by sessions. */
export function stepsKcal(steps, runKmOrSessions, weight) {
  const covered = Array.isArray(runKmOrSessions) ? sessionSteps(runKmOrSessions) : (runKmOrSessions || 0) * RUN_STEPS_PER_KM;
  const walking = Math.max(0, (Number(steps) || 0) - covered - BASELINE_STEPS);
  return Math.round(walking * STEP_KCAL_PER_KG * weight);
}

export const avgSteps = (dayStats, upTo, n = 14) => {
  const xs = (dayStats || []).filter((d) => d.steps && d.date < upTo).slice(-n).map((d) => d.steps);
  return xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : null;
};

/**
 * Target for one day.
 * @param profile
 * @param weight      kg (trend weight preferred)
 * @param workouts    finished sessions on that day
 * @param steps       logged total steps that day (null if not logged)
 * @param typicalSteps your recent average — used for today/future when steps aren't logged yet
 */
export function dayTarget({ profile, weight, workouts = [], steps = null, typicalSteps = null, calibration = null }) {
  const w = weight || 60;
  const b = bmr({ ...profile, weight: w });
  const fixed = profile?.kcal_target || profile?.dynamic_targets === false || !b;

  const protein = profile?.protein_target || Math.round(w * (profile?.goal === 'cut' ? 2.0 : 1.8));
  const adj = profile?.goal === 'cut' ? -(profile?.deficit_kcal ?? 400) : profile?.goal === 'gain' ? (profile?.deficit_kcal ?? 250) : 0;

  const fin = workouts.filter((x) => x.finished !== false);
  const stepCount = steps ?? typicalSteps ?? null;
  const parts = [];
  let tdee;

  if (!fixed) {
    // activity factor: your own calibration if available, else your setting, else the default
    const af = calibration?.activity ?? (profile?.activity_factor != null ? Number(profile.activity_factor) : DEFAULT_ACTIVITY_FACTOR);
    const base = Math.round(b * 1.2);
    parts.push({ label: Number(profile?.resting_kcal) > 800 ? `Base (your resting ${Math.round(b)} × 1.2)` : `Base (BMR ~${Math.round(b)} × 1.2)`, kcal: base, base: true });
    let activity = 0;
    const act = [];
    if (stepCount) {
      const k = stepsKcal(stepCount, fin, w);
      if (k) act.push({ label: `${Math.round(stepCount / 100) / 10}k steps${steps == null ? ' (your usual — log today\'s)' : ''}, outside sessions`, kcal: k, assumed: steps == null });
    }
    for (const x of fin) {
      const s = sessionKcal(x, w);
      if (s.kcal) act.push({ label: x.title || x.kind, kcal: s.kcal, kind: x.kind });
    }
    for (const a of act) { a.kcal = Math.round(a.kcal * af); activity += a.kcal; parts.push(a); }
    tdee = base + activity;
    if (calibration?.scale && calibration.scale !== 1) {
      const adjK = Math.round(tdee * (calibration.scale - 1));
      parts.push({ label: `Calibrated to your weight trend (${calibration.scale > 1 ? '+' : ''}${Math.round((calibration.scale - 1) * 100)}%)`, kcal: adjK });
      tdee += adjK;
    }
    if (af !== 1) parts.splice(1, 0, { label: `Activity counted at ${Math.round(af * 100)}%`, kcal: 0, note: true });
  } else {
    const ACT = { sedentary: 1.2, light: 1.375, moderate: 1.55, high: 1.725, very_high: 1.9 };
    const m = ACT[profile?.activity_level] || 1.55;
    tdee = b ? Math.round(b * m) : null;
    if (b) {
      parts.push({ label: `${Number(profile?.resting_kcal) > 800 ? 'Your resting' : 'BMR'} ${Math.round(b)} × ${m} (activity level)`, kcal: tdee, base: true });
      parts.push({ label: 'Flat estimate: steps and sessions not counted day by day', kcal: 0, note: true });
    }
  }

  let kcal = profile?.kcal_target || (tdee ? r10(tdee + adj) : 1800);
  // On very low-activity days a flat deficit can dip under BMR — don't let the auto target go there
  let floored = false;
  if (!profile?.kcal_target && b && kcal < r10(b)) { kcal = r10(b); floored = true; }
  const fat = profile?.fat_target || Math.round(Math.max(w * 0.8, (kcal * 0.25) / 9));
  const carbs = profile?.carbs_target || Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4)); // carbs move with activity
  if (adj && !profile?.kcal_target && !fixed) parts.push({ label: profile?.goal === 'cut' ? 'Deficit' : 'Surplus', kcal: adj });
  if (floored && !fixed) parts.push({ label: 'Raised to your BMR (minimum)', kcal: kcal - r10(tdee + adj) });

  return {
    kcal, protein, carbs, fat,
    bmr: b ? Math.round(b) : null,
    tdee: tdee ? Math.round(tdee) : null,
    burned: tdee ? Math.round(tdee) : null,
    dynamic: !fixed,
    parts,
    stepsAssumed: steps == null && !!stepCount,
    floored,
    belowBmr: b ? kcal < b : false,
    fixedTarget: !!profile?.kcal_target,
  };
}

/**
 * Apply the active phase to a day's raw estimate. An active phase always wins over Settings
 * (goal, deficit, fixed kcal), so there is one number to follow.
 *  Cut         → that week's planned number, with an OK range (−300 / +200). Normal days don't move it;
 *                a big day (e.g. a long run, 250+ kcal above your usual burn) adds 60% of the extra as fuel.
 *  Maintenance → eat what you burn that day.
 *  Build       → burn + your surplus.
 */
export function withPhase(raw, { phase, typicalBurn, profile, weight }) {
  if (!phase) return { ...raw, phase: null };
  const w = weight || 60;
  const burn = raw.burned || raw.tdee;
  let kcal, parts, fuel = 0;
  if (phase.kind === 'cut' && phase.base) {
    const extra = burn && typicalBurn ? burn - typicalBurn : 0;
    fuel = extra > 250 ? Math.min(700, Math.round(((extra - 250) * 0.6) / 50) * 50) : 0;
    kcal = phase.base + fuel;
    parts = [
      ...(burn ? [{ label: 'Maintenance today, est.', kcal: burn, base: true }] : []),
      { label: `Cut plan, week ${phase.week}${phase.weeks ? ` of ${phase.weeks}` : ''}`, kcal: phase.base, base: true },
      ...(fuel ? [{ label: 'Big day fuel (60% of the extra burn)', kcal: fuel }] : []),
    ];
  } else if (phase.kind === 'maintain' && burn) {
    kcal = Math.round(burn / 10) * 10;
    parts = [{ label: 'Maintenance today, est.', kcal: burn, base: true }, { label: 'Maintenance phase: eat what you burn', kcal: 0, note: true }];
  } else if (phase.kind === 'gain' && burn) {
    const surplus = profile?.deficit_kcal ?? 250;
    kcal = Math.round((burn + surplus) / 10) * 10;
    parts = [{ label: 'Maintenance today, est.', kcal: burn, base: true }, { label: 'Build surplus', kcal: surplus }];
  } else {
    return { ...raw, phase };
  }
  if (raw.bmr && kcal < raw.bmr) { kcal = Math.round(raw.bmr / 10) * 10; parts.push({ label: 'Raised to your BMR (minimum)', kcal: 0, note: true }); }
  const protein = profile?.protein_target || Math.round(w * (phase.kind === 'cut' ? 2.0 : 1.8));
  const fat = profile?.fat_target || Math.round(Math.max(w * 0.8, (kcal * 0.25) / 9));
  const carbs = profile?.carbs_target || Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
  const range = phase.kind === 'cut' ? { low: Math.max(raw.bmr ? Math.round(raw.bmr / 10) * 10 : 0, kcal - 300), high: kcal + 200 } : { low: kcal - 200, high: kcal + 200 };
  return { ...raw, kcal, ...range, fuel, belowBmr: false, floored: false, protein, carbs, fat, parts, burnParts: raw.parts, phase };
}
