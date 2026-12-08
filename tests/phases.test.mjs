import assert from 'node:assert/strict';
import { phaseAt, baseKcal, planWeeks, suggestCut } from '../src/engines/phases.js';
import { withPhase, dayTarget } from '../src/engines/energy.js';
import { measuredEnergy } from '../src/engines/body.js';
import { groupOf, sessionName, exerciseCatalog } from '../src/engines/library.js';
import { addDays } from '../src/lib/dates.js';

// taper: 8-week cut 2000 → 1800 stepping every 2 weeks
const cut = { id: 'c', kind: 'cut', start_date: '2026-11-02', end_date: '2026-12-27', kcal_start: 2000, kcal_end: 1800, step_weeks: 2 };
const plan = planWeeks(cut).map((w) => w.kcal);
console.log('plan', plan.join(' '));
assert.deepEqual(plan, [2000, 2000, 1950, 1950, 1850, 1850, 1800, 1800]);
assert.equal(baseKcal({ ...cut, step_weeks: 1 }, '2026-12-21'), 1800);
// maintenance week inside the cut wins
const brk = { id: 'm', kind: 'maintain', start_date: '2026-12-07', end_date: '2026-12-13' };
assert.equal(phaseAt([cut, brk], '2026-12-09').kind, 'maintain');
assert.equal(phaseAt([cut, brk], '2026-12-15').kind, 'cut');
assert.equal(phaseAt([cut, brk], '2026-12-15').week, 7);
assert.equal(phaseAt([cut], '2027-01-05'), null);
const s = suggestCut({ maintenance: 2250, bmr: 1360, weeks: 8 });
console.log('suggested', s);
assert.ok(s.kcal_start === 1900 && s.kcal_end === 1650);
assert.ok(suggestCut({ maintenance: 1700, bmr: 1360, weeks: 8 }).kcal_end >= 1450); // never below BMR+100

// withPhase: weekly plan number on a typical day, more on a busy day, maintenance week = burn
const prof = { height_cm: 163, birth_year: 2005, sex: 'female', goal: 'cut', deficit_kcal: 400 };
const raw = (steps, w = []) => dayTarget({ profile: prof, weight: 60, steps, workouts: w });
const typical = raw(18000).burned;
const p = phaseAt([cut], '2026-11-30');
const quiet = withPhase(raw(9000), { phase: p, typicalBurn: typical, profile: prof, weight: 60 });
const usual = withPhase(raw(18000), { phase: p, typicalBurn: typical, profile: prof, weight: 60 });
const busy = withPhase(raw(22000, [{ kind: 'squash', title: 'Squash', duration_min: 75, finished: true }]), { phase: p, typicalBurn: typical, profile: prof, weight: 60 });
console.log('cut wk', p.week, 'quiet', quiet.kcal, 'usual', usual.kcal, 'busy', busy.kcal);
assert.ok(usual.kcal === p.base && quiet.kcal === p.base); // normal days: the plan number
assert.ok(usual.low === p.base - 300 && usual.high === p.base + 200);
const run21 = withPhase(raw(30000, [{ kind: 'run', title: '21 km run', distance_km: 21, duration_min: 130, finished: true }]), { phase: p, typicalBurn: typical, profile: prof, weight: 60 });
console.log('busy', busy.kcal, '21k', run21.kcal, run21.fuel);
assert.ok(busy.kcal >= p.base && busy.kcal - p.base <= 300);
assert.ok(run21.fuel >= 200 && run21.fuel <= 700 && run21.high >= p.base + 400);
import { bmr } from '../src/engines/body.js';
assert.equal(bmr({ weight: 60, height_cm: 163, birth_year: 2005, sex: 'female', resting_kcal: 1650 }), 1650);
const m = withPhase(raw(18000), { phase: phaseAt([cut, brk], '2026-12-09'), typicalBurn: typical, profile: prof, weight: 60 });
assert.equal(m.kcal, Math.round(raw(18000).burned / 10) * 10);
assert.ok(usual.protein === 120 && usual.carbs > 0);
// an active phase wins over Settings: fixed kcal, flat targets, deficit
assert.equal(withPhase(dayTarget({ profile: { ...prof, kcal_target: 1700 }, weight: 60, steps: 18000 }), { phase: p, profile: { ...prof, kcal_target: 1700 } }).kcal, p.base);
assert.equal(withPhase(dayTarget({ profile: { ...prof, dynamic_targets: false, deficit_kcal: 500 }, weight: 60, steps: 18000 }), { phase: p, profile: prof }).kcal, p.base);

// measuredEnergy: 2000 kcal/day while losing 0.5 kg/week → maintenance ≈ 2550
const end = '2026-11-30';
const food = Array.from({ length: 21 }, (_, i) => ({ date: addDays(end, -(i + 1)), kcal: 2000 }));
food.push({ date: end, kcal: 400 }); // today's half-logged day must be ignored
const wi = Array.from({ length: 10 }, (_, i) => ({ date: addDays(end, -i * 2), weight_kg: 60 + (i * 2) * (0.5 / 7) }));
const me = measuredEnergy(food, wi, end);
console.log('measured', me);
assert.ok(Math.abs(me.tdee - 2550) < 40 && me.confidence > 0.8);
assert.equal(measuredEnergy(food.slice(0, 4), wi, end), null); // too little data

// library
assert.equal(groupOf('Lateral Raise'), 'shoulders'); assert.equal(groupOf('Hammer Curl'), 'arms'); assert.equal(groupOf('Hip Abduction'), 'glutes');
assert.equal(groupOf('Chest Supported Row'), 'back'); assert.equal(groupOf('Leg Press'), 'quads'); assert.equal(groupOf('Face Pull'), 'shoulders');
assert.equal(sessionName([{ name: 'Lat Pulldown' }, { name: 'Incline Dumbbell Press' }, { name: 'Lateral Raise' }]), 'Upper');
assert.equal(sessionName([{ name: 'Hip Thrust' }, { name: 'Squat' }, { name: 'Lat Pulldown' }]), 'Full body');
assert.equal(sessionName([{ name: 'Hip Thrust' }, { name: 'Cable Kickback' }]), 'Glutes');
const cat = exerciseCatalog([{ exercises: [{ name: 'Hip Thrust', sets: 3, rep_min: 8, rep_max: 12, increment: 5 }] }], [{ exercise: 'Zercher Squat' }]);
assert.equal(cat.find((x) => x.name === 'Hip Thrust').source, 'split');
assert.equal(cat.find((x) => x.name === 'Zercher Squat').group, 'quads');
console.log('PHASES OK');
