import assert from 'node:assert/strict';
import { seed } from './seed.mjs';
import { readiness, freshness, energyWeek, signals, dayLoad } from '../src/engines/coach.js';
import { dayTarget } from '../src/engines/energy.js';
import { trend } from '../src/engines/body.js';
import { today, addDays } from '../src/lib/dates.js';

const db = seed(); const profile = db.profiles[0]; const date = today();
const tgtFor = (d) => dayTarget({ profile, weight: 60, workouts: db.workouts.filter((w) => w.date === d && w.finished), steps: db.day_stats.find((x) => x.date === d)?.steps ?? null, typicalSteps: 18000 });
const tgt = tgtFor(date);
const r = readiness({ date, workouts: db.workouts, days: db.day_stats, food: db.food_entries, tgtFor, phase: null, weight: 60, tgt });
console.log('readiness', r.score, r.level, r.reasons);
assert.ok(r.score >= 20 && r.score <= 100 && ['push', 'steady', 'recover'].includes(r.level));

// a monster day yesterday + big deficit should drop readiness
const w2 = [...db.workouts, { id: 'x', date: addDays(date, -1), kind: 'run', title: '21 km run', distance_km: 21, finished: true }];
const f2 = db.food_entries.filter((f) => f.date !== addDays(date, -1)).concat([{ date: addDays(date, -1), kcal: 1200, protein: 60, carbs: 150, fat: 30 }]);
const tgt2 = (d) => dayTarget({ profile, weight: 60, workouts: w2.filter((w) => w.date === d), steps: 20000 });
const r2 = readiness({ date, workouts: w2, days: db.day_stats, food: f2, tgtFor: tgt2, phase: null, weight: 60, tgt });
console.log('after 21k on 1200 kcal', r2.score, r2.reasons);
assert.ok(r2.score < r.score);
assert.ok(r2.reasons.some((x) => /Big day yesterday/.test(x)));
const s2 = signals({ date, profile, splits: db.split_days, workouts: w2, sets: db.lift_sets, food: f2, days: db.day_stats, tgt, tgtFor: tgt2, ctx: { inDeficit: true }, tr: trend(db.weigh_ins), stats: null, weight: 60 });
console.log('signals', s2.map((s) => s.title));
assert.match(s2[0].title, /Under-fuelled after .*21 km run/);

const fr = freshness(db.split_days, db.workouts, date);
assert.equal(fr.length, 4); assert.ok(fr[0].days >= fr[fr.length - 1].days);
const wk = energyWeek({ date, food: db.food_entries, tgtFor, tr: trend(db.weigh_ins), phase: null });
console.log('energy week', wk.avgBalance, wk.expected, wk.actual, wk.note);
assert.equal(wk.days.length, 7);
assert.ok(dayLoad(addDays(date, -1), w2, db.day_stats, 60).load > 1000);
console.log('COACH OK');
