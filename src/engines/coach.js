// Turns the logs into decisions: readiness/recovery, energy balance, and short signals.
// Everything here is rule-based and runs instantly — the AI coach is optional on top.
import { addDays, diffDays } from '../lib/dates.js';
import { sessionKcal, stepsKcal } from './energy.js';
import { dailyTotals, exerciseStatus } from './insights.js';
import { weeklyRate } from './body.js';
import { nextPeriod } from './cycle.js';

const avg = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const round = (x, n = 0) => Math.round(x * 10 ** n) / 10 ** n;

/** Net activity kcal for one day (sessions + steps above baseline) — our "training load". */
export function dayLoad(date, workouts, dayStats, weight) {
  const ws = workouts.filter((w) => w.date === date && w.finished);
  const steps = dayStats.find((d) => d.date === date)?.steps;
  const s = ws.reduce((a, w) => a + sessionKcal(w, weight).kcal, 0);
  return { load: s + (steps ? stepsKcal(steps, ws, weight) : 0), sessions: ws, sessionLoad: s };
}

/**
 * Readiness for `date` (0–100) from: load spike vs your 4-week norm, yesterday's size,
 * days without rest, recent energy balance, protein, and cycle phase.
 */
export function readiness({ date, workouts, days = [], food, tgtFor, phase, weight, tgt }) {
  const w = weight || 60;
  const past = (n) => Array.from({ length: n }, (_, i) => addDays(date, -(i + 1)));
  const loads = past(28).map((d) => ({ d, ...dayLoad(d, workouts, days, w) }));
  const active = loads.filter((x) => x.sessions.length).length;
  if (active < 3) return null; // not enough history to judge

  const acute = avg(loads.slice(0, 7).map((x) => x.load));
  const chronic = avg(loads.map((x) => x.load)) || 1;
  const ratio = acute / chronic;
  const y = loads[0];
  let streak = 0;
  for (const x of loads) { if (x.sessionLoad >= 200) streak++; else break; } // walk-only / light days count as rest

  const totals = dailyTotals(food);
  const recentFood = past(3).map((d) => totals.find((t) => t.date === d)).filter((t) => t && t.kcal > 300);
  const balance = recentFood.length >= 2 ? avg(recentFood.map((t) => t.kcal - tgtFor(t.date).burned)) : null;
  const prot = recentFood.filter((t) => t.macrosKnown);
  const protAvg = prot.length >= 2 ? avg(prot.map((t) => t.protein)) : null;

  let score = 85;
  const reasons = [];
  if (ratio > 1.5) { score -= 30; reasons.push(`Load ${Math.round((ratio - 1) * 100)}% above your 4-week norm`); }
  else if (ratio > 1.25) { score -= 15; reasons.push(`Load ${Math.round((ratio - 1) * 100)}% above your 4-week norm`); }
  else if (ratio < 0.75) { score += 5; reasons.push('Lighter week than usual'); }
  if (y.load > chronic * 1.8 && y.sessionLoad > 300) {
    score -= 15;
    const biggest = [...y.sessions].sort((a, b) => sessionKcal(b, w).kcal - sessionKcal(a, w).kcal)[0];
    reasons.push(`Big day yesterday${biggest ? ` (${biggest.title})` : ''}`);
  }
  if (streak >= 5) { score -= 10; reasons.push(`${streak >= 28 ? '28+' : streak} days without a rest day`); }
  if (balance !== null && balance < -1100) { score -= 22; reasons.push(`3-day deficit ${Math.round(-balance)} kcal/day`); }
  else if (balance !== null && balance < -750) { score -= 12; reasons.push(`3-day deficit ${Math.round(-balance)} kcal/day`); }
  if (protAvg !== null && tgt?.protein && protAvg < tgt.protein * 0.8) { score -= 5; reasons.push(`Protein ${Math.round(protAvg)}g avg`); }
  if (phase && (phase.phase === 'late_luteal' || phase.phase === 'menstrual')) { score -= 5; reasons.push(phase.label); }
  const am = days.find((d) => d.date === date);
  if (am?.sleep_h != null && am.sleep_h < 6) { score -= 10; reasons.push(`Slept ${am.sleep_h}h`); }
  if (am?.energy != null && am.energy <= 2) { score -= 10; reasons.push('Low energy this morning'); }
  if (am?.sleep_h >= 8 && am?.energy >= 4) { score += 5; reasons.push('Slept well, feeling good'); }
  score = Math.max(20, Math.min(100, Math.round(score)));
  if (!reasons.length) reasons.push('Load in your normal range');

  const level = score >= 75 ? 'push' : score >= 55 ? 'steady' : 'recover';
  const copy = {
    push: ['Ready to push', 'Heavy lifts or a hard run both fit today.'],
    steady: ['Train, hold volume', 'Lift as usual; skip extra squash or run volume.'],
    recover: ['Recovery day', 'Walk, mobility or rest. Eat near maintenance.'],
  }[level];
  return { score, level, title: copy[0], plan: copy[1], reasons, ratio: round(ratio, 2), streak, balance: balance === null ? null : Math.round(balance) };
}

/** Days since each split day was trained, freshest first. */
export function freshness(splits, workouts, date) {
  return splits.map((s) => {
    const last = workouts.filter((w) => w.split_day_id === s.id && w.finished && w.date <= date).map((w) => w.date).sort().pop();
    return { id: s.id, name: s.name, color: s.color, days: last ? diffDays(date, last) : null };
  }).sort((a, b) => (b.days ?? 999) - (a.days ?? 999));
}

