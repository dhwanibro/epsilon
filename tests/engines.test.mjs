import assert from 'node:assert/strict';
import { suggest, sessionsFromSets } from '../src/engines/progression.js';
import { cycleStats, phaseOn, nextPeriod } from '../src/engines/cycle.js';
import { targets, trend, weeklyRate } from '../src/engines/body.js';
import { stravaActivities, pace } from '../src/engines/stravaCsv.js';
import { PRESETS } from '../src/engines/defaults.js';

const HT = PRESETS.glute4.days[0].exercises[0];
const mk = (date, w, reps, id = date) => reps.map((r, i) => ({ workout_id: id, date, set_no: i + 1, weight: w, reps: r }));

// start
let s = suggest(HT, []);
assert.equal(s.action, 'start'); assert.equal(s.weight, 110); assert.equal(s.sets.length, 3);
// all top -> increase 5
s = suggest(HT, sessionsFromSets(mk('2026-11-01', 110, [12, 12, 12])));
assert.equal(s.action, 'increase'); assert.equal(s.weight, 115); assert.equal(s.reps, 8);
// within -> reps
s = suggest(HT, sessionsFromSets(mk('2026-11-01', 110, [10, 9, 8])));
assert.equal(s.action, 'reps'); assert.equal(s.reps, 9); assert.equal(s.weight, 110);
// one miss -> hold
s = suggest(HT, sessionsFromSets(mk('2026-11-01', 110, [9, 7, 6])));
assert.equal(s.action, 'hold');
// 2 misses (no deficit) -> deload 10% rounded to 5 = 100 (99 -> 100)
let h = sessionsFromSets([...mk('2026-11-01', 110, [8, 7, 6]), ...mk('2026-10-28', 110, [8, 7, 7])]);
assert.equal(suggest(HT, h).action, 'deload'); assert.equal(suggest(HT, h).weight, 100);
// in deficit needs 3
assert.equal(suggest(HT, h, { inDeficit: true }).action, 'hold');
// assisted pull-up: decrease assistance
s = suggest({ name: 'PU', sets: 3, rep_min: 5, rep_max: 10, increment: 5, kind: 'assisted' }, sessionsFromSets(mk('2026-11-01', 20, [10, 10, 10])));
assert.equal(s.weight, 15);
// bodyweight with increment -> add load
s = suggest(PRESETS.glute4.days[2].exercises[0], sessionsFromSets(mk('2026-11-01', 0, [10, 10, 10])));
assert.equal(s.action, 'increase'); assert.equal(s.weight, 2.5); assert.match(s.headline, /BW\+2.5kg/);
// fewer sets logged than target but all within -> reps
s = suggest(HT, sessionsFromSets(mk('2026-11-01', 110, [12, 12])));
assert.equal(s.action, 'reps');
console.log('progression ok', s.headline);

// cycle
const st = cycleStats([{ start_date: '2026-09-01' }, { start_date: '2026-09-29' }, { start_date: '2026-10-28', end_date: '2026-11-01' }], { cycle_length: 28 });
assert.equal(st.avg, 29); assert.equal(st.periodLen, 5);
assert.equal(phaseOn('2026-10-30', st).phase, 'menstrual');
assert.equal(phaseOn('2026-11-04', st).phase, 'follicular');
assert.equal(phaseOn('2026-11-12', st).phase, 'ovulatory'); // day 16, L-14=15 → 14..16
assert.equal(phaseOn('2026-11-20', st).phase, 'luteal');
assert.equal(phaseOn('2026-11-24', st).phase, 'late_luteal');
const p = phaseOn('2026-11-27', st); assert.equal(p.phase, 'menstrual'); assert.equal(p.predicted, true);
assert.equal(nextPeriod(st, '2026-11-04').date, '2026-11-26');
assert.equal(phaseOn('2026-08-01', st), null);
console.log('cycle ok');

// targets: 60kg 165cm female born 2005 moderate cut 400
const t = targets({ height_cm: 165, birth_year: 2005, sex: 'female', activity_level: 'moderate', goal: 'cut', deficit_kcal: 400 }, 60);
console.log('targets', t);
assert.ok(t.kcal > 1500 && t.kcal < 2000); assert.equal(t.protein, 120);
const tr = trend(Array.from({ length: 21 }, (_, i) => ({ date: `2026-10-${String(i + 1).padStart(2, '0')}`, weight_kg: 62 - i * 0.07 })));
console.log('rate', weeklyRate(tr));
assert.ok(weeklyRate(tr) < -0.2);

// strava
const csv = `Activity ID,Activity Date,Activity Name,Activity Type,Activity Description,Elapsed Time,Distance,Max Heart Rate,Relative Effort,Commute,Activity Private Note,Activity Gear,Filename,Athlete Weight,Bike Weight,Elapsed Time,Moving Time,Distance,Max Speed,Average Speed,Elevation Gain,Calories,Average Heart Rate
123,"Nov 3, 2026, 7:15:00 PM",Evening Run,Run,"nice, easy",1900,5.02,180,40,false,,,,,,1900,1800,5021.5,4,3,20,350,155
124,"Nov 2, 2026, 1:00:00 PM",Squash w Riya,Squash,,3600,0,,,false,,,,,,3600,3500,0,,,,400,
125,"Nov 1, 2026, 6:00:00 AM",Lift,Weight Training,,3600,0,,,false,,,,,,3600,3500,0,,,,,`;
const r = stravaActivities(csv);
console.log(r);
assert.equal(r.activities.length, 2); assert.equal(r.skipped, 1);
assert.equal(r.activities[0].date, '2026-11-04'); // 7:15pm UTC = 00:45 IST next day
assert.equal(r.activities[0].distance_km, 5.02); assert.equal(r.activities[0].duration_min, 30);
assert.equal(r.activities[1].kind, 'squash');
assert.equal(pace(30, 5), '6:00/km');
console.log('ALL OK');
