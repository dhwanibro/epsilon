// Progressive-overload engine: double progression.
//  1. Stay at a weight until EVERY working set hits the top of the rep range.
//  2. Then add the smallest increment and drop back to the bottom of the range.
//  3. If you fall short of the bottom of the range repeatedly, back off ~10%.
// In a calorie deficit, stalls are expected — we wait longer before calling a stall.

export const e1rm = (w, r) => (r <= 0 ? 0 : r === 1 ? w : w * (1 + r / 30)); // Epley
const roundTo = (x, step) => (step > 0 ? Math.round(x / step) * step : Math.round(x * 2) / 2);
const fmtW = (w) => String(Math.round(w * 100) / 100);

/**
 * Group raw lift_sets rows into sessions for one exercise, newest first.
 * rows: [{workout_id, date, set_no, weight, reps, rir}]
 */
export function sessionsFromSets(rows) {
  const by = new Map();
  for (const r of rows) {
    if (!by.has(r.workout_id)) by.set(r.workout_id, { workout_id: r.workout_id, date: r.date, sets: [] });
    by.get(r.workout_id).sets.push({ weight: Number(r.weight), reps: Number(r.reps), rir: r.rir, set_no: r.set_no });
  }
  const list = [...by.values()];
  list.forEach((s) => s.sets.sort((a, b) => a.set_no - b.set_no));
  return list.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

const topWeight = (s, assisted) =>
  assisted ? Math.min(...s.sets.map((x) => x.weight)) : Math.max(...s.sets.map((x) => x.weight));
const setsAt = (s, w) => s.sets.filter((x) => x.weight === w);
export const bestE1rm = (s) => Math.max(0, ...s.sets.map((x) => e1rm(x.weight, x.reps)));

/**
 * @param ex       exercise config { name, sets, rep_min, rep_max, increment, kind, start_weight }
 * @param history  sessionsFromSets() output, newest first
 * @param ctx      { inDeficit: bool, phase: 'menstrual'|'follicular'|'ovulatory'|'luteal'|'late_luteal'|null }
 * @returns { action, weight, reps, sets:[{weight,reps}], headline, detail, lastSummary, stalled }
 */
export function suggest(ex, history = [], ctx = {}) {
  const n = ex.sets || 3;
  const lo = ex.rep_min || 8;
  const hi = ex.rep_max || 12;
  const inc = Number(ex.increment) || 0;
  const assisted = ex.kind === 'assisted';
  const bodyweight = ex.kind === 'bodyweight';
  const plan = (weight, reps) => Array.from({ length: n }, () => ({ weight, reps }));
  const unit = bodyweight ? (w) => (w > 0 ? `BW+${fmtW(w)}kg` : 'BW') : assisted ? (w) => `${fmtW(w)}kg assist` : (w) => `${fmtW(w)}kg`;

  if (!history.length) {
    const w = Number(ex.start_weight) || 0;
    return {
      action: 'start', weight: w, reps: lo, sets: plan(w, lo), stalled: false,
      headline: w || bodyweight ? `Start: ${unit(w)} × ${lo}` : `Find a weight you can do ${lo}–${hi} reps with`,
      detail: `Aim for ${n} sets of ${lo}–${hi} with 1–2 reps left in the tank.`,
      lastSummary: null,
    };
  }

  const last = history[0];
  const w = topWeight(last, assisted);
  const work = setsAt(last, w);
  const reps = work.map((x) => x.reps);
  const lastSummary = `${unit(w)} × ${reps.join(', ')}`;
  const allTop = work.length >= n && reps.every((r) => r >= hi);
  const allIn = work.length >= n && reps.every((r) => r >= lo);
  const rirs = work.map((x) => x.rir).filter((x) => x !== null && x !== undefined);
  const easy = rirs.length === work.length && rirs.length > 0 && rirs.every((r) => r >= 3);

  // Stall: best e1RM of last 3 sessions not better than the 3 before (needs 6 sessions)
  let stalled = false;
  const window = ctx.inDeficit ? 4 : 3;
  if (history.length >= window * 2) {
    const recent = Math.max(...history.slice(0, window).map(bestE1rm));
    const before = Math.max(...history.slice(window, window * 2).map(bestE1rm));
    stalled = recent <= before * 1.005;
  }

  const phaseNote =
    ctx.phase === 'late_luteal' || ctx.phase === 'menstrual'
      ? ' If you feel flat today, matching last time is a win — don\'t force a jump.'
      : ctx.phase === 'follicular' || ctx.phase === 'ovulatory'
        ? ' Good phase to push — many people feel strongest now.'
        : '';

  let out;
  if (allTop) {
    let nw;
    if (assisted) nw = Math.max(0, roundTo(w - (inc || 5), inc || 0.5));
    else if (bodyweight && inc === 0) nw = w;
    else nw = roundTo(w + (inc || 2.5) * (easy ? 2 : 1), inc || 0.5);
    if (bodyweight && inc === 0) {
      out = { action: 'reps', weight: w, reps: hi + 1, headline: `Beat ${hi} reps or slow the tempo`, detail: `You hit the top of the range on every set.` };
    } else {
      out = {
        action: 'increase', weight: nw, reps: lo,
        headline: `Go up: ${unit(nw)} × ${lo}`,
        detail: `You hit ${hi}+ on all ${n} sets last time${easy ? ' with reps to spare, so a double jump' : ''}. Reset to ${lo} reps at the new ${assisted ? 'assistance' : 'weight'}.`,
      };
    }
  } else if (allIn || (work.length < n && reps.every((r) => r >= lo))) {
    const target = Math.min(hi, Math.min(...reps) + 1);
    out = {
      action: 'reps', weight: w, reps: target,
      headline: `Same ${assisted ? 'assist' : 'weight'}, chase reps: ${unit(w)} × ${target}`,
      detail: `Add a rep to your weakest set. Move up once every set hits ${hi}.`,
    };
  } else {
    // Missed the bottom of the range. How many sessions in a row at this weight?
    let misses = 0;
    for (const s of history) {
      const sw = topWeight(s, assisted);
      if (sw !== w) break;
      if (setsAt(s, sw).some((x) => x.reps < lo)) misses++;
      else break;
    }
    const limit = ctx.inDeficit ? 3 : 2;
    if (misses >= limit) {
      const nw = assisted ? roundTo(w + (inc || 5), inc || 0.5) : roundTo(w * 0.9, inc || 0.5);
      out = {
        action: 'deload', weight: nw, reps: lo + 2,
        headline: `Back off: ${unit(nw)} × ${lo + 2}`,
        detail: `${misses} sessions in a row under ${lo} reps. A ~10% reset lets you build back with clean reps${ctx.inDeficit ? ' — normal in a deficit' : ''}.`,
      };
    } else {
      out = {
        action: 'hold', weight: w, reps: lo,
        headline: `Hold: ${unit(w)} × ${lo}`,
        detail: `Last time some sets fell under ${lo}. Repeat the weight and own the bottom of the range.`,
      };
    }
  }

  if (stalled && out.action !== 'deload' && out.action !== 'increase') {
    out.detail += ctx.inDeficit
      ? ' Your estimated max has been flat for a while — in a deficit that\'s holding muscle, which is the goal. Prioritise sleep and protein before changing the plan.'
      : ' Your estimated max has been flat for ~6 sessions — consider a swap or a deload week.';
  }
  out.detail += phaseNote;
  return { ...out, sets: plan(out.weight, out.reps), lastSummary, stalled };
}

/** Personal records for an exercise from its sessions. */
export function prs(history) {
  let heaviest = null, best = null;
  for (const s of history) for (const x of s.sets) {
    if (!heaviest || x.weight > heaviest.weight || (x.weight === heaviest.weight && x.reps > heaviest.reps)) heaviest = { ...x, date: s.date };
    const e = e1rm(x.weight, x.reps);
    if (!best || e > best.e1rm) best = { ...x, e1rm: e, date: s.date };
  }
  return { heaviest, best };
}