/** Last 7 complete days: intake vs estimated burn, and whether the scale agrees. */
export function energyWeek({ date, food, tgtFor, tr, phase }) {
  const totals = dailyTotals(food);
  const list = Array.from({ length: 7 }, (_, i) => addDays(date, i - 7)).map((d) => {
    const t = totals.find((x) => x.date === d);
    const intake = t && t.kcal > 300 ? Math.round(t.kcal) : null;
    return { date: d, intake, burn: tgtFor(d).burned, target: tgtFor(d).kcal };
  });
  const logged = list.filter((x) => x.intake !== null);
  const avgBalance = logged.length ? Math.round(avg(logged.map((x) => x.intake - x.burn))) : null;
  const expected = avgBalance !== null ? round((avgBalance * 7) / 7700, 2) : null;
  const actual = weeklyRate(tr);
  let note = null;
  if (logged.length >= 4 && expected !== null && actual !== null) {
    if (expected < -0.15 && actual > expected + 0.35) {
      note = phase && (phase.phase === 'late_luteal' || phase.phase === 'menstrual')
        ? 'Scale is behind your logs — likely cycle water. Recheck after your period.'
        : 'Scale is dropping slower than your logs predict — some intake may be unlogged.';
    } else if (actual < expected - 0.35) {
      note = 'Losing faster than your logs predict — burn is probably higher than estimated.';
    } else note = 'Logs and scale agree.';
  }
  return { days: list, logged: logged.length, avgBalance, expected, actual, note };
}

/** Short, ranked signals. Max 5. No fluff. */
export function signals({ date, profile, splits, workouts, sets, food, days = [], tgt, tgtFor, ctx, tr, stats, weight }) {
  const out = [];
  const totals = dailyTotals(food);
  const y = addDays(date, -1);

  // 1. under-fuelled after a hard day
  const yl = dayLoad(y, workouts, days, weight || 60);
  const yt = totals.find((t) => t.date === y);
  if (yl.sessionLoad > 500 && yt && yt.kcal > 300) {
    const gap = Math.round(yt.kcal - tgtFor(y).burned);
    if (gap < -800) out.push({ tone: 'warn', title: `Under-fuelled after ${yl.sessions.map((s) => s.title).join(' + ')}`, detail: `${-gap} kcal short yesterday. Eat at least ${tgtFor(date).burned?.toLocaleString('en-IN')} today.` });
  }

  // 2. protein
  const last7 = totals.filter((d) => d.date >= addDays(date, -7) && d.date < date && d.macrosKnown && d.kcal > 300);
  if (last7.length >= 3 && tgt?.protein) {
    const p = Math.round(avg(last7.map((d) => d.protein)));
    if (p < tgt.protein * 0.85) out.push({ tone: 'warn', title: `Protein ${p}g avg — target ${tgt.protein}g`, detail: `Add ${Math.round((tgt.protein - p) / 5) * 5}g a day: whey, curd, eggs or paneer.` });
  }

  // 3. weight rate
  const rate = weeklyRate(tr);
  const lw = tr.length ? tr[tr.length - 1].trend : null;
  if (rate !== null && lw && profile?.goal === 'cut') {
    const pct = (rate / lw) * 100;
    if (pct < -1) out.push({ tone: 'warn', title: `Losing ${-rate} kg/wk — too fast`, detail: 'Add ~200 kcal, mostly carbs around training.' });
    else if (pct > -0.15 && tr.length >= 21) {
      const water = ctx?.phase === 'late_luteal' || ctx?.phase === 'menstrual';
      out.push({ tone: water ? 'info' : 'warn', title: `Weight flat (${rate >= 0 ? '+' : ''}${rate} kg/wk)`, detail: water ? 'Pre-period water. Recheck after.' : 'Trim ~150 kcal or add 3k steps a day for 2 weeks.' });
    }
  }

  // 4. progression
  const status = exerciseStatus(splits, sets, ctx);
  const ready = status.filter((s) => s.sug.action === 'increase');
  if (ready.length) out.push({ tone: 'good', title: `Add weight: ${ready.slice(0, 3).map((s) => s.ex.name).join(', ')}${ready.length > 3 ? ` +${ready.length - 3}` : ''}`, detail: ready.slice(0, 3).map((s) => `${s.ex.name} ${s.sug.weight}kg×${s.sug.reps}`).join(' · ') });
  const stalled = status.filter((s) => s.sug.stalled);
  if (stalled.length) out.push({ tone: 'info', title: `Plateau: ${stalled.slice(0, 2).map((s) => s.ex.name).join(', ')}`, detail: ctx?.inDeficit ? 'Holding strength in a deficit is fine. Change rep range if it lasts 3 more weeks.' : 'Try a variation or a new rep range.' });

  // 5. neglected day
  const fr = freshness(splits, workouts, date).filter((f) => f.days !== null && f.days >= 9);
  if (fr.length) out.push({ tone: 'info', title: `${fr[0].name}: ${fr[0].days} days ago`, detail: 'Longest gap in your split.' });

  // 6. cycle
  if (stats) {
    const np = nextPeriod(stats, date);
    if (np && np.inDays >= 0 && np.inDays <= 3) out.push({ tone: 'info', title: `Period in ~${np.inDays} day${np.inDays === 1 ? '' : 's'}`, detail: 'Expect +0.5–2 kg water on the scale.' });
  }

  // 7. logging gaps that weaken the numbers
  if (!days.find((d) => d.date === y) && workouts.some((w) => w.date >= addDays(date, -14))) out.push({ tone: 'info', title: 'Yesterday\'s steps missing', detail: 'Burn and readiness are less accurate without them.', action: 'steps' });

  return out.slice(0, 5);
}
