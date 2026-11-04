// Preset splits offered at onboarding / in Settings.
// Weights for dumbbell lifts are PER DUMBBELL. increment = smallest jump you can make.
const ex = (name, sets, rep_min, rep_max, increment, extra = {}) => ({
  name, sets, rep_min, rep_max, increment, kind: 'weighted', start_weight: null, alt: '', ...extra,
});

export const PRESETS = {
  glute4: {
    label: 'Glute-focused 4-day',
    description: 'Leg 1 (glutes/hams) · Leg 2 (quads) · Pull · Push',
    days: [
      {
        name: 'Leg Day 1', color: 'rose',
        exercises: [
          ex('Hip Thrust', 3, 8, 12, 5, { start_weight: 110 }),
          ex('Romanian Deadlift', 3, 8, 12, 2.5, { start_weight: 50 }),
          ex('Bulgarian Split Squat', 3, 8, 12, 2, { start_weight: 20 }),
          ex('Glute Extension', 3, 12, 15, 2.5, { alt: 'Cable Kickback' }),
        ],
      },
      {
        name: 'Leg Day 2', color: 'amber',
        exercises: [
          ex('Squat', 3, 6, 10, 2.5),
          ex('Leg Extension', 3, 10, 15, 2.5),
          ex('Leg Curl', 3, 10, 15, 2.5),
          ex('Step Up', 3, 8, 12, 2),
          ex('Calf Raise', 3, 12, 20, 5),
        ],
      },
      {
        name: 'Pull Day', color: 'sky',
        exercises: [
          ex('Pull Up', 3, 5, 10, 2.5, { kind: 'bodyweight' }),
          ex('Single Arm Row', 3, 8, 12, 2),
          ex('Lat Pulldown', 3, 8, 12, 2.5),
          ex('Rear Delt Fly', 3, 12, 20, 1),
          ex('Dumbbell Curl', 3, 8, 12, 1),
        ],
      },
      {
        name: 'Push Day', color: 'violet',
        exercises: [
          ex('Incline Dumbbell Press', 3, 8, 12, 2),
          ex('Flat Dumbbell Press', 3, 8, 12, 2, { alt: 'Push Up' }),
          ex('Dumbbell Shoulder Press', 3, 8, 12, 2),
          ex('Lateral Raise', 4, 12, 20, 1, { priority: true }),
          ex('Tricep Pushdown', 3, 10, 15, 2.5),
          ex('Overhead Tricep Extension', 3, 10, 15, 2),
        ],
      },
    ],
  },
  fullbody3: {
    label: 'Full body 3-day',
    description: 'Simple A / B / C for beginners',
    days: [
      { name: 'Full Body A', color: 'rose', exercises: [ex('Squat', 3, 6, 10, 2.5), ex('Dumbbell Bench Press', 3, 8, 12, 2), ex('Lat Pulldown', 3, 8, 12, 2.5), ex('Cable Crunch', 3, 10, 15, 2.5)] },
      { name: 'Full Body B', color: 'sky', exercises: [ex('Romanian Deadlift', 3, 8, 12, 2.5), ex('Dumbbell Shoulder Press', 3, 8, 12, 2), ex('Seated Cable Row', 3, 8, 12, 2.5), ex('Walking Lunge', 3, 10, 14, 2)] },
      { name: 'Full Body C', color: 'violet', exercises: [ex('Hip Thrust', 3, 8, 12, 5), ex('Incline Dumbbell Press', 3, 8, 12, 2), ex('Single Arm Row', 3, 8, 12, 2), ex('Lateral Raise', 3, 12, 20, 1)] },
    ],
  },
};

export const COLORS = {
  rose: { dot: 'bg-rose-500', soft: 'bg-rose-50 text-rose-700', ring: 'ring-rose-200' },
  amber: { dot: 'bg-amber-500', soft: 'bg-amber-50 text-amber-700', ring: 'ring-amber-200' },
  sky: { dot: 'bg-sky-500', soft: 'bg-sky-50 text-sky-700', ring: 'ring-sky-200' },
  violet: { dot: 'bg-violet-500', soft: 'bg-violet-50 text-violet-700', ring: 'ring-violet-200' },
  emerald: { dot: 'bg-emerald-500', soft: 'bg-emerald-50 text-emerald-700', ring: 'ring-emerald-200' },
  slate: { dot: 'bg-slate-500', soft: 'bg-slate-100 text-slate-700', ring: 'ring-slate-200' },
};
export const colorOf = (c) => COLORS[c] || COLORS.slate;

export const KIND = {
  lift: { label: 'Lift', emoji: '🏋️', dot: 'bg-violet-500' },
  run: { label: 'Run', emoji: '🏃‍♀️', dot: 'bg-blue-500', ring: 'border-blue-600' },
  squash: { label: 'Squash', emoji: '🎾', dot: 'bg-emerald-500', ring: 'border-emerald-600' },
  walk: { label: 'Walk', emoji: '🚶‍♀️', dot: 'bg-teal-400', ring: 'border-teal-500' },
  ride: { label: 'Ride', emoji: '🚴‍♀️', dot: 'bg-orange-400', ring: 'border-orange-500' },
  other: { label: 'Other', emoji: '⚡️', dot: 'bg-slate-400', ring: 'border-slate-500' },
};
