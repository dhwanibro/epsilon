import { db } from './db';
import { supabase, DEMO } from './supabase';
import { addDays, today } from './dates';
import { invalidate } from './store';

export const BUNDLE_DAYS = 120;

/** Everything the dashboard/coach needs, in one go. */
export async function loadBundle() {
  const from = addDays(today(), -BUNDLE_DAYS);
  const [splits, workouts, sets, food, weighIns, periods, meals, days, phases] = await Promise.all([
    db.list('split_days', { eq: { archived: false }, order: [['position', true]] }),
    db.list('workouts', { gte: { date: from }, order: [['date', false], ['created_at', false]] }),
    db.list('lift_sets', { gte: { date: from }, order: [['date', false], ['set_no', true]] }),
    db.list('food_entries', { gte: { date: addDays(today(), -60) }, order: [['date', true], ['created_at', true]] }),
    db.list('weigh_ins', { order: [['date', true]] }),
    db.list('periods', { order: [['start_date', true]] }),
    db.list('saved_meals', { order: [['uses', false], ['name', true]] }),
    db.list('day_stats', { gte: { date: from }, order: [['date', true]] }).catch(() => []), // table added later; tolerate missing
    db.list('phases', { order: [['start_date', true]] }).catch(() => []),
  ]);
  return { splits, workouts, sets, food, weighIns, periods, meals, days, phases };
}

export const refreshAll = () => invalidate('bundle', 'range', 'ex:');

/** For the calendar / day view (any month, not just the recent window). */
export async function loadRange(from, to) {
  const [workouts, food, weighIns, sets, days] = await Promise.all([
    db.list('workouts', { gte: { date: from }, lte: { date: to }, order: [['date', true]] }),
    db.list('food_entries', { gte: { date: from }, lte: { date: to }, order: [['date', true], ['created_at', true]] }),
    db.list('weigh_ins', { gte: { date: from }, lte: { date: to } }),
    db.list('lift_sets', { gte: { date: from }, lte: { date: to }, order: [['set_no', true]] }),
    db.list('day_stats', { gte: { date: from }, lte: { date: to } }).catch(() => []),
  ]);
  return { workouts, food, weighIns, sets, days };
}

/** Full history for one exercise (for progress charts). */
export const loadExercise = (name) =>
  db.list('lift_sets', { eq: { exercise: name }, order: [['date', false], ['set_no', true]] });

// ------------------------------------------------------------------ AI
export async function callAi(payload) {
  const headers = { 'Content-Type': 'application/json' };
  if (!DEMO) {
    const { data } = await supabase.auth.getSession();
    if (data.session) headers.Authorization = `Bearer ${data.session.access_token}`;
  }
  let r;
  try {
    r = await fetch('/api/ai', { method: 'POST', headers, body: JSON.stringify(payload) });
  } catch {
    throw new Error('Can\'t reach the AI server. Are you offline?');
  }
  const json = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(json.error || `AI request failed (${r.status})`);
  return json;
}
