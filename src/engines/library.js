// Exercise library for mix-and-match sessions, grouped the way you think about training.
// Each entry carries the defaults the progression engine needs (rep range, smallest jump, type).
import { musclesOf } from './strength.js';

const e = (name, sets, rep_min, rep_max, increment, extra = {}) => ({ name, sets, rep_min, rep_max, increment, kind: 'weighted', ...extra });

export const LIBRARY = [
  // glutes
  e('Hip Thrust', 3, 8, 12, 5), e('Glute Bridge', 3, 10, 15, 5), e('Cable Kickback', 3, 12, 15, 2.5), e('Glute Extension', 3, 12, 15, 2.5),
  e('Hip Abduction', 3, 12, 20, 5), e('Sumo Deadlift', 3, 6, 10, 2.5),
  // quads
  e('Squat', 3, 6, 10, 2.5), e('Goblet Squat', 3, 8, 12, 2), e('Leg Press', 3, 8, 12, 5), e('Hack Squat', 3, 8, 12, 5),
  e('Leg Extension', 3, 10, 15, 2.5), e('Bulgarian Split Squat', 3, 8, 12, 2), e('Step Up', 3, 8, 12, 2), e('Walking Lunge', 3, 10, 14, 2),
  // hamstrings
  e('Romanian Deadlift', 3, 8, 12, 2.5), e('Leg Curl', 3, 10, 15, 2.5), e('Seated Leg Curl', 3, 10, 15, 2.5), e('Good Morning', 3, 8, 12, 2.5),
  // back
  e('Pull Up', 3, 5, 10, 2.5, { kind: 'bodyweight' }), e('Assisted Pull Up', 3, 6, 10, 5, { kind: 'assisted' }), e('Lat Pulldown', 3, 8, 12, 2.5),
  e('Single Arm Row', 3, 8, 12, 2), e('Seated Cable Row', 3, 8, 12, 2.5), e('Chest Supported Row', 3, 8, 12, 2), e('Straight Arm Pulldown', 3, 10, 15, 2.5),
  // chest
  e('Incline Dumbbell Press', 3, 8, 12, 2), e('Flat Dumbbell Press', 3, 8, 12, 2), e('Machine Chest Press', 3, 8, 12, 5), e('Cable Fly', 3, 10, 15, 2.5),
  e('Push Up', 3, 6, 15, 0, { kind: 'bodyweight' }),
  // shoulders
  e('Dumbbell Shoulder Press', 3, 8, 12, 2), e('Lateral Raise', 4, 12, 20, 1), e('Cable Lateral Raise', 3, 12, 20, 1.25),
  e('Rear Delt Fly', 3, 12, 20, 1), e('Face Pull', 3, 12, 20, 2.5),
  // arms
  e('Dumbbell Curl', 3, 8, 12, 1), e('Hammer Curl', 3, 8, 12, 1), e('Cable Curl', 3, 10, 15, 2.5),
  e('Tricep Pushdown', 3, 10, 15, 2.5), e('Overhead Tricep Extension', 3, 10, 15, 2),
  // calves & core
  e('Calf Raise', 3, 12, 20, 5), e('Cable Crunch', 3, 10, 15, 2.5), e('Hanging Leg Raise', 3, 8, 15, 0, { kind: 'bodyweight' }),
];

// Display groups (several fine-grained muscles roll up into one group)
export const GROUPS = [
  ['glutes', 'Glutes'], ['quads', 'Quads'], ['hamstrings', 'Hamstrings'], ['back', 'Back'], ['chest', 'Chest'],
  ['shoulders', 'Shoulders'], ['arms', 'Arms'], ['calves', 'Calves'], ['core', 'Core'], ['other', 'Other'],
];
const ROLL = { 'side delts': 'shoulders', 'rear delts': 'shoulders', 'front delts': 'shoulders', biceps: 'arms', triceps: 'arms' };
export const groupOf = (name) => {
  const p = musclesOf(name).primary[0];
  return p ? ROLL[p] || p : 'other';
};
const UPPER = new Set(['back', 'chest', 'shoulders', 'arms']);
const LOWER = new Set(['glutes', 'quads', 'hamstrings', 'calves']);

/** Name a mixed session from what's in it: "Upper", "Lower", "Full body", or the main group. */
export function sessionName(exercises) {
  const gs = new Set(exercises.map((x) => groupOf(x.name)).filter((g) => g !== 'core' && g !== 'other'));
  const up = [...gs].some((g) => UPPER.has(g)), lo = [...gs].some((g) => LOWER.has(g));
  if (up && lo) return 'Full body';
  if (up) return gs.size === 1 ? GROUPS.find(([k]) => k === [...gs][0])[1] : 'Upper';
  if (lo) return gs.has('glutes') && gs.size <= 2 ? 'Glutes' : 'Lower';
  return 'Workout';
}

/**
 * Every exercise you can pick: your split's versions first (they carry your rep ranges),
 * then anything you've logged, then the library.
 */
export function exerciseCatalog(splits, sets) {
  const map = new Map();
  for (const d of splits) for (const x of d.exercises || []) if (!map.has(x.name)) map.set(x.name, { ...x, source: 'split' });
  const logged = new Set(sets.map((s) => s.exercise));
  for (const n of logged) if (!map.has(n)) map.set(n, { ...(LIBRARY.find((l) => l.name === n) || e(n, 3, 8, 12, 2.5)), name: n, source: 'logged' });
  for (const l of LIBRARY) if (!map.has(l.name)) map.set(l.name, { ...l, source: 'library' });
  return [...map.values()].map((x) => ({ ...x, group: groupOf(x.name), logged: logged.has(x.name) }));
}
