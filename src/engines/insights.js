// Rule-based insights (always on, no AI needed) + a compact summary the AI coach reads.
import { addDays, diffDays, today as todayStr } from '../lib/dates.js';
import { suggest, sessionsFromSets, bestE1rm } from './progression.js';
import { trend, weeklyRate } from './body.js';
import { cycleStats, phaseOn, nextPeriod } from './cycle.js';

export function dailyTotals(food) {
  const m = new Map();
  for (const f of food) {
    const d = m.get(f.date) || { date: f.date, kcal: 0, protein: 0, carbs: 0, fat: 0, macrosKnown: false };
    if (Number(f.protein) > 0 || Number(f.carbs) > 0) d.macrosKnown = true;
    d.kcal += Number(f.kcal) || 0; d.protein += Number(f.protein) || 0;
    d.carbs += Number(f.carbs) || 0; d.fat += Number(f.fat) || 0;
    m.set(f.date, d);
  }
  return [...m.values()].sort((a, b) => (a.date < b.date ? -1 : 1));
}

/** For each exercise in the split, current suggestion. */
export function exerciseStatus(splits, sets, ctx) {
  const byEx = new Map();
  for (const s of sets) {
    if (!byEx.has(s.exercise)) byEx.set(s.exercise, []);
    byEx.get(s.exercise).push(s);
  }
  const out = [];
  for (const day of splits) for (const ex of day.exercises || []) {
    const hist = sessionsFromSets(byEx.get(ex.name) || []);
    out.push({ day: day.name, ex, hist, sug: suggest(ex, hist, ctx) });
  }
  return out;
}

export function buildContext({ profile, periods, weighIns, date = todayStr() }) {
  const stats = profile?.track_cycle ? cycleStats(periods || [], profile) : null;
  const phase = stats ? phaseOn(date, stats) : null;
  const tr = trend(weighIns || []);
  return {
    stats, phase, tr,
    ctx: { inDeficit: profile?.goal === 'cut', phase: phase?.phase || null },
    latestWeight: tr.length ? tr[tr.length - 1].trend : null,
  };
}

export function insights({ profile, splits, workouts, sets, food, weighIns, periods, tgt, tgtFor }) {
  const date = todayStr();
  const out = [];
  const { stats, phase, tr, ctx, latestWeight } = buildContext({ profile, periods, weighIns });
  const days = dailyTotals(food);
  const last7 = days.filter((d) => d.date > addDays(date, -7) && d.date < date && d.kcal > 300);

  // 1 — protein
  const withMacros = last7.filter((d) => d.macrosKnown);
  if (withMacros.length >= 3 && tgt?.protein) {
    const p = withMacros.reduce((a, d) => a + d.protein, 0) / withMacros.length;
    if (p < tgt.protein * 0.85) {
      out.push({ tone: 'warn', title: `Protein is low: ~${Math.round(p)}g/day vs ${tgt.protein}g`,
        detail: 'In a deficit, protein is what tells your body to keep muscle. An extra scoop of whey or 200g Greek yogurt closes most of the gap.' });
    } else {
      out.push({ tone: 'good', title: `Protein on point (~${Math.round(p)}g/day)`, detail: 'Keep it there — it is the biggest lever for keeping muscle while cutting.' });
    }
  }
  // 2 — calories
  if (last7.length >= 3 && tgt?.kcal) {
    const k = last7.reduce((a, d) => a + d.kcal, 0) / last7.length;
    const t = tgtFor ? last7.reduce((a, d) => a + tgtFor(d.date).kcal, 0) / last7.length : tgt.kcal;
    const diff = Math.round(k - t);
    if (Math.abs(diff) > t * 0.1) {
      out.push({ tone: diff > 0 ? 'warn' : 'info',
        title: `Averaging ${Math.round(k)} kcal (${diff > 0 ? '+' : ''}${diff} vs target)`,
        detail: diff > 0 ? 'Consistently over target — check for untracked snacks, oils and drinks.' : 'Well under what your steps and sessions burn. Gaps this big cost muscle and recovery — especially on long-run and squash days.' });
    }
  }
  // 3 — logging adherence
  const logged = days.filter((d) => d.date > addDays(date, -7) && d.date < date).length;
  if (logged < 4 && food.length) out.push({ tone: 'info', title: `Food logged ${logged}/7 days`, detail: 'Trends get reliable at ~5 days a week. Saved meals make it a one-tap job.' });

  // 4 — weight rate
  const rate = weeklyRate(tr);
  if (rate !== null && latestWeight) {
    const pct = (rate / latestWeight) * 100;
    if (profile?.goal === 'cut') {
      if (pct < -1) out.push({ tone: 'warn', title: `Losing fast: ${rate} kg/week`, detail: 'Over ~1% of bodyweight a week risks muscle. Consider adding 150–250 kcal, mostly carbs around training.' });
      else if (pct <= -0.2) out.push({ tone: 'good', title: `Steady cut: ${rate} kg/week`, detail: 'Right in the sweet spot (0.25–1%/week). Don\'t change anything.' });
      else if (tr.length >= 21) {
        const water = phase && (phase.phase === 'late_luteal' || phase.phase === 'menstrual');
        out.push({ tone: water ? 'info' : 'warn', title: `Trend flat (${rate >= 0 ? '+' : ''}${rate} kg/week)`,
          detail: water ? 'You\'re in the pre-period / period window — water retention commonly hides fat loss. Re-check after your period.' : 'If logging is accurate, drop ~150 kcal or add a walk/day. Give it 2 weeks before judging.' });
      }
    }
  } else if (profile?.goal === 'cut' && (weighIns || []).length < 3) {
    out.push({ tone: 'info', title: 'Weigh in a few mornings a week', detail: 'The app smooths daily noise into a trend — single weigh-ins don\'t matter, the trend does.' });
  }

  // 5 — progression
  const status = exerciseStatus(splits, sets, ctx);
  const ready = status.filter((s) => s.sug.action === 'increase');
  if (ready.length) out.push({ tone: 'good', title: `Ready to go up: ${ready.slice(0, 3).map((s) => s.ex.name).join(', ')}${ready.length > 3 ? ` +${ready.length - 3}` : ''}`,
    detail: ready.slice(0, 4).map((s) => `${s.ex.name}: ${s.sug.headline.replace('Go up: ', '')}`).join(' · ') });
  const stalled = status.filter((s) => s.sug.stalled);
  if (stalled.length) out.push({ tone: 'info', title: `Plateaued: ${stalled.map((s) => s.ex.name).slice(0, 3).join(', ')}`,
    detail: ctx.inDeficit ? 'Holding strength in a deficit is a success. If it drags past 3 more weeks, swap the variation or rep range.' : 'Try a variation, a new rep range, or a deload week.' });

  // 6 — neglected split days
  const lifts = workouts.filter((w) => w.kind === 'lift' && w.finished);
  for (const d of splits) {
    const lastDone = lifts.filter((w) => w.split_day_id === d.id).map((w) => w.date).sort().pop();
    if (lastDone && diffDays(date, lastDone) >= 10) out.push({ tone: 'info', title: `${d.name}: last done ${diffDays(date, lastDone)} days ago`, detail: 'Worth getting back into the rotation.' });
  }

  // 7 — cycle heads-up
  if (stats) {
    const np = nextPeriod(stats, date);
    if (np && np.inDays <= 4 && np.inDays >= 0) out.push({ tone: 'info', title: `Period likely in ~${np.inDays} day${np.inDays === 1 ? '' : 's'}`, detail: 'Scale may jump from water. Training: match last week rather than forcing PRs if energy is low.' });
  }
  return out;
}

