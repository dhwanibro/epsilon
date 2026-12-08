// "What's working": links how each session went (performance + how it felt) to what came before it —
// fuelling, protein, sleep, steps, rest days, cycle phase. Small samples, so we only report
// differences that are reasonably large and backed by ≥3 sessions on each side, and say so.
import { addDays, diffDays } from '../lib/dates.js';
import { sessionsFromSets, bestE1rm } from './progression.js';
import { vdotOf } from './running.js';
import { dailyTotals } from './insights.js';
import { phaseOn } from './cycle.js';

/** Performance score per session: 100 = matched your previous best for those lifts / that run. */
export function sessionScores(workouts, sets) {
  const byEx = new Map();
  for (const s of sets) {
    if (!byEx.has(s.exercise)) byEx.set(s.exercise, []);
    byEx.get(s.exercise).push(s);
  }
  const exHist = new Map([...byEx].map(([k, v]) => [k, sessionsFromSets(v).reverse()])); // oldest first
  const out = [];
  for (const w of workouts) {
    if (!w.finished) continue;
    let score = null;
    if (w.kind === 'lift') {
      const parts = [];
      for (const [, hist] of exHist) {
        const i = hist.findIndex((h) => h.workout_id === w.id);
        if (i < 1) continue;
        const prior = Math.max(...hist.slice(Math.max(0, i - 6), i).map(bestE1rm));
        if (prior > 0) parts.push((bestE1rm(hist[i]) / prior) * 100);
      }
      if (parts.length >= 2) score = parts.reduce((a, b) => a + b, 0) / parts.length;
    } else if (w.kind === 'run' && (!w.rpe || w.rpe >= 6)) { // easy runs aren't performance tests
      const v = vdotOf(Number(w.distance_km), Number(w.duration_min));
      if (v) {
        const prior = workouts.filter((r) => r.kind === 'run' && r.date < w.date && r.date >= addDays(w.date, -60))
          .map((r) => vdotOf(Number(r.distance_km), Number(r.duration_min))).filter(Boolean);
        if (prior.length >= 2) score = (v / Math.max(...prior)) * 100;
      }
    }
    if (score !== null || w.feel || w.rpe) out.push({ id: w.id, date: w.date, kind: w.kind, title: w.title, score: score && Math.round(score * 10) / 10, feel: w.feel || null, rpe: w.rpe || null });
  }
  return out;
}

const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;

export function whatsWorking({ workouts, sets, food, days = [], tgtFor, stats }) {
  const scored = sessionScores(workouts, sets);
  const totals = new Map(dailyTotals(food).map((t) => [t.date, t]));
  const dayMap = new Map(days.map((d) => [d.date, d]));

  // context for each session
  const rows = scored.map((s) => {
    const prev = addDays(s.date, -1);
    const pt = totals.get(prev);
    const bal = pt && pt.kcal > 300 ? pt.kcal - tgtFor(prev).burned : null;
    const prot3 = [1, 2, 3].map((i) => totals.get(addDays(s.date, -i))).filter((t) => t && t.macrosKnown);
    const lastActive = workouts.filter((w) => w.finished && w.date < s.date && ['lift', 'run', 'squash'].includes(w.kind)).map((w) => w.date).sort().pop();
    const phase = stats ? phaseOn(s.date, stats) : null;
    return {
      ...s,
      fuelled: bal === null ? null : bal >= -300,
      carbsPrev: pt && pt.macrosKnown ? pt.carbs : null,
      protein: prot3.length >= 2 ? mean(prot3.map((t) => t.protein)) : null,
      sleep: dayMap.get(s.date)?.sleep_h ?? null,       // sleep logged for the night before that day
      energyAM: dayMap.get(s.date)?.energy ?? null,
      stepsPrev: dayMap.get(prev)?.steps ?? null,
      rested: lastActive ? diffDays(s.date, lastActive) >= 2 : null,
      phase: phase ? phase.phase : null,
    };
  });

  const factors = [
    ['fuelled', 'ate near maintenance the day before', 'ran a big deficit the day before', (r) => r.fuelled],
    ['sleep', 'slept 7h+', 'slept under 7h', (r) => (r.sleep == null ? null : r.sleep >= 7)],
    ['carbs', 'had 200g+ carbs the day before', 'had under 200g carbs the day before', (r) => (r.carbsPrev == null ? null : r.carbsPrev >= 200)],
    ['protein', 'averaged 110g+ protein over 3 days', 'averaged under 110g protein', (r) => (r.protein == null ? null : r.protein >= 110)],
    ['rested', 'had a rest day before', 'trained the day before', (r) => r.rested],
    ['steps', 'walked under 15k the day before', 'walked 15k+ the day before', (r) => (r.stepsPrev == null ? null : r.stepsPrev < 15000)],
    ['phase', 'were in the follicular/ovulation phase', 'were in the luteal/period phase', (r) => (r.phase == null ? null : ['follicular', 'ovulatory'].includes(r.phase))],
    ['energyAM', 'woke up with good energy (4–5)', 'woke up low on energy (1–3)', (r) => (r.energyAM == null ? null : r.energyAM >= 4)],
  ];

  const findings = [];
  for (const [key, yes, no, f] of factors) {
    for (const metric of ['score', 'feel']) {
      const a = rows.filter((r) => f(r) === true && r[metric] != null).map((r) => r[metric]);
      const b = rows.filter((r) => f(r) === false && r[metric] != null).map((r) => r[metric]);
      if (a.length < 4 || b.length < 4) continue; // too few sessions to say anything
      const diff = mean(a) - mean(b);
      const big = metric === 'score' ? Math.abs(diff) >= 2 : Math.abs(diff) >= 0.5;
      if (!big) continue;
      const better = diff > 0 ? yes : no;
      findings.push({
        key, metric, n: [a.length, b.length], size: metric === 'score' ? Math.abs(diff) / 2 : Math.abs(diff) / 0.5,
        title: metric === 'score'
          ? `Sessions ${Math.abs(diff).toFixed(1)}% stronger when you ${better}`
          : `Sessions felt ${Math.abs(diff).toFixed(1)} pts better when you ${better}`,
        detail: `${a.length} vs ${b.length} sessions`,
      });
    }
  }
  findings.sort((x, y) => y.size - x.size);
  const seen = new Set();
  const top = findings.filter((f) => (seen.has(f.key) ? false : seen.add(f.key))).slice(0, 4);
  return { findings: top, sessions: rows.length, withScore: rows.filter((r) => r.score != null).length, withFeel: rows.filter((r) => r.feel != null).length, rows };
}
