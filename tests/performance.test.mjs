import assert from 'node:assert/strict';
import { vdotOf, predictTime, trainingPaces, fmtPace, fmtTime, runReport } from '../src/engines/running.js';
import { musclesOf, weeklySets, strengthReport } from '../src/engines/strength.js';
import { whatsWorking, sessionScores } from '../src/engines/patterns.js';
import { seed } from './seed.mjs';
import { today, addDays } from '../src/lib/dates.js';
import { dayTarget } from '../src/engines/energy.js';

// Daniels reference points: 5K 25:12 ≈ VDOT 38, 10K 50:03 ≈ VDOT 40, 5K 20:39 ≈ VDOT 48
const near = (a, b, tol, m) => assert.ok(Math.abs(a - b) <= tol, `${m}: ${a} vs ${b}`);
near(vdotOf(5, 25.2), 38, 0.6, '5k 25:12'); near(vdotOf(10, 50.05), 40, 0.6, '10k 50:03'); near(vdotOf(5, 20.65), 48, 0.6, '5k 20:39');
near(predictTime(38, 5), 25.2, 0.3, 'predict 5k@38'); near(predictTime(50, 21.0975), 91.6, 1, 'half@50 ≈ 1:31:35 (Daniels table)');
const p = trainingPaces(38); console.log('VDOT 38 paces E', fmtPace(p.easy[0]), '-', fmtPace(p.easy[1]), 'T', fmtPace(p.threshold), 'I', fmtPace(p.interval));
near(p.threshold, 5.13, 0.1, 'T pace @38 ≈ 5:08/km'); near(p.interval, 4.77, 0.1, 'I pace @38'); assert.equal(fmtTime(25.2), '25:12');
assert.equal(vdotOf(5, 60), null); // walking pace → ignored

// muscle mapping for her split
const m = (n) => musclesOf(n).primary.join('+');
assert.equal(m('Hip Thrust'), 'glutes'); assert.equal(m('Romanian Deadlift'), 'hamstrings+glutes'); assert.equal(m('Lateral Raise'), 'side delts');
assert.equal(m('Flat Dumbbell Press'), 'chest'); assert.equal(m('Dumbbell Shoulder Press'), 'front delts'); assert.equal(m('Overhead Tricep Extension'), 'triceps');
assert.equal(m('Leg Curl'), 'hamstrings'); assert.equal(m('Dumbbell Curl'), 'biceps'); assert.equal(m('Rear Delt Fly'), 'rear delts'); assert.equal(m('Step Up'), 'quads+glutes');

const db = seed(); const date = today();
// give seed runs durations + RPE so running analytics have data
const runs = db.workouts.map((w) => (w.kind === 'run' ? { ...w, rpe: 6 } : w));
const rr = runReport(runs, date);
console.log('run VDOT', rr.vdot, rr.vo2Band, rr.predictions.map((x) => `${x.label} ${fmtTime(x.time)}`).join(', '), rr.tips.map((t) => t.title));
assert.ok(rr.vdot > 25 && rr.vdot < 50);
assert.ok(rr.tips.some((t) => /medium-hard|threshold/.test(t.title)));

const sr = strengthReport({ sets: db.lift_sets, workouts: db.workouts, date, weight: 60, inDeficit: true });
console.log('volume', sr.volume.filter((v) => v.sets).map((v) => `${v.muscle}:${v.sets}`).join(' '));
console.log('strength tips', sr.tips.map((t) => t.title));
assert.ok(sr.trends.length >= 10);
assert.ok(sr.ratios.some((r) => /Hip Thrust/.test(r.exercise)));
assert.ok(weeklySets(db.lift_sets, date).find((v) => v.muscle === 'glutes').sets > 0);

const sc = sessionScores(db.workouts, db.lift_sets);
assert.ok(sc.filter((s) => s.score).length > 5);
// synthetic: sessions after good sleep are stronger → must be found
const days = db.workouts.filter((w) => w.kind === 'lift').map((w, i) => ({ date: w.date, sleep_h: i % 2 ? 8 : 5.5 }));
const sets2 = db.lift_sets.map((s) => {
  const slept = days.find((d) => d.date === s.date)?.sleep_h === 8;
  return { ...s, weight: Number(s.weight) * (slept ? 1.06 : 0.97) };
});
const profile = db.profiles[0];
const tgtFor = (d) => dayTarget({ profile, weight: 60, workouts: [], steps: 15000 });
const ww = whatsWorking({ workouts: db.workouts, sets: sets2, food: db.food_entries, days, tgtFor, stats: null });
console.log('findings', ww.findings.map((f) => f.title + ' (' + f.detail + ')'));
assert.ok(ww.findings.some((f) => f.key === 'sleep' && /slept 7h\+/.test(f.title)));
console.log('PERFORMANCE OK');