/** Compact JSON for the AI coach. No raw logs — just the shape of things. */
export function coachSummary({ profile, splits, workouts, sets, food, weighIns, periods, tgt, tgtFor, days: dayStats }) {
  const date = todayStr();
  const { phase, stats, tr, ctx, latestWeight } = buildContext({ profile, periods, weighIns });
  const status = exerciseStatus(splits, sets, ctx);
  const days = dailyTotals(food).filter((d) => d.date >= addDays(date, -14));
  const since = addDays(date, -28);
  const recent = workouts.filter((w) => w.date >= since && w.finished);
  const count = (k) => recent.filter((w) => w.kind === k).length;
  return {
    today: date,
    goal: profile?.goal, sex: profile?.sex,
    targets: tgt && { kcal: tgt.kcal, protein: tgt.protein, carbs: tgt.carbs, fat: tgt.fat },
    weight: latestWeight && { trend_kg: latestWeight, kg_per_week: weeklyRate(tr), weigh_ins: (weighIns || []).length },
    cycle: phase ? { phase: phase.label, day: phase.day, avg_length: stats.avg, next_period_in_days: nextPeriod(stats, date)?.inDays } : null,
    last_28_days: {
      lifts: count('lift'), runs: count('run'), squash: count('squash'), other: recent.length - count('lift') - count('run') - count('squash'),
      run_km: Math.round(recent.filter((w) => w.kind === 'run').reduce((a, w) => a + (Number(w.distance_km) || 0), 0) * 10) / 10,
    },
    nutrition_last_14_days: days.map((d) => ({ date: d.date, kcal: Math.round(d.kcal), protein: d.macrosKnown ? Math.round(d.protein) : null, est_burned: tgtFor ? tgtFor(d.date).burned : undefined, target: tgtFor ? tgtFor(d.date).kcal : undefined })),
    steps_last_14_days: (dayStats || []).filter((d) => d.date >= addDays(date, -14) && d.steps).map((d) => ({ date: d.date, steps: d.steps })),
    lifts: status.map((s) => ({
      day: s.day, exercise: s.ex.name, rep_range: `${s.ex.rep_min}-${s.ex.rep_max}`,
      last_sessions: s.hist.slice(0, 4).map((h) => ({ date: h.date, sets: h.sets.map((x) => `${x.weight}x${x.reps}`).join(' '), e1rm: Math.round(bestE1rm(h)) })),
      engine_suggestion: s.sug.headline, stalled: s.sug.stalled,
    })).filter((x) => x.last_sessions.length),
  };
}
